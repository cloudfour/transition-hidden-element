import { transitionHiddenElement } from '../../src/index.js';

const opacityIsTransitioning = (element) => {
  const opacity = getComputedStyle(element).getPropertyValue('opacity');
  return opacity > 0 && opacity < 1;
};

describe('Fade With Timeout waitMode', () => {
  it('Showing', () => {
    cy.visit('/').then((contextWindow) => {
      cy.log('Check initial state');
      cy.get('.js-fade-out-timeout').should('have.attr', 'hidden', 'hidden');

      cy.log('Trigger `show()`');
      cy.get('.js-show-fade-out-timeout').click();

      cy.log('Check that hidden has been toggled');
      cy.get('.js-fade-out-timeout').should('not.have.attr', 'hidden');

      cy.log('Wait for transition to begin');
      cy.wait(100);

      cy.log('Confirm element is transitioning');
      cy.wrap({ transitioning: opacityIsTransitioning })
        .invoke(
          'transitioning',
          contextWindow.document.querySelector('.js-fade-out-timeout'),
        )
        .should('be.true');
    });
  });

  it('Hiding', () => {
    cy.visit('/').then((contextWindow) => {
      cy.log('Override initial state');
      cy.get('.js-fade-out-timeout').then((fader) => {
        fader[0].removeAttribute('hidden');
        fader[0].classList.add('is-shown');
      });

      cy.log('Confirm state override was successful');
      cy.get('.js-fade-out-timeout').should('not.have.attr', 'hidden');

      cy.log('Trigger `hide()`');
      cy.get('.js-hide-fade-out-timeout').click();

      cy.log('Wait for transition to begin');
      cy.wait(100);

      cy.log('Confirm element is transitioning');
      cy.wrap({ transitioning: opacityIsTransitioning })
        .invoke(
          'transitioning',
          contextWindow.document.querySelector('.js-fade-out-timeout'),
        )
        .should('be.true');

      cy.log('Confirm `hidden` is not added until after the timeout');
      cy.get('.js-fade-out-timeout').should('not.have.attr', 'hidden');

      cy.log('Wait for timeout to end');
      cy.wait(300);

      cy.log('Confirm `hidden` is added when the timeout ends');
      cy.get('.js-fade-out-timeout').should('have.attr', 'hidden');
    });
  });

  it('Toggling', () => {
    cy.visit('/').then((contextWindow) => {
      cy.log('Check initial state');
      cy.get('.js-fade-out-timeout').should('have.attr', 'hidden');

      cy.log('Trigger `toggle()` (show)');
      cy.get('.js-toggle-fade-out-timeout').click();

      cy.log('Confirm the hidden attribute has been removed');
      cy.get('.js-fade-out-timeout').should('not.have.attr', 'hidden');

      cy.log('Wait for transition to begin');
      cy.wait(100);

      cy.log('Confirm element is transitioning');
      cy.wrap({ transitioning: opacityIsTransitioning })
        .invoke(
          'transitioning',
          contextWindow.document.querySelector('.js-fade-out-timeout'),
        )
        .should('be.true');

      cy.log('Wait for transition to end');
      cy.wait(300);

      cy.log('Trigger another `toggle()` (hide)');
      cy.get('.js-toggle-fade-out-timeout').click();

      cy.log('Wait for transition to begin');
      cy.wait(100);

      cy.log('Confirm element is transitioning');
      cy.wrap({ transitioning: opacityIsTransitioning })
        .invoke(
          'transitioning',
          contextWindow.document.querySelector('.js-fade-out-timeout'),
        )
        .should('be.true');

      cy.log('Confirm `hidden` is not added during the timeout');
      cy.get('.js-fade-out-timeout').should('not.have.attr', 'hidden');

      cy.log('Wait for transition to end');
      cy.wait(300);

      cy.log('Confirm `hidden` is added when the timeout ends');
      cy.get('.js-fade-out-timeout').should('have.attr', 'hidden');
    });
  });

  it('Showing cancels every pending hide timeout', () => {
    cy.visit('/');
    cy.window().then((contextWindow) => {
      const element = contextWindow.document.createElement('div');
      const transitioner = transitionHiddenElement({
        element,
        visibleClass: 'is-shown',
        waitMode: 'timeout',
        timeoutDuration: 300,
      });

      transitioner.show();
      transitioner.hide();
      transitioner.hide();
      transitioner.show();

      cy.wait(400).then(() => {
        assert.isFalse(element.hasAttribute('hidden'));
        assert.isFalse(transitioner.isHidden());
      });
    });
  });
});
