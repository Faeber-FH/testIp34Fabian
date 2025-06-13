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
