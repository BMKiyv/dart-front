describe('Checking all authorization works', () => {
  beforeEach(() => {
    cy.viewport(900, 900);
    cy.visit('/auth');
  });
  it('Checking all elements are on page', () => {
    cy.get('.auth__back-content').contains('На головну');
    cy.get('.auth__title').contains('Увійдіть до особистого кабінету');
    cy.get('.auth__email');
    cy.get('.auth__forgot_pass').contains('Забули пароль');
    cy.get('.auth__btn-wrapper').contains('Увійти');
  });
  it('Authorizing Access administrator', () => {
    cy.get('#email').type('accessadministrator@fake.com');
    cy.get('#password').type('123123123');
    cy.get('.auth__btn-wrapper').contains('Увійти').click();
    cy.url().should('include', '/access-administrator');
  });
  it('Authorizing Content administrator', () => {
    cy.get('#email').type('contentadministrator@fake.com');
    cy.get('#password').type('123123123');
    cy.get('.auth__btn-wrapper').contains('Увійти').click();
    cy.url().should('include', '/content-administrator');
  });
  it('Authorizing commissioner', () => {
    cy.get('#email').type('commissioner@fake.com');
    cy.get('#password').type('123123123');
    cy.get('.auth__btn-wrapper').contains('Увійти').click();
    cy.url().should('include', '/commissioner');
  });
  it('Authorizing presiding commissioner', () => {
    cy.get('#email').type('presidingcommissioner@fake.com');
    cy.get('#password').type('123123123');
    cy.get('.auth__btn-wrapper').contains('Увійти').click();
    cy.url().should('include', '/presiding-commissioner');
  });
  it('Authorizing deputy presiding commissioner', () => {
    cy.get('#email').type('deputypresidingcommissioner@fake.com');
    cy.get('#password').type('123123123');
    cy.get('.auth__btn-wrapper').contains('Увійти').click();
    cy.url().should('include', '/deputy-presiding-commissioner');
  });
  it('Authorizing secretary commissioner', () => {
    cy.get('#email').type('secretarycommission@fake.com');
    cy.get('#password').type('123123123');
    cy.get('.auth__btn-wrapper').contains('Увійти').click();
    cy.url().should('include', '/secretary-commission');
  });
  it('Authorizing hotel', () => {
    cy.get('#email').type('hotel@fake.com');
    cy.get('#password').type('123123123');
    cy.get('.auth__btn-wrapper').contains('Увійти').click();
    cy.url().should('include', '/hotel');
  });
  it('Authorizing touroperator', () => {
    cy.get('#email').type('touroperator@fake.com');
    cy.get('#password').type('123123123');
    cy.get('.auth__btn-wrapper').contains('Увійти').click();
    cy.url().should('include', '/tour-operator');
  });
});
