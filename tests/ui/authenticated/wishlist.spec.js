const { test, expect } = require('@playwright/test')
const { WishlistPage } = require('../../../pages/WishlistPage')

// Seeded demo user / product IDs (from backend/seed/User.js and backend/seed/Wishlist.js)
const DEMO_USER_ID = '65b8e564ea5ce114184ccb96'
const SEEDED_PRODUCT_ID = '65a7e45902e12c44f599444e'

test.describe('Wishlist', () => {

    // WHY this setup pattern matters:
    // The UI approach (clicking the heart checkbox on the home page) fails because:
    //  1. force:true on .MuiCheckbox-root hits the outer non-interactive <span>,
    //     not the inner <span role="checkbox"> that owns the click handler.
    //  2. If the product is already wishlisted, isChecked()=true skips the click,
    //     but the DB may still be empty (e.g. after a remove test cleared it).
    // Fix: guarantee DB state via API before every test, exactly like cart.spec.js.
    test.beforeEach(async ({ request }) => {
        const resp = await request.get(`http://localhost:8000/wishlist/user/${DEMO_USER_ID}`)
        const items = await resp.json()

        if (!Array.isArray(items) || items.length === 0) {
            await request.post('http://localhost:8000/wishlist', {
                data: { user: DEMO_USER_ID, product: SEEDED_PRODUCT_ID }
            })
        }
    })

    test('should display wishlist page heading', async ({ page }) => {
        const wishlistPage = new WishlistPage(page)
        await wishlistPage.goto()
        await expect(wishlistPage.heading).toBeVisible({ timeout: 8000 })
    })

    test('should display wishlist items', async ({ page }) => {
        const wishlistPage = new WishlistPage(page)
        await wishlistPage.goto()
        await expect(page.locator('h6').first()).toBeVisible({ timeout: 10000 })
    })

    test('should navigate back to home via back button', async ({ page }) => {
        const wishlistPage = new WishlistPage(page)
        await wishlistPage.goto()
        await wishlistPage.backButton.click()
        await expect(page).toHaveURL('http://localhost:3000/', { timeout: 8000 })
    })

    test('should add wishlist item to cart', async ({ page }) => {
        const wishlistPage = new WishlistPage(page)
        await wishlistPage.goto() // includes waitForLoadState('networkidle')

        // isVisible() is a non-retrying instant check — if called before the cart API
        // populates Redux, neither button will exist yet.  waitForSelector blocks until
        // at least one of the two buttons is in the DOM, then we branch on which appeared.
        await page.waitForSelector(
            'button:has-text("Add To Cart"), a:has-text("Already in cart")',
            { timeout: 10000 }
        )

        const addToCartBtn = page.locator('button').filter({ hasText: 'Add To Cart' }).first()
        const alreadyInCartLink = page.locator('a').filter({ hasText: 'Already in cart' }).first()

        if (await addToCartBtn.isVisible()) {
            await addToCartBtn.click()
            await expect(wishlistPage.toastMessage).toBeVisible({ timeout: 8000 })
            await expect(wishlistPage.toastMessage).toContainText('Product added to cart')
        } else {
            await expect(alreadyInCartLink).toBeVisible()
        }
    })

    test('should remove item from wishlist', async ({ page }) => {
        const wishlistPage = new WishlistPage(page)
        await wishlistPage.goto()

        // beforeEach guarantees the wishlist has at least one item, so the checkbox exists.
        // We use dispatchEvent('click') instead of uncheck({force:true}) because:
        //   • uncheck() still moves the mouse to the element center before clicking
        //   • that mouse move triggers Framer Motion's whileHover={{scale:1.3, y:-10}}
        //     on the parent motion.div, shifting the element so Playwright waits for
        //     stability → deadlock → 30 s timeout
        //   • dispatchEvent dispatches via JS with zero mouse movement, so whileHover
        //     is never triggered and React's onChange fires cleanly
        const nativeCheckbox = page.locator('input[type="checkbox"]').first()
        await nativeCheckbox.waitFor({ state: 'attached', timeout: 8000 })
        await nativeCheckbox.dispatchEvent('click')

        await expect(wishlistPage.toastMessage).toBeVisible({ timeout: 8000 })
        await expect(wishlistPage.toastMessage).toContainText('Product removed from wishlist')
    })

})
