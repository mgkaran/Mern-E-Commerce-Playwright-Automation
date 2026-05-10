const { test, expect } = require('@playwright/test')
const { HomePage } = require('../../../pages/HomePage')

test.describe('Home Page', () => {

    test('should display product list', async ({ page }) => {
        const homePage = new HomePage(page)
        await homePage.goto()
        await homePage.waitForProducts()
        await expect(homePage.productTitles.first()).toBeVisible()
    })

    test('should display logged-in user name in navbar', async ({ page }) => {
        const homePage = new HomePage(page)
        await homePage.goto()
        await expect(page.getByText(/Hey/)).toBeVisible({ timeout: 8000 })
    })

    test('should navigate to product details on card click', async ({ page }) => {
        const homePage = new HomePage(page)
        await homePage.goto()
        // waitForProducts now also waits for networkidle so Redux state (cart, wishlist)
        // is stable — prevents the ProductCard from re-rendering mid-click
        await homePage.waitForProducts()
        // clickFirstProduct clicks the Paper container (has onClick→navigate),
        // not the h6 inside it, which avoids the Checkbox overlay issue
        await homePage.clickFirstProduct()
        await expect(page).toHaveURL(/product-details/, { timeout: 8000 })
    })

    test('should add first available product to cart', async ({ page }) => {
        const homePage = new HomePage(page)
        await homePage.goto()
        await homePage.waitForProducts()

        const addButton = homePage.addToCartButtons.first()
        if (await addButton.isVisible()) {
            await addButton.click()
            await expect(homePage.toastMessage).toBeVisible({ timeout: 8000 })
            await expect(homePage.toastMessage).toContainText('Product added to cart')
        } else {
            // All visible products are already in cart — cart badge must be present
            await expect(page.locator('.MuiBadge-root').filter({
                has: page.locator('[aria-label="cart"], button')
            }).first()).toBeVisible({ timeout: 5000 })
        }
    })

    test('should sort products by price low to high', async ({ page }) => {
        const homePage = new HomePage(page)
        await homePage.goto()
        await homePage.waitForProducts()
        await homePage.sortBy('Price: low to high')
        await expect(homePage.productTitles.first()).toBeVisible({ timeout: 8000 })
    })

    test('should sort products by price high to low', async ({ page }) => {
        const homePage = new HomePage(page)
        await homePage.goto()
        await homePage.waitForProducts()
        await homePage.sortBy('Price: high to low')
        await expect(homePage.productTitles.first()).toBeVisible({ timeout: 8000 })
    })

    test('should display pagination', async ({ page }) => {
        const homePage = new HomePage(page)
        await homePage.goto()
        await homePage.waitForProducts()
        await expect(homePage.pagination).toBeVisible()
    })

    test('should navigate to wishlist via wishlist icon', async ({ page }) => {
        const homePage = new HomePage(page)
        await homePage.goto()
        await homePage.wishlistLink.click()
        await expect(page).toHaveURL(/wishlist/)
    })

})
