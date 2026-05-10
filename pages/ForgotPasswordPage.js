class ForgotPasswordPage {
    constructor(page) {
        this.page = page
        this.emailInput = page.locator('[name="email"]')
        this.submitButton = page.getByRole('button', { name: 'Send Password Reset Link' })
        this.toastMessage = page.locator('.Toastify__toast-body')
        // "Go back to login" link — uses partial text match
        this.backToLoginLink = page.locator('[href="/login"]').last()
    }

    async goto() {
        await this.page.goto('/forgot-password')
    }

    async requestPasswordReset(email) {
        await this.emailInput.fill(email)
        await this.submitButton.click()
    }

    getValidationError(message) {
        return this.page.getByText(message)
    }
}

module.exports = { ForgotPasswordPage }
