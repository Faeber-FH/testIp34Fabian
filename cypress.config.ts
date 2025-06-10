module.exports = {
  e2e: {
    baseUrl: process.env["CYPRESS_baseUrl"] || 'http://localhost:4200',
    supportFile: false,
    defaultCommandTimeout: 10000,
    pageLoadTimeout: 60000
  }
};
