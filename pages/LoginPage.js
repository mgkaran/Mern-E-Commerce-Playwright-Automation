class LoginPage {
    constructor(page) {
        this.page = page
        this.emailInput = page.locator('[name="email"]')
        this.passwordInput = page.locator('[name="password"]')
        this.loginButton = page.getByRole('button', { name: 'Login' })
        this.errorMessage = page.locator('.Toastify__toast-body')
    }

    async goto() {
        await this.page.goto('/login')
    }

    async login(email, password) {
        await this.emailInput.fill(email)
        await this.passwordInput.fill(password)
        await this.loginButton.click()
    }
}

module.exports = { LoginPage }
