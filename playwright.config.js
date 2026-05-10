const { defineConfig, devices } = require('@playwright/test')
const path = require('path')

const authFile = path.join(__dirname, 'playwright/.auth/user.json')

module.exports = defineConfig({
    testDir: './tests',
    fullyParallel: false,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    workers: 1,
    reporter: 'html',

    // Playwright starts these servers before any tests run.
    // reuseExistingServer: true means if you already started them manually, it won't spin up duplicates.
    webServer: [
        {
            command: 'npm run dev',
            url: 'http://localhost:8000',
            reuseExistingServer: true,
            timeout: 30000,
            cwd: path.join(__dirname, 'backend'),
        },
        {
            command: 'npm start',
            url: 'http://localhost:3000',
            reuseExistingServer: true,
            timeout: 120000,
            cwd: path.join(__dirname, 'frontend'),
        },
    ],

    use: {
        baseURL: 'http://localhost:3000',
        trace: 'on-first-retry',
        screenshot: 'only-on-failure',
        video: 'on-first-retry',
        headless: false,
        // Tells the browser to set prefers-reduced-motion: reduce, which Framer Motion
        // respects — disables animations so elements are immediately interactable
        reducedMotion: 'reduce',
    },
    projects: [
        {
            name: 'setup',
            testMatch: /.*auth\.setup\.js/,
        },
        {
            name: 'unauthenticated',
            testDir: './tests/ui',
            testIgnore: /.*authenticated.*/,
            use: { ...devices['Desktop Chrome'] },
        },
        {
            name: 'authenticated',
            testDir: './tests/ui/authenticated',
            use: {
                ...devices['Desktop Chrome'],
                storageState: authFile,
            },
            dependencies: ['setup'],
        },
    ],
})
