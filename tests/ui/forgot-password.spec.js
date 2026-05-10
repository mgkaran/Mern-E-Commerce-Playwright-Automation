const { test, expect } = require('@playwright/test')
const { ForgotPasswordPage } = require('../../pages/ForgotPasswordPage')

test.describe('Forgot Password', () => {

    test('should load forgot password page', async ({ page }) => {
        const forgotPasswordPage = new ForgotPasswordPage(page)
        await forgotPasswordPage.goto()
        await expect(page).toHaveURL(/forgot-password/)
        await expect(page.getByText('Forgot Your Password?')).toBeVisible()
    })

    test('should show validation error for empty email submission', async ({ page }) => {
        const forgotPasswordPage = new ForgotPasswordPage(page)
        await forgotPasswordPage.goto()
        await forgotPasswordPage.submitButton.click()
        await expect(forgotPasswordPage.getValidationError('Please enter a email')).toBeVisible()
    })

    test('should show error for invalid email format', async ({ page }) => {
        const forgotPasswordPage = new ForgotPasswordPage(page)
        await forgotPasswordPage.goto()
        await forgotPasswordPage.emailInput.fill('not-an-email')
        await forgotPasswordPage.submitButton.click()
        await expect(forgotPasswordPage.getValidationError('Enter a valid email')).toBeVisible()
    })

    test('should show error for non-existing email', async ({ page }) => {
        const forgotPasswordPage = new ForgotPasswordPage(page)
        await forgotPasswordPage.goto()
        await forgotPasswordPage.requestPasswordReset('nonexistent@example.com')
        await expect(forgotPasswordPage.toastMessage).toBeVisible({ timeout: 8000 })
        await expect(forgotPasswordPage.toastMessage).toContainText('Provided email does not exists')
    })

    test('should navigate back to login page', async ({ page }) => {
        const forgotPasswordPage = new ForgotPasswordPage(page)
        await forgotPasswordPage.goto()
        await forgotPasswordPage.backToLoginLink.click()
        await expect(page).toHaveURL(/login/)
    })

})
