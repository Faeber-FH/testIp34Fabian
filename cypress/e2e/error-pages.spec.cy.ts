/// <reference types="cypress" />
describe('Error Page Handling', () => {

    beforeEach(() => {
        cy.visit('/manage-data');
    });

    it('should display 404 error when going on undefined routing endpoint', () => {
        cy.visit('/manage-data/undefined-route');
        cy.get('h1').should('contain.text', '404 - Page not found');
        cy.get('p').should('contain.text', 'The requested page does not exist.');
        cy.get('button').should('contain.text', 'Go to Homepage').click();
        cy.url().should('include', '/manage-data');
    });

    it('should display error when server error occurs', () => {
        // Simulate a server error by intercepting the API call
        cy.intercept('GET', '/api/projects', { statusCode: 500 }).as('getProjects');
        cy.visit('/manage-data');
        cy.wait('@getProjects');
        cy.get('h3').should('contain.text', 'Something went wrong');
        cy.get('p').should('contain.text', 'Error loading data');
    });
});
