describe('Track Progress - Project Overview', () => {
  beforeEach(() => {
    cy.visit('/track-progress');
  });

  it('should load and display the project list', () => {
    cy.get('table').should('exist');
    cy.get('table tbody tr').should('have.length.greaterThan', 0);
  });

  it('should filter the table using the search input', () => {
    cy.get('#project-search').clear().type('IT');
    cy.get('table tbody tr').should('exist').each($el => {
      cy.wrap($el).invoke('text').then(text => {
        expect(text.toLowerCase()).to.include('it');
      });
    });
  });

  it('should show no-data row when search yields no results', () => {
    cy.get('#project-search').type('nonexistent');
    cy.contains('No data matching the filter').should('exist');
  });

  it('should navigate to view page on double-clicking a row', () => {
    cy.get('table tbody tr').first().dblclick();
    cy.url().should('include', '/track-progress/view/');
  });

  it('should navigate to update form via edit button', () => {
    cy.get('table tbody tr').first().within(() => {
      cy.get('button mat-icon').contains('edit').click({ force: true });
    });
    cy.url().should('include', '/track-progress/update/');
  });

  it('should navigate to view form via visibility button', () => {
    cy.get('table tbody tr').first().within(() => {
      cy.get('button mat-icon').contains('visibility').click({ force: true });
    });
    cy.url().should('include', '/track-progress/view/');
  });
});

describe('Track Progress - Project Edit Mode', () => {
  const projectId = 1;
  beforeEach(() => {
    cy.visit(`/track-progress/update/${projectId}`);
  });

  it('should populate the form with existing values and allow editing except Project Name', () => {
    // Name input has to be disabled
    cy.get('input[formcontrolname="name"]').should('be.disabled').should('have.value', 'Projekt Alpha');

    // Set new progress
    cy.get('input[formcontrolname="progress"]').should('have.value', '50').clear().type('75');

    // Set Dropdown to different state
    cy.get('mat-select[formcontrolname="state"]').invoke('text').should('include', 'Approved');
    cy.get('mat-select[formcontrolname="state"]').click();
    cy.get('mat-option').contains('Closed').click();

    // Set Dropdown to different phase
    cy.get('mat-select[formcontrolname="phase"]').invoke('text').should('include', 'P3 - Execution Manufacturing Production');
    cy.get('mat-select[formcontrolname="phase"]').click();
    cy.get('mat-option').contains('Completed').click();

    // Save Changes
    cy.get('button[type="submit"]').should('contain.text', 'Save Changes').click();

    cy.url().should('include', '/track-progress');
  });
});

describe('Track Progress - Project View Mode', () => {
  const projectId = 1;
  beforeEach(() => {
    cy.visit(`/track-progress/view/${projectId}`);
  });

  it('should display the progress of project in read-only mode', () => {
    // Test all fields and checks if disabled
    cy.get('input[formcontrolname="name"]').should('be.disabled').should('have.value', 'Projekt Alpha');

    cy.get('input[formcontrolname="progress"]').should('be.disabled').should('have.value', '75');

    cy.get('mat-select[formcontrolname="state"]').should('have.attr', 'aria-disabled', 'true');
    cy.get('mat-select[formcontrolname="state"]').invoke('text').should('include', 'Closed');

    cy.get('mat-select[formcontrolname="phase"]').should('have.attr', 'aria-disabled', 'true');
    cy.get('mat-select[formcontrolname="phase"]').invoke('text').should('include', 'Completed');

    cy.get('button[type="submit"]').should('not.exist');
    cy.get('button').contains('Cancel').click();
    cy.url().should('include', '/track-progress');
  });
});
