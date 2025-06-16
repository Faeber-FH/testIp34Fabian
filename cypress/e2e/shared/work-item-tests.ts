/// <reference types="cypress" />
export function generateWorkItemTests(type: string, title: string, itemId: number) {
  const baseUrl = `/manage-data/${type}`;

  describe(`${title} Form`, () => {
    const addUrl = baseUrl + '/add';

    beforeEach(() => {
      cy.visit(addUrl);
    });

    it('should load the form and show the correct title', () => {
      cy.get('.toolbar h2').should('contain.text', `Add ${title}`);
    });

    it('should validate required fields', () => {
      cy.get('button[type="submit"]').should('be.disabled');

      cy.get('input[formcontrolname="name"]').type(`E2E ${title}`);
      cy.get('input[formcontrolname="identifier"]').type(`${title[0]}-E2E`);
      cy.get('input[formcontrolname="owner"]').type('John Doe');
      cy.get('mat-select[formcontrolname="state"]').click();
      cy.get('mat-option').first().click();
      cy.get('mat-select[formcontrolname="focusTopic"]').click();
      cy.get('mat-option').first().click();

      cy.get('button[type="submit"]').should('not.be.disabled');
    });

    it('should submit the form successfully', () => {
      cy.get('input[formcontrolname="name"]').type(`E2E ${title}`);
      cy.get('input[formcontrolname="identifier"]').type(`${title[0]}-E2E`);
      cy.get('input[formcontrolname="owner"]').type('John Doe');
      cy.get('textarea[formcontrolname="description"]').type(`Automated test ${title}`);
      cy.get('input[formcontrolname="progress"]').type('50');
      cy.get('input[formcontrolname="points"]').type('10');
      cy.get('mat-select[formcontrolname="state"]').click();
      cy.get('mat-option').first().click();
      cy.get('mat-select[formcontrolname="focusTopic"]').click();
      cy.get('mat-option').first().click();

      cy.get('button[type="submit"]').click();

      cy.url().should('include', '/manage-data');
      cy.url().should('not.include', `${type}`);

      cy.get('#data-search').type(`E2E ${title}`);
      cy.get('table tbody tr').should('have.length', 1);
    });

    it('should navigate away when cancel is clicked', () => {
      cy.get('button').contains('Cancel').click();
      cy.url().should('include', '/manage-data');
      cy.url().should('not.include', `${type}`);
    });
  });

  describe(`${title} Form - Edit Mode`, () => {

    beforeEach(() => {
      cy.visit(`${baseUrl}/update/${itemId}`);
    });

    it('should populate the form with existing values and allow editing', () => {
      cy.get('input[formcontrolname="name"]').clear().type(`Updated ${title} Name`, { parseSpecialCharSequences: false });
      cy.get('input[formcontrolname="identifier"]').clear().type(`TE2E ${title}`, { parseSpecialCharSequences: false });
      cy.get('input[formcontrolname="owner"]').clear().type(`E2E ${title} Owner`, { parseSpecialCharSequences: false });
      cy.get('textarea[formcontrolname="description"]').clear().type(`Updated description for ${title}`, { parseSpecialCharSequences: false });
      cy.get('input[formcontrolname="progress"]').clear().type('10');
      cy.get('input[formcontrolname="points"]').clear().type('5');
      cy.get('mat-select[formcontrolname="state"]').click();
      cy.get('mat-option').first().click();
      cy.get('mat-select[formcontrolname="focusTopic"]').click();
      cy.get('mat-option').first().click();

      cy.get('button[type="submit"]').should('contain.text', 'Save Changes').click();

      cy.url().should('include', '/manage-data');
      cy.url().should('not.include', `/${type}`);

      cy.get('#data-search').type(`Updated ${title} Name`, { parseSpecialCharSequences: false });
      cy.get('table tbody tr').should('have.length', 1);
    });
  });

  describe(`${title} Form - View Mode`, () => {

    beforeEach(() => {
      cy.visit(`/manage-data/${type}/view/${itemId}`);
    });

    it('should display the form in read-only mode', () => {
      cy.get('input[formcontrolname="name"]')
        .should('be.disabled')
        .should('have.value', `Updated ${title} Name`);

      cy.get('input[formcontrolname="identifier"]')
        .should('be.disabled')
        .should('have.value', `TE2E ${title}`);

      cy.get('input[formcontrolname="owner"]')
        .should('be.disabled')
        .should('have.value', `E2E ${title} Owner`);

      cy.get('textarea[formcontrolname="description"]')
        .should('be.disabled')
        .should('have.value', `Updated description for ${title}`);

      cy.get('input[formcontrolname="progress"]')
        .should('be.disabled')
        .should('have.value', '10');

      cy.get('input[formcontrolname="points"]')
        .should('be.disabled')
        .should('have.value', '5');

      cy.get('mat-select[formcontrolname="state"]')
        .should('have.class', 'mat-mdc-select-disabled')
        .within(() => {
          cy.get('.mat-mdc-select-value-text').should('contain.text', 'Created');
        });
      cy.get('mat-select[formcontrolname="focusTopic"]')
        .should('have.class', 'mat-mdc-select-disabled')
        .within(() => {
          cy.get('.mat-mdc-select-value-text').should('contain.text', 'F1 - Support of strategic PSI goals and projects');
        });

      cy.get('button[type="submit"]').should('not.exist');
      cy.get('button').contains('Cancel').click();

      cy.url().should('include', '/manage-data');
      cy.url().should('not.include', `/${type}`);
    });
  });
}
