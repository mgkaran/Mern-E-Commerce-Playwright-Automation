const { test, expect } = require('@playwright/test')
const { SignupPage } = require('../../pages/SignupPage')
const { testData } = require('../fixtures')

test.describe('Signup', () => {

    test('should load signup page', async ({ page }) => {
        const signupPage = new SignupPage(page)
        await signupPage.goto()
        await expect(page).toHaveURL(/signup/)
        await expect(signupPage.signupButton).toBeVisible()
    })

    test('should show validation errors on empty form submission', async ({ page }) => {
        const signupPage = new SignupPage(page)
        await signupPage.goto()

        await signupPage.signupButton.waitFor({ state: 'visible', timeout: 8000 })
        // dispatchEvent skips Playwright's mouse-move step, so the motion.div wrapper's
        // whileHover={{scale:1.02}} animation is never triggered — avoiding the
        // element-shift → stability-wait loop that causes the 1.8 s immediate failure
        await signupPage.signupButton.dispatchEvent('click')

        // react-hook-form validation is synchronous; errors render into
        // .MuiFormHelperText-root paragraphs immediately after submit
        await expect(signupPage.getValidationError('Username is required')).toBeVisible({ timeout: 8000 })
        await expect(signupPage.getValidationError('Email is required')).toBeVisible({ timeout: 8000 })
        await expect(signupPage.getValidationError('Password is required')).toBeVisible({ timeout: 8000 })
        await expect(signupPage.getValidationError('Confirm Password is required')).toBeVisible({ timeout: 8000 })
    })

    test('should show error when passwords do not match', async ({ page }) => {
        const signupPage = new SignupPage(page)
        await signupPage.goto()
        await signupPage.signup(
            testData.newUser.name,
            testData.newUser.email,
            testData.newUser.password,
            'DifferentPassword@999'
        )
        await expect(signupPage.getValidationError("Passwords doesn't match")).toBeVisible({ timeout: 8000 })
    })

    test('should show error for weak password', async ({ page }) => {
        const signupPage = new SignupPage(page)
        await signupPage.goto()
        await signupPage.nameInput.fill(testData.newUser.name)
        await signupPage.emailInput.fill(testData.newUser.email)
        await signupPage.passwordInput.fill('weak')
        await signupPage.confirmPasswordInput.fill('weak')
        await signupPage.signupButton.click()
        await expect(signupPage.getValidationError(/at least 8 characters/)).toBeVisible({ timeout: 8000 })
    })

    test('should show error for already registered email', async ({ page }) => {
        const signupPage = new SignupPage(page)
        await signupPage.goto()
        await signupPage.signup(
            'Demo User',
            testData.validUser.email,
            testData.validUser.password,
            testData.validUser.password
        )
        await expect(signupPage.toastMessage).toBeVisible({ timeout: 10000 })
        await expect(signupPage.toastMessage).toContainText('User already exists')
    })

    test('should navigate to login page via login link', async ({ page }) => {
        const signupPage = new SignupPage(page)
        await signupPage.goto()
        await signupPage.loginLink.click()
        await expect(page).toHaveURL(/login/)
    })

})
