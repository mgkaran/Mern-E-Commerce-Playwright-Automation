const { test, expect } = require('@playwright/test')
const { LoginPage } = require('../../pages/LoginPage')
const { testData } = require('../fixtures')

test.describe('Login', () => {

    test('should login with valid credentials', async ({ page }) => {
        const loginPage = new LoginPage(page)
        await loginPage.goto()
        await loginPage.login(testData.validUser.email, testData.validUser.password)
        await expect(page).toHaveURL('http://localhost:3000')
        await expect(page.getByText('demo')).toBeVisible()
    })

    test('should show error with invalid credentials', async ({ page }) => {
        const loginPage = new LoginPage(page)
        await loginPage.goto()
        await loginPage.login(testData.invalidUser.email, testData.invalidUser.password)
        await expect(loginPage.errorMessage).toBeVisible({ timeout: 5000 })
        await expect(loginPage.errorMessage).toContainText('Invalid Credentails')
    })

    test('should redirect to login when accessing protected page', async ({ page }) => {
        await page.goto('/profile')
        await expect(page).toHaveURL(/login/)
    })

})
