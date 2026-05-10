const { test, expect } = require('@playwright/test')
const { NavbarComponent } = require('../../../pages/NavbarComponent')

test.describe('Navigation', () => {

    test('should navigate to profile via user menu', async ({ page }) => {
        await page.goto('/')
        const navbar = new NavbarComponent(page)
        await navbar.navigateToProfile()
        await expect(page).toHaveURL(/profile/, { timeout: 8000 })
    })

    test('should navigate to orders via user menu', async ({ page }) => {
        await page.goto('/')
        const navbar = new NavbarComponent(page)
        await navbar.navigateToOrders()
        await expect(page).toHaveURL(/orders/, { timeout: 8000 })
    })

    test('should navigate to home via user menu', async ({ page }) => {
        await page.goto('/wishlist')
        const navbar = new NavbarComponent(page)
        await navbar.navigateToHome()
        await expect(page).toHaveURL('http://localhost:3000/', { timeout: 8000 })
    })

    test('should navigate to wishlist via wishlist icon', async ({ page }) => {
        await page.goto('/')
        const navbar = new NavbarComponent(page)
        await navbar.navigateToWishlist()
        await expect(page).toHaveURL(/wishlist/, { timeout: 8000 })
    })

    test('should logout and redirect to login page', async ({ page }) => {
        await page.goto('/')
        const navbar = new NavbarComponent(page)
        await navbar.logout()
        await expect(page).toHaveURL(/login/, { timeout: 10000 })
    })

    // Protected-route redirect behaviour is tested in tests/ui/login.spec.js
    // which runs in the unauthenticated project (no storageState). Duplicating
    // those tests here with browser.newContext() is unreliable because the
    // useAuthCheck hook's API call can behave differently in a secondary context.

})
