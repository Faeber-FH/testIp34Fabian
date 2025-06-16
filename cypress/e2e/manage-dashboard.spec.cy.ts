/// <reference types="cypress" />
describe('Manage Dashboard', () => {
  beforeEach(() => {
    cy.visit('/manage-dashboards');
  });

  it('should load the form and show the correct title', () => {
    cy.get('h1[class="page-title"]').should('contain.text', 'Create Dashboard');
  });

  it('should validate required fields for a new dashboard', () => {
    cy.get('mat-select[formcontrolname="selectionType"]').click().get('mat-option').first().click();
    cy.get('mat-select[formcontrolname="selectedItem"]').click().get('mat-option').first().click();
    cy.get('mat-select[formcontrolname="visualizationCount"]').click().get('mat-option').first().click();

    cy.get('button').contains('Create Dashboard').click();

    // Save Dashboard Button has to be disabled
    cy.get('button[class="save-button mdc-button mdc-button--raised mat-mdc-raised-button mat-primary mat-mdc-button-disabled mat-mdc-button-base"]').should('be.disabled');

    cy.get('input[formcontrolname="dashboardName"]').type('E2E Dashboard')
    cy.get('button').contains('Choose Visualization').click();
    cy.get('mat-select[formcontrolname="selectedProjectAttribute"]').click().get('mat-option').first().click();
    cy.get('button').contains('Add Visualization').click();

    // Save Dashboard button should not be disabled anymore
    cy.get('button[class="save-button mdc-button mdc-button--raised mat-mdc-raised-button mat-primary mat-mdc-button-base"]').should('not.be.disabled');

    cy.get('button').contains('Cancel').click();
  });

  it('should create a new dashboard', () => {
    cy.get('mat-select[formcontrolname="selectionType"]').click().get('mat-option').first().click();
    cy.get('mat-select[formcontrolname="selectedItem"]').click().get('mat-option').first().click();
    cy.get('mat-select[formcontrolname="visualizationCount"]').click().get('mat-option').first().click();

    cy.get('button').contains('Create Dashboard').click();

    cy.get('input[formcontrolname="dashboardName"]').type('E2E Dashboard')

    cy.get('button').contains('Choose Visualization').click();
    cy.get('mat-select[formcontrolname="selectedProjectAttribute"]').click().get('mat-option').first().click();
    cy.get('button').contains('Add Visualization').click();

    cy.get('button').contains('Save Dashboard').click();

    cy.get('h1[class="dashboard-title"]').should('contain.text', 'E2E Dashboard');
    cy.url().should('include', '/dashboard')
  });
});
