class CartPage {
    constructor(page) {
        this.page = page
        // Cart redirects to "/" when empty, so tests must ensure items exist first
        this.subtotalHeading = page.getByText('Subtotal')
        // Checkout is a MUI Button rendered as <a href="/checkout">
        this.checkoutButton = page.getByRole('link', { name: 'Checkout' })
        this.continueShoppingLink = page.getByText('or continue shopping')
        this.toastMessage = page.locator('.Toastify__toast-body')
    }

    async goto() {
        await this.page.goto('/cart')
    }

    getCartItemTitle(title) {
        return this.page.getByText(title)
    }
}

module.exports = { CartPage }
