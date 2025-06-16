/// <reference types="cypress" />
describe('Choose Data Screen', () => {
  const cards = [
    { icon: 'rocket_launch', title: 'Action Field', route: '/manage-data/action-field/add' },
    { icon: 'visibility',    title: 'Focus Topic', route: '/manage-data/focus-topic/add' },
    { icon: 'settings',      title: 'Project', route: '/manage-data/project/add' },
    { icon: 'receipt_long',  title: 'Program', route: '/manage-data/program/add' },
    { icon: 'lightbulb',     title: 'Initiative', route: '/manage-data/initiative/add' },
    { icon: 'flag',          title: 'Task', route: '/manage-data/task/add' },
    { icon: 'alarm',         title: 'Deferred Topic', route: '/manage-data/deferred-topic/add' },
  ];

  beforeEach(() => {
    cy.visit('/manage-data/add');
  });

  it('should display all cards with correct titles', () => {
    cy.get('.card').should('have.length', cards.length);
    cards.forEach(card => {
      cy.contains('.card-label', card.title).should('exist');
    });
  });

  it('should navigate to the correct route when a card is clicked', () => {
    cards.forEach(card => {
      cy.contains('.card', card.title).click();
      cy.url().should('include', card.route);
      cy.go('back');
    });
  });

  it('should navigate back on Escape key press', () => {
    cy.get('body').trigger('keydown', { key: 'Escape' });
    cy.url().should('include', '/manage-data');
  });
});
