/// <reference types="cypress" />
describe('Project Form', () => {
  beforeEach(() => {
    cy.visit('/manage-data/project/add');
  });

  it('should load the form and show the correct title', () => {
    cy.get('.toolbar h2').should('contain.text', 'Add Project');
  });

  it('should validate required fields', () => {
    cy.get('button[type="submit"]').should('be.disabled');

    cy.get('input[formcontrolname="name"]').type('E2E Project Name', { force: true });
    cy.get('input[formcontrolname="owner"]').type('E2E Project Owner');
    cy.get('input[formcontrolname="id"]').type('E2E Project ID');
    cy.get('input[formcontrolname="startDate"]').type('01.01.2025', { force: true });
    cy.get('input[formcontrolname="endDate"]').type('20.01.2025', { force: true });

    cy.get('input[formcontrolname="effortDay"]').type('2');
    cy.get('input[formcontrolname="dayCost"]').type('500');
    cy.get('input[formcontrolname="budget"]').type('1500');

    cy.get('mat-select[formcontrolname="state"]').click().get('mat-option').first().click()
    cy.get('mat-select[formcontrolname="phase"]').click().get('mat-option').first().click()
    cy.get('mat-select[formcontrolname="focusTopic"]').click({force: true}).get('mat-option').first().click()

    cy.get('button[type="submit"]').should('not.be.disabled');
  });

  it('should submit the form successfully', () => {
    cy.get('input[formcontrolname="name"]').type('E2E Project Name', { force: true });
    cy.get('input[formcontrolname="owner"]').type('E2E Project Owner');
    cy.get('input[formcontrolname="id"]').type('E2E Project ID');
    cy.get('input[formcontrolname="startDate"]').type('01.01.2025', { force: true });
    cy.get('input[formcontrolname="endDate"]').type('20.01.2025', { force: true });

    cy.get('input[formcontrolname="effortDay"]').type('2');
    cy.get('input[formcontrolname="dayCost"]').type('500');
    cy.get('input[formcontrolname="budget"]').type('1500');
    cy.get('input[formcontrolname="points"]').type('2');
    cy.get('input[formcontrolname="progress"]').type('0');

    cy.get('mat-select[formcontrolname="state"]').click().get('mat-option').first().click()
    cy.get('mat-select[formcontrolname="phase"]').click().get('mat-option').first().click()
    cy.get('mat-select[formcontrolname="focusTopic"]').click({force: true}).get('mat-option').first().click()
    cy.get('mat-select[formcontrolname="program"]').click().get('mat-option').first().click()
    cy.get('mat-select[formcontrolname="projectClass"]').click().get('mat-option').first().click()
    cy.get('mat-select[formcontrolname="provider"]').click().get('mat-option').first().click()
    cy.get('mat-select[formcontrolname="projectType"]').click({force: true}).get('mat-option').first().click()
    cy.get('mat-select[formcontrolname="color"]').click().get('mat-option').first().click()
    cy.get('mat-select[formcontrolname="scheduleType"]').click({force: true}).get('mat-option').first().click()

    cy.get('button[type="submit"]').click();

    cy.url().should('include', '/manage-data');
    cy.url().should('not.include', '/project');

    cy.get('#data-search').type('E2E Project Name');
    cy.get('table tbody tr').should('have.length.gt', 0);
  });

  it('should navigate away when cancel is clicked', () => {
    cy.get('button').contains('Cancel').click();
    cy.url().should('include', '/manage-data/add');
  });
});

describe('Project Form - Edit Mode', () => {
  const projectId = 1;
  beforeEach(() => {
    cy.visit(`/manage-data/project/update/${projectId}`);
  });

  it('should populate the form with existing values ', () => {
    cy.get('input[formcontrolname="name"]').clear().type('Updated Projekt Alpha');
    cy.get('input[formcontrolname="owner"]').clear().type('Updated Muster Max');
    cy.get('input[formcontrolname="id"]').clear().type('2025-2003');
    cy.get('input[formcontrolname="startDate"]').clear().type('01.04.2025');
    cy.get('input[formcontrolname="endDate"]').clear().type('01.08.2026');

    cy.get('input[formcontrolname="effortDay"]').clear().type('200');
    cy.get('input[formcontrolname="dayCost"]').clear().type('750');
    cy.get('input[formcontrolname="budget"]').clear().type('750000');
    cy.get('input[formcontrolname="points"]').clear().type('2');
    cy.get('input[formcontrolname="progress"]').clear().type('60');

    cy.get('mat-select[formcontrolname="state"]').click();
    cy.get('mat-option').contains('Created').click();

    cy.get('mat-select[formcontrolname="phase"]').click();
    cy.get('mat-option').contains('P0 - Preparation').click();

    cy.get('mat-select[formcontrolname="focusTopic"]').click();
    cy.get('mat-option').contains('F2 - Strengthening cooperation').click();

    cy.get('mat-select[formcontrolname="program"]').click();
    cy.get('mat-option')
    cy.get('mat-option').contains('GUARDIANS').click();

    cy.get('mat-select[formcontrolname="projectClass"]').click();
    cy.get('mat-option').contains('S').click();

    cy.get('mat-select[formcontrolname="provider"]').click();
    cy.get('mat-option').contains('HR').click();

    cy.get('mat-select[formcontrolname="projectType"]').click();
    cy.get('mat-option').contains('IT Project').click();

    cy.get('mat-select[formcontrolname="color"]').click();
    cy.get('mat-option').contains('Red').click();

    cy.get('mat-select[formcontrolname="scheduleType"]').click();
    cy.get('mat-option').contains('Project Online').click();

    // Save Changes
    cy.get('button[type="submit"]').should('contain.text', 'Save Changes').click();

    cy.url().should('include', '/manage-data');
  });
});

describe('Project Form - View Mode', () => {
  const projectId = 1;
  beforeEach(() => {
    cy.visit(`/manage-data/project/view/${projectId}`);
  });

  it('should display the form in read-only mode', () => {
    cy.get('input[formcontrolname="name"]').should('be.disabled').should('have.value', 'Updated Projekt Alpha');
    cy.get('input[formcontrolname="owner"]').should('be.disabled').should('have.value', 'Updated Muster Max');
    cy.get('input[formcontrolname="id"]').should('be.disabled').should('have.value', '2025-2003');
    cy.get('input[formcontrolname="startDate"]').should('be.disabled').should('have.value', '01.04.2025');
    cy.get('input[formcontrolname="endDate"]').should('be.disabled').should('have.value', '01.08.2026');

    cy.get('input[formcontrolname="effortDay"]').should('be.disabled').should('have.value', '200');
    cy.get('input[formcontrolname="dayCost"]').should('be.disabled').should('have.value', '750');
    cy.get('input[formcontrolname="budget"]').should('be.disabled').should('have.value', '750000');
    cy.get('input[formcontrolname="points"]').should('be.disabled').should('have.value', '2');
    cy.get('input[formcontrolname="progress"]').should('be.disabled').should('have.value', '60');

    cy.get('mat-select[formcontrolname="state"]').should('have.attr', 'aria-disabled', 'true');
    cy.get('mat-select[formcontrolname="state"]').invoke('text').should('include', 'Created');

    cy.get('mat-select[formcontrolname="phase"]').should('have.attr', 'aria-disabled', 'true');
    cy.get('mat-select[formcontrolname="phase"]').invoke('text').should('include', 'P0 - Preparation');

    cy.get('mat-select[formcontrolname="focusTopic"]').should('have.attr', 'aria-disabled', 'true');
    cy.get('mat-select[formcontrolname="focusTopic"]').invoke('text').should('include', 'F2 - Strengthening cooperation');

    cy.get('mat-select[formcontrolname="program"]').should('have.attr', 'aria-disabled', 'true');
    cy.get('mat-select[formcontrolname="program"]').invoke('text').should('include', 'GUARDIANS');

    cy.get('mat-select[formcontrolname="projectClass"]').should('have.attr', 'aria-disabled', 'true');
    cy.get('mat-select[formcontrolname="projectClass"]').invoke('text').should('include', 'S');

    cy.get('mat-select[formcontrolname="provider"]').should('have.attr', 'aria-disabled', 'true');
    cy.get('mat-select[formcontrolname="provider"]').invoke('text').should('include', 'HR');

    cy.get('mat-select[formcontrolname="projectType"]').should('have.attr', 'aria-disabled', 'true');
    cy.get('mat-select[formcontrolname="projectType"]').invoke('text').should('include', 'IT Project');

    cy.get('mat-select[formcontrolname="color"]').should('have.attr', 'aria-disabled', 'true');
    cy.get('mat-select[formcontrolname="color"]').invoke('text').should('include', 'Red');

    cy.get('mat-select[formcontrolname="scheduleType"]').should('have.attr', 'aria-disabled', 'true');
    cy.get('mat-select[formcontrolname="scheduleType"]').invoke('text').should('include', 'Project Online');

    cy.get('button[type="submit"]').should('not.exist');
    cy.get('button').contains('Cancel').click();
    cy.url().should('include', '/manage-data');
  });

  describe('Project Form - Delete Project', () => {
    beforeEach(() => {
      cy.visit('/manage-data');
    });

    it('should delete a specific project', () => {
      cy.get('#data-search').type('E2E Project Name');
      cy.get('button').contains('delete').click({force: true})

      cy.get('#data-search').type('E2E Project Name');
      cy.get('table tbody tr').contains('E2E Project Name').should('not.exist');
    });
  });
});
