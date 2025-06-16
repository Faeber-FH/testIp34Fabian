/// <reference types="cypress" />
describe('Focus Topic Form', () => {
  const baseUrl = '/manage-data/focus-topic/add';

  beforeEach(() => {
    cy.visit(baseUrl);
  });

  it('should load the form and show the correct title', () => {
    cy.get('.toolbar h2').should('contain.text', 'Add Focus Topic');
  });

  it('should validate required fields', () => {
    cy.get('button[type="submit"]').should('be.disabled');

    cy.get('input[formcontrolname="name"]').type('E2E Focus Topic');
    cy.get('mat-select[formcontrolname="actionField"]').click();
    cy.get('mat-option').first().click();

    cy.get('button[type="submit"]').should('not.be.disabled');
  });

  it('should submit the form successfully', () => {
    cy.get('input[formcontrolname="name"]').type('E2E Focus Topic');
    cy.get('mat-select[formcontrolname="actionField"]').click();
    cy.get('mat-option').first().click();
    cy.get('button[type="submit"]').click();

    cy.url().should('include', '/manage-data');
    cy.url().should('not.include', '/focus-topic');

    cy.get('#data-search').type('E2E Focus Topic');
    cy.get('table tbody tr').should('have.length', 1);
  });

  it('should navigate away when cancel is clicked', () => {
    cy.get('button').contains('Cancel').click();
    cy.url().should('include', '/manage-data');
  });
});

describe('Focus Topic Form - Edit Mode', () => {
  const topicId = 4;

  beforeEach(() => {
    cy.visit(`/manage-data/focus-topic/update/${topicId}`);
  });

  it('should populate the form with existing values and allow editing', () => {
    cy.get('input[formcontrolname="name"]').should('have.value', 'F4 - Provision of agreed IT services for SpinOffs and Park Innovaare');
    cy.get('mat-select[formcontrolname="actionField"]').invoke('text').should('include', 'Partnership & Service');
    cy.get('input[formcontrolname="name"]').clear().type('F999');
    cy.get('button[type="submit"]').should('contain.text', 'Save Changes').click();

    cy.url().should('include', '/manage-data');
    cy.url().should('not.include', '/focus-topic');

    cy.get('#data-search').type('F999');
    cy.get('table tbody tr').should('have.length', 1);
  });
});

describe('Focus Topic Form - View Mode', () => {
  const topicId = 1;

  beforeEach(() => {
    cy.visit(`/manage-data/focus-topic/view/${topicId}`);
  });

  it('should display the form in read-only mode', () => {
    cy.get('input[formcontrolname="name"]').should('have.value', 'F1 - Support of strategic PSI goals and projects').should('be.disabled');

    cy.contains('Partnership & Service').should('be.visible');

    cy.get('button[type="submit"]').should('not.exist');
    cy.get('button').contains('Cancel').click();
    cy.url().should('include', '/manage-data');
    cy.url().should('not.include', '/focus-topic');
  });
});
