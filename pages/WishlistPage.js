class WishlistPage {
    constructor(page) {
        this.page = page
        this.heading = page.getByText('Your wishlist')
        this.emptyMessage = page.getByText('You have no items in your wishlist')
        // Back button is an <a class="MuiIconButton-root" href="/"> — distinct from the
        // Navbar "MERN SHOP" <a> which uses MuiTypography classes
        this.backButton = page.locator('a.MuiIconButton-root[href="/"]')
        this.toastMessage = page.locator('.Toastify__toast-body')
        // "Add To Cart" buttons within wishlist items
        this.addToCartButtons = page.getByRole('button', { name: 'Add To Cart' })
    }

    async goto() {
        await this.page.goto('/wishlist')
        // Wait for cart + wishlist APIs to finish so button state is stable
        // (without this, "Add To Cart" vs "Already in cart" may reflect stale Redux state)
        await this.page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {})
    }

    getWishlistItemTitle(title) {
        return this.page.getByText(title)
    }

    getWishlistCheckbox(index = 0) {
        // MUI Checkbox hides the native <input> behind its custom SVG icon using
        // position:absolute + opacity:0, so Playwright sees it as "covered" and
        // refuses to click it. Target the visible .MuiCheckbox-root container instead.
        return this.page.locator('.MuiCheckbox-root').nth(index)
    }

    isWishlistCheckboxChecked(index = 0) {
        // Read the underlying input's checked state for assertions
        return this.page.locator('input[type="checkbox"]').nth(index).isChecked()
    }
}

module.exports = { WishlistPage }
