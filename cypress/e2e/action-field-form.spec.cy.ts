/// <reference types="cypress" />
describe('Action Field Form', () => {
  const baseUrl = '/manage-data/action-field/add';

  beforeEach(() => {
    cy.visit(baseUrl);
  });

  it('should load the form and show the correct title', () => {
    cy.get('.toolbar h2').should('contain.text', 'Add Action Field');
  });

  it('should validate required fields', () => {
    cy.get('button[type="submit"]').should('be.disabled');

    cy.get('input[formcontrolname="name"]').type('E2E Field Name');
    cy.get('textarea[formcontrolname="goal"]').type('E2E Field Goal');

    cy.get('button[type="submit"]').should('not.be.disabled');
  });

  it('should submit the form successfully', () => {
    cy.get('input[formcontrolname="name"]').type('E2E Field Name');
    cy.get('textarea[formcontrolname="goal"]').type('E2E Field Goal');
    cy.get('button[type="submit"]').click();

    cy.url().should('include', '/manage-data');
    cy.url().should('not.include', '/action-field');

    cy.get('#data-search').type('E2E Field Name');
    cy.get('table tbody tr').should('have.length', 1);
  });

  it('should navigate away when cancel is clicked', () => {
    cy.get('button').contains('Cancel').click();
    cy.url().should('include', '/manage-data/add');
  });
});

describe('Action Field Form - Edit Mode', () => {
  const fieldId = 4;

  beforeEach(() => {
    cy.visit(`/manage-data/action-field/update/${fieldId}`);
  });

  it('should populate the form with existing values and allow editing', () => {
    cy.get('input[formcontrolname="name"]').should('have.value', 'People & Organisation');
    cy.get('textarea[formcontrolname="goal"]').should('have.value', 'Mock Goal');

    cy.get('input[formcontrolname="name"]').clear().type('E2E Updated Action Field Name');
    cy.get('textarea[formcontrolname="goal"]').clear().type('Updated Goal');

    cy.get('button[type="submit"]').should('contain.text', 'Save Changes').click();

    cy.url().should('include', '/manage-data');
    cy.url().should('not.include', '/action-field');
    cy.get('mat-select').first().click();
    cy.get('mat-option').contains('ActionField').click();
    cy.get('#data-search').type('E2E Updated Action Field Name');
    cy.get('table tbody tr').should('have.length', 1);
  });
});


describe('Action Field Form - View Mode', () => {
  const fieldId = 1;

  beforeEach(() => {
    cy.visit(`/manage-data/action-field/view/${fieldId}`);
  });

  it('should display the form in read-only mode', () => {
    cy.get('input[formcontrolname="name"]').should('have.value', 'Partnership & Service').should('be.disabled');
    cy.get('textarea[formcontrolname="goal"]').should('have.value', 'Mock Goal').should('be.disabled');

    cy.get('button[type="submit"]').should('not.exist');
    cy.get('button').contains('Cancel').click();
    cy.url().should('include', '/manage-data');
    cy.url().should('not.include', '/action-field');
  });
});
