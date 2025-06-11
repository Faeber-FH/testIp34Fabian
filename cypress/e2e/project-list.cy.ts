/// <reference types="cypress" />
describe('Project List - Manage Data View', () => {
  beforeEach(() => {
    // Visit the actual page without mocking API
    cy.visit('/manage-data');
  });

  it('should load and display the project list', () => {
    cy.wait(1000);
    cy.get('table').should('exist');
    cy.get('table tbody tr').should('have.length.greaterThan', 0);
  });

  it('should filter the table by type', () => {
    cy.wait(1000);
    cy.get('mat-select').first().click();
    cy.get('mat-option').contains('Project').click();
    cy.get('table tbody tr').each($el => {
      cy.wrap($el).contains('Project');
    });
  });

  it('should filter the table by search input', () => {
    cy.wait(1000);
    cy.get('#data-search').type('IT');
    cy.get('table tbody tr').each($el => {
      cy.wrap($el).contains(/IT/i);
    });
  });

  it('should navigate to the add data form', () => {
    cy.wait(1000);
    cy.contains('+ Add Data').click();
    cy.url().should('include', '/manage-data/add');
  });

  it('should open view page on double-click row', () => {
    cy.wait(1000);
    cy.get('table tbody tr').first().dblclick();
    cy.url().should('include', '/view');
  });

  it('should navigate to update form via edit button', () => {
    cy.wait(1000);
    cy.get('button mat-icon').contains('edit').first().click({ force: true });
    cy.url().should('include', '/update');
  });

  it('should show no-data row when filter yields no results', () => {
    cy.wait(1000);
    cy.get('#data-search').type('nonexistentproject');
    cy.contains('No data matching the filter');
  });
});
