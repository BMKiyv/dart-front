describe('Checking all nav links and sandwich. Landing', () => {
  beforeEach(() => {
    cy.viewport(900, 900);
    cy.visit('/');
  });
  it('Checking news link', () => {
    cy.get('.sandwich-menu').click();
    cy.get('.header__nav').contains('Новини').click();
  });
  it('Checking stat link', () => {
    cy.get('.sandwich-menu').click();
    cy.get('.header__nav').contains('Статистика').click();
  });
  it('Checking register link', () => {
    cy.get('.sandwich-menu').click();
    cy.get('.header__nav').contains('Реєстр').click();
  });
  it('Checking questions link', () => {
    cy.get('.sandwich-menu').click();
    cy.get('.header__nav').contains('Питання та відповіді').click();
  });
  it('Checking contacts link', () => {
    cy.get('.sandwich-menu').click();
    cy.get('.header__nav').contains('Контакти').click();
  });
  it('Checking enter link', () => {
    cy.get('.sandwich-menu').click();
    cy.get('.header__nav').contains('Увійти').click();
    cy.contains('Увійдіть до особистого кабінету');
  });
});
