describe('Creating categorization requests', () => {
  // beforeEach(() => {
  //   cy.viewport(1500, 900);
  // });
  it('Loggin as hotel and fill request', () => {
    cy.visit('/auth');
    cy.get('input[type="email"]').type('hotel@fake.com');
    cy.get('input[type="password"]').type('123123123');
    cy.get('.auth__btn-wrapper').contains('Увійти').click();
    cy.url().should('include', '/hotel');
    cy.get('.change_star_category__btn').contains('Змінити').click();
    cy.url().should('include', '/create');
    cy.get('.file__drag-field').then((els) => {
      [...els].forEach((el) =>
        cy.wrap(el).attachFile('test.jpg', {
          subjectType: 'drag-n-drop',
        })
      );
    });
    cy.get('.photo__drag-field').attachFile('test.jpg', {
      subjectType: 'drag-n-drop',
    });
    cy.get('.rate__wrapper .vue-star-rating-star').first().click();
    cy.get('input[type="text"]').then((els) => {
      [...els].forEach((el) => cy.wrap(el).fill('cypress1'));
    });
    cy.get('#sign_and_send').click();
  });
});
