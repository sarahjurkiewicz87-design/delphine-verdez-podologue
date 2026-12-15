const navigation = document.querySelector('.nav');
const updateNavigationSize = () => {
  navigation.classList.toggle('is-compact', window.scrollY > 12);
};
updateNavigationSize();
window.addEventListener('scroll', updateNavigationSize, { passive: true });

const booking = document.querySelector('#booking');
const bookingDialog = document.querySelector('#booking-dialog');

booking.addEventListener('click', () => bookingDialog.showModal());

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const mobileMenu = navigation.querySelector('.mobile-menu');
const closeNavigation = () => { mobileMenu.open = false; };
navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeNavigation();
});
document.addEventListener('click', (event) => {
  if (!navigation.contains(event.target)) closeNavigation();
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !mobileMenu.open) return;
  closeNavigation();
  mobileMenu.querySelector('summary').focus();
});
matchMedia('(max-width: 760px)').addEventListener('change', closeNavigation);

const whySlides = document.querySelector('#why-slides');
const whyControls = document.querySelector('.why-controls');
const whyCards = [...whySlides.querySelectorAll('article')];
const whyDots = [...whyControls.querySelectorAll('.why-dot')];
const whyArrows = [...whyControls.querySelectorAll('.why-arrow')];
const whyMobile = matchMedia('(max-width: 760px)');
let whyActive = 0;
const syncWhy = () => {
  if (!whyMobile.matches) return;
  const left = whySlides.getBoundingClientRect().left;
  whyActive = whyCards.reduce((best, card, index) =>
    Math.abs(card.getBoundingClientRect().left - left) < Math.abs(whyCards[best].getBoundingClientRect().left - left) ? index : best, 0);
  whyDots.forEach((dot, index) => {
    if (index === whyActive) dot.setAttribute('aria-current', 'true');
    else dot.removeAttribute('aria-current');
  });
  whyArrows[0].disabled = whyActive === 0;
  whyArrows[1].disabled = whyActive === whyCards.length - 1;
};
const goWhy = (index) => {
  const card = whyCards[Math.max(0, Math.min(whyCards.length - 1, index))];
  whySlides.scrollTo({left: whySlides.scrollLeft + card.getBoundingClientRect().left - whySlides.getBoundingClientRect().left, behavior: reducedMotion.matches ? 'auto' : 'smooth'});
};
whyDots.forEach((dot, index) => dot.addEventListener('click', (event) => { event.preventDefault(); goWhy(index); }));
whyArrows.forEach(arrow => arrow.addEventListener('click', () => goWhy(whyActive + Number(arrow.dataset.step))));
whySlides.addEventListener('scroll', syncWhy, {passive: true});
whyMobile.addEventListener('change', () => { if (whyMobile.matches) { whySlides.scrollLeft = 0; syncWhy(); } });
window.addEventListener('resize', syncWhy, {passive: true});
whyControls.classList.add('is-ready');
syncWhy();

for (const question of document.querySelectorAll('.faq details')) {
  const summary = question.querySelector('summary');
  const answer = question.querySelector('.faq-answer');
  if (typeof answer.animate !== 'function') continue;

  let animation = null;
  let expanding = question.open;

  summary.addEventListener('click', (event) => {
    if (reducedMotion.matches) {
      if (animation) {
        animation.cancel();
        animation = null;
        question.open = expanding;
      }
      return;
    }

    event.preventDefault();
    const startHeight = question.open ? answer.getBoundingClientRect().height : 0;
    const startOpacity = question.open ? getComputedStyle(answer).opacity : 0;
    expanding = animation ? !expanding : !question.open;
    animation?.cancel();

    // Le contenu reste visible le temps de terminer la fermeture.
    question.open = true;
    const endHeight = expanding ? answer.getBoundingClientRect().height : 0;
    const transition = answer.animate([
      { height: `${startHeight}px`, opacity: startOpacity },
      { height: `${endHeight}px`, opacity: expanding ? 1 : 0 }
    ], {
      duration: 340,
      easing: 'cubic-bezier(.25, .65, .25, 1)',
      fill: 'both'
    });
    animation = transition;
    transition.onfinish = () => {
      if (animation !== transition) return;
      question.open = expanding;
      animation = null;
      transition.cancel();
    };
  });
}

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const elements = document.querySelectorAll([
    '.hero-content > *',
    '.portrait',
    '.about-copy > *',
    '.care > .eyebrow, .care > h2',
    '.care-card',
    '.gallery header > *',
    '.photos figure',
    '.why-list article',
    '.faq-inner > *',
    '.contact > .eyebrow, .contact > h2',
    '.contact-info article',
    '.map',
    '.footer-name, .footer-links'
  ].join(', '));

  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.classList.add('is-visible');
      observer.unobserve(target);
    }
  }, { threshold: 0.12 });

  for (const element of elements) {
    element.classList.add('reveal');
    observer.observe(element);
  }
}


// Mobile : apparition de la section de conseils sans animer ses cartes séparément.
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const mobileRevealTargets = document.querySelectorAll('.why header, .why-content');
  const mobileRevealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      mobileRevealObserver.unobserve(entry.target);
    }
  }, {threshold: 0.1});
  const setupMobileReveals = () => {
    mobileRevealObserver.disconnect();
    for (const element of mobileRevealTargets) {
      if (whyMobile.matches) {
        element.classList.add('reveal');
        if (!element.classList.contains('is-visible')) mobileRevealObserver.observe(element);
      } else {
        element.classList.remove('reveal', 'is-visible');
      }
    }
  };
  setupMobileReveals();
  whyMobile.addEventListener('change', setupMobileReveals);
}
