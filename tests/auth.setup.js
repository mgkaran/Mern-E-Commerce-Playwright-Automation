const { test: setup, expect } = require('@playwright/test')
const path = require('path')
const fs = require('fs')
const { testData } = require('./fixtures')

const authFile = path.join(__dirname, '../playwright/.auth/user.json')

setup('authenticate', async ({ page }) => {
    const authDir = path.dirname(authFile)
    if (!fs.existsSync(authDir)) {
        fs.mkdirSync(authDir, { recursive: true })
    }

    await page.goto('/login')
    await page.locator('[name="email"]').fill(testData.validUser.email)
    await page.locator('[name="password"]').fill(testData.validUser.password)
    await page.getByRole('button', { name: 'Login' }).click()

    await expect(page).toHaveURL('http://localhost:3000/', { timeout: 10000 })

    await page.context().storageState({ path: authFile })
})
