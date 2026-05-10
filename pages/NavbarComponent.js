class NavbarComponent {
    constructor(page) {
        this.page = page
        // Avatar button: IconButton wrapping the MUI Avatar
        this.avatarButton = page.locator('button:has(.MuiAvatar-root)')
        // Wishlist icon is <IconButton component={Link} to="/wishlist"> → <a href="/wishlist">
        this.wishlistLink = page.locator('a[href="/wishlist"]')
        // Cart badge button is an IconButton inside a Badge
        this.cartButton = page.locator('.MuiBadge-root button').first()
    }

    async openUserMenu() {
        await this.avatarButton.click()
    }

    async clickMenuItem(name) {
        await this.openUserMenu()
        await this.page.getByRole('menuitem').filter({ hasText: name }).click()
    }

    async navigateToProfile() {
        await this.clickMenuItem('Profile')
    }

    async navigateToOrders() {
        await this.clickMenuItem('My orders')
    }

    async navigateToHome() {
        await this.clickMenuItem('Home')
    }

    async logout() {
        await this.clickMenuItem('Logout')
    }

    async navigateToWishlist() {
        await this.wishlistLink.click()
    }
}

module.exports = { NavbarComponent }
