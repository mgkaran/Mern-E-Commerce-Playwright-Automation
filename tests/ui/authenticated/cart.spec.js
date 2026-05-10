const { test, expect } = require('@playwright/test')
const { CartPage } = require('../../../pages/CartPage')
const { HomePage } = require('../../../pages/HomePage')

// Seeded demo user / product IDs (from backend/seed/User.js and backend/seed/Cart.js)
const DEMO_USER_ID = '65b8e564ea5ce114184ccb96'
const SEEDED_PRODUCT_ID = '65a7e45902e12c44f5994453'

test.describe('Cart', () => {

    // WHY this setup pattern matters:
    // Cart.jsx has: useEffect(() => { if (items.length===0) navigate('/') }, [items])
    // On a fresh page.goto('/cart'), Redux resets to items=[] and that effect fires
    // before the cart API response arrives — the page immediately redirects to '/'.
    // Fix: add the item via API, load home (which fetches cart into Redux), then
    // navigate to /cart via the navbar badge (React Router, no full page reload).
    test.beforeEach(async ({ page, request }) => {
        // Step 1 — ensure at least one cart item exists in the database
        const resp = await request.get(`http://localhost:8000/cart/user/${DEMO_USER_ID}`)
        const existingItems = await resp.json()

        if (!Array.isArray(existingItems) || existingItems.length === 0) {
            await request.post('http://localhost:8000/cart', {
                data: { user: DEMO_USER_ID, product: SEEDED_PRODUCT_ID }
            })
        }

        // Step 2 — load home page; this triggers the cart API and populates Redux
        const homePage = new HomePage(page)
        await homePage.goto()

        // Step 3 — wait for the cart badge (confirms Redux now has cart items)
        const cartBadge = page.locator('.MuiBadge-root button').first()
        await cartBadge.waitFor({ state: 'visible', timeout: 12000 })

        // Step 4 — click the badge: React Router navigation preserves Redux state
        await cartBadge.click()
        await page.waitForURL(/\/cart/, { timeout: 8000 })
    })

    test('should display cart items', async ({ page }) => {
        const cartPage = new CartPage(page)
        await expect(cartPage.subtotalHeading).toBeVisible({ timeout: 8000 })
    })

    test('should show checkout button', async ({ page }) => {
        const cartPage = new CartPage(page)
        await expect(cartPage.checkoutButton).toBeVisible()
    })

    test('should show continue shopping link', async ({ page }) => {
        const cartPage = new CartPage(page)
        await expect(cartPage.continueShoppingLink).toBeVisible()
    })

    test('should navigate to checkout on checkout button click', async ({ page }) => {
        const cartPage = new CartPage(page)
        await cartPage.checkoutButton.click()
        await expect(page).toHaveURL(/checkout/, { timeout: 8000 })
    })

    test('should navigate to home via continue shopping', async ({ page }) => {
        const cartPage = new CartPage(page)
        await cartPage.continueShoppingLink.click()
        await expect(page).toHaveURL('http://localhost:3000/', { timeout: 8000 })
    })

})
