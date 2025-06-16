/// <reference types="cypress" />
describe('Program Form', () => {
  const baseUrl = '/manage-data/program/add';

  beforeEach(() => {
    cy.visit(baseUrl);
  });

  it('should load the form and show the correct title', () => {
    cy.get('.toolbar h2').should('contain.text', 'Add Program');
  });

  it('should validate required fields', () => {
    cy.get('button[type="submit"]').should('be.disabled');

    cy.get('input[formcontrolname="name"]').type('E2E Program Name');

    cy.get('button[type="submit"]').should('not.be.disabled');
  });

  it('should submit the form successfully', () => {
    cy.get('input[formcontrolname="name"]').type('E2E Program Name');
    cy.get('button[type="submit"]').click();

    cy.url().should('include', '/manage-data');
    cy.url().should('not.include', '/program');

    cy.get('#data-search').type('E2E Program Name');
    cy.get('table tbody tr').should('have.length', 1);
  });

  it('should navigate away when cancel is clicked', () => {
    cy.get('button').contains('Cancel').click();
    cy.url().should('include', '/manage-data/add');
  });
});

describe('Program Form - Edit Mode', () => {
  const fieldId = 2;

  beforeEach(() => {
    cy.visit(`/manage-data/program/update/${fieldId}`);
  });

  it('should populate the form with existing values and allow editing', () => {
    cy.get('input[formcontrolname="name"]').should('have.value', 'Digital & Smart Campus');

    cy.get('input[formcontrolname="name"]').clear().type('E2E Updated Program Name');

    cy.get('button[type="submit"]').should('contain.text', 'Save Changes').click();

    cy.url().should('include', '/manage-data');
    cy.url().should('not.include', '/program');
    cy.get('#data-search').type('E2E Updated Program Name');
    cy.get('mat-select').first().click();
    cy.get('mat-option').contains('Program').click();
    cy.get('table tbody tr').should('have.length', 1);
  });
});


describe('Program Form - View Mode', () => {
  const fieldId = 1;

  beforeEach(() => {
    cy.visit(`/manage-data/program/view/${fieldId}`);
  });

  it('should display the form in read-only mode', () => {
    cy.get('input[formcontrolname="name"]').should('have.value', 'GUARDIANS').should('be.disabled');

    cy.get('button[type="submit"]').should('not.exist');
    cy.get('button').contains('Cancel').click();
    cy.url().should('include', '/manage-data');
    cy.url().should('not.include', '/action-field');
  });
});
