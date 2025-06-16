/// <reference types="cypress" />
describe('Sidebar Navigation', () => {
  const routes = [
    { path: '/dashboard', name: 'Dashboard', icon: 'home' },
    { path: '/manage-data', name: 'Manage Data', icon: 'storage' },
    { path: '/manage-dashboards', name: 'Manage Dashboards', icon: 'insert_chart_outlined' },
    { path: '/track-progress', name: 'Track Progress', icon: 'rocket_launch' },
    { path: '/permissions', name: 'Permissions', icon: 'key' }
  ];

  beforeEach(() => {
    cy.visit('/');
    cy.get('mat-nav-list', { timeout: 15000 }).should('exist');
  });

  it('should display the toolbar with the logo', () => {
    cy.get('mat-toolbar.sidenav-header').should('exist');
    cy.get('mat-toolbar img.logo')
      .should('have.attr', 'src', 'assets/psi.png')
      .and('have.attr', 'alt', 'Logo');
  });

  it('should display all navigation links with correct icons and names', () => {
    routes.forEach(({ name, icon }) => {
      cy.get('mat-nav-list a.nav-item')
        .contains('span.nav-text', name)
        .parents('a.nav-item')
        .within(() => {
          cy.get('mat-icon.nav-icon').should('contain.text', icon);
        });
    });
  });

  it('should navigate correctly when a sidebar link is clicked', () =>
    routes.forEach(({path, name}) => {
      cy.visit('/');

      cy.get('mat-nav-list a.nav-item')
        .contains('span.nav-text', name)
        .parents('a.nav-item')
        .click();

      cy.url().should('include', path);
    }));

  it('should highlight active link with the active-link class', () => {
    cy.get('mat-nav-list a.nav-item')
      .contains('span.nav-text', 'Track Progress')
      .click();

    cy.get('a.nav-item.active-link')
      .should('exist')
      .and('contain.text', 'Track Progress');
  });
});
