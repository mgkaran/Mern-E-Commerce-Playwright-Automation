const testData = {
    validUser: {
        email: 'demo@gmail.com',
        password: 'helloWorld@123'
    },
    newUser: {
        name: 'Test User',
        email: 'testuser@example.com',
        password: 'TestPassword@123'
    },
    invalidUser: {
        email: 'wrong@gmail.com',
        password: 'wrongpassword'
    }
}

module.exports = { testData }
