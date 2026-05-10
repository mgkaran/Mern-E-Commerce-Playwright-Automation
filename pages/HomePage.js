class HomePage {
    constructor(page) {
        this.page = page
        // Product cards use elevation={1} → class MuiPaper-elevation1.
        // AppBar inherits from Paper too (elevation 4 = MuiPaper-elevation4), so
        // ".MuiPaper-root h6" incorrectly matches the Navbar greeting "Hey👋, demo".
        // ".MuiPaper-elevation1 h6" targets only product cards.
        this.productTitles = page.locator('.MuiPaper-elevation1 h6')
        this.sortDropdown = page.getByLabel('Sort')
        // "Add To Cart" is a <motion.button> (renders as <button>) containing <p>Add To Cart</p>
        this.addToCartButtons = page.locator('button').filter({ hasText: 'Add To Cart' })
        // Wishlist icon in Navbar is an <a> with href="/wishlist"
        this.wishlistLink = page.locator('a[href="/wishlist"]')
        this.pagination = page.locator('.MuiPagination-root')
        this.toastMessage = page.locator('.Toastify__toast-body')
        // Filter toggle button (TuneIcon) — last IconButton in the AppBar icon group
        this.filterButton = page.locator('.MuiAppBar-root .MuiIconButton-root').last()
    }

    async goto() {
        await this.page.goto('/')
    }

    async waitForProducts() {
        // elevation1 = product cards; elevation4 = AppBar — must NOT use .MuiPaper-root h6
        await this.page.waitForSelector('.MuiPaper-elevation1 h6', { timeout: 15000 })
        // Wait for all parallel API calls (cart, wishlist, brands…) to finish so
        // Redux state is stable — prevents stale selectors during re-renders
        await this.page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {})
    }

    async clickFirstProduct() {
        // elevation1 correctly scopes to product cards and excludes AppBar (elevation4)
        await this.page.locator('.MuiPaper-elevation1')
            .filter({ has: this.page.locator('h6') })
            .first()
            .click()
    }

    async addFirstProductToCart() {
        await this.addToCartButtons.first().click()
    }

    async sortBy(optionText) {
        await this.sortDropdown.click()
        await this.page.getByRole('option', { name: optionText }).click()
    }
}

module.exports = { HomePage }
