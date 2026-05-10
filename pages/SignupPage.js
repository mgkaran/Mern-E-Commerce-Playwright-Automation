class SignupPage {
    constructor(page) {
        this.page = page
        this.nameInput = page.locator('[name="name"]')
        this.emailInput = page.locator('[name="email"]')
        this.passwordInput = page.locator('[name="password"]')
        this.confirmPasswordInput = page.locator('[name="confirmPassword"]')
        // .first() avoids a Playwright strict-mode exception if Chrome's password
        // manager or any browser helper injects an extra button[type="submit"]
        this.signupButton = page.locator('button[type="submit"]').first()
        this.toastMessage = page.locator('.Toastify__toast-body')
        // The link text is split across nodes: "Already a member?" + <span>Login</span>
        // Match by the stable parent link element instead
        this.loginLink = page.locator('a[href="/login"]')
    }

    async goto() {
        await this.page.goto('/signup')
    }

    async signup(name, email, password, confirmPassword) {
        await this.nameInput.fill(name)
        await this.emailInput.fill(email)
        await this.passwordInput.fill(password)
        await this.confirmPasswordInput.fill(confirmPassword ?? password)
        await this.signupButton.click()
    }

    getValidationError(message) {
        // hasText does substring matching by default, so 'Password is required' would
        // match BOTH "Password is required" AND "Confirm Password is required".
        // Wrapping string messages in ^…$ regex anchors forces an exact full-text match.
        // Regex arguments (e.g. /at least 8 characters/) are passed through as-is.
        const pattern = message instanceof RegExp
            ? message
            : new RegExp(`^${message}$`)
        return this.page.locator('.MuiFormHelperText-root').filter({ hasText: pattern })
    }
}

module.exports = { SignupPage }
