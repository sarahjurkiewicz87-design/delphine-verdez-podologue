const navigation = document.querySelector('.nav');
const updateNavigationSize = () => {
  navigation.classList.toggle('is-compact', window.scrollY > 12);
};
updateNavigationSize();
window.addEventListener('scroll', updateNavigationSize, { passive: true });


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

/* FAQ : une seule réponse ouverte, transitions conservées. */
(() => {
  const questions = [...document.querySelectorAll('.faq details')];
  const controllers = [];
  for (const question of questions) {
    const summary = question.querySelector('summary');
    const answer = question.querySelector('.faq-answer');
    if (!summary || !answer) continue;
    // Le groupement natif reste disponible si JavaScript ne se charge pas.
    question.removeAttribute('name');
    let animation = null;
    let desired = question.open;
    function setOpen(open) {
      if (desired === open && (animation || question.open === open)) return;
      const startHeight = question.open ? answer.getBoundingClientRect().height : 0;
      const startOpacity = question.open ? Number(getComputedStyle(answer).opacity) : 0;
      desired = open;
      animation?.cancel();
      animation = null;
      if (reducedMotion.matches || typeof answer.animate !== 'function') { question.open = open; return; }
      question.open = true;
      const endHeight = open ? answer.getBoundingClientRect().height : 0;
      const transition = answer.animate([
        {height: startHeight + 'px', opacity: startOpacity},
        {height: endHeight + 'px', opacity: open ? 1 : 0}
      ], {duration:340, easing:'cubic-bezier(.25,.65,.25,1)', fill:'both'});
      animation = transition;
      transition.onfinish = () => {
        if (animation !== transition) return;
        question.open = desired;
        animation = null;
        transition.cancel();
      };
    }
    const controller = {question,setOpen,isOpen:()=>desired};
    controllers.push(controller);
    summary.addEventListener('click', event => {
      event.preventDefault();
      const open = !controller.isOpen();
      if (open) for (const other of controllers) if (other !== controller) other.setOpen(false);
      controller.setOpen(open);
    });
  }
})();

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

/* Natural scrolling: no wheel/touch interception and an intact fallback. */
(() => {
  const section = document.getElementById('soins');
  if (!section) return;
  const cards = [...section.querySelectorAll('.care-card')];
  if (cards.length !== 4) return;
  const enabled = matchMedia('(max-width: 760px) and (min-height: 480px) and (prefers-reduced-motion: no-preference)');
  const stage = document.createElement('div');
  stage.className = 'care-story-stage';
  stage.dataset.slide = '0';
  const heading = document.createElement('header');
  heading.className = 'care-story-header';
  heading.innerHTML = '<p class="eyebrow">Pédicurie-podologie</p><h2>Les soins et consultations</h2>';
  stage.append(heading);
  const stack = document.createElement('div');
  stack.className = 'care-story-scenes';
  const scenes = cards.map((card, i) => {
    const scene = document.createElement('article');
    scene.className = 'care-story-scene' + (i === 0 ? ' is-active' : '');
    scene.id = 'care-story-' + (i + 1);
    scene.setAttribute('aria-hidden', i === 0 ? 'false' : 'true');
    const art = document.createElement('div');
    art.className = 'care-story-art';
    const icon = card.querySelector('svg').cloneNode(true);
    icon.removeAttribute('class');
    art.setAttribute('aria-hidden', 'true');
    art.append(icon);
    const kicker = document.createElement('p');
    kicker.className = 'care-story-kicker';
    kicker.textContent = 'Soin ' + (i + 1) + ' sur ' + cards.length;
    scene.append(art, kicker, card.querySelector('h3').cloneNode(true), card.querySelector('p:not(.eyebrow)').cloneNode(true));
    const link = card.querySelector('.care-detail-link');
    if (link) scene.append(link.cloneNode(true));
    scene.inert = i !== 0;
    stack.append(scene);
    return scene;
  });
  stage.append(stack);
  const controls = document.createElement('div');
  controls.className = 'care-story-controls';
  const steps = document.createElement('div');
  steps.className = 'care-story-steps';
  steps.setAttribute('role','group');
  steps.setAttribute('aria-label','Accéder aux soins');
  const labels = ['Pédicurie', 'Ongles', 'Ort. d’orteils', 'Diabète / oncologie'];
  const buttons = labels.map((label, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.setAttribute('aria-label', cards[i].querySelector('h3').textContent);
    button.setAttribute('aria-controls', scenes[i].id);
    button.setAttribute('aria-current', i === 0 ? 'true' : 'false');
    button.addEventListener('click', () => {
      const travel = Math.max(0, section.offsetHeight - stage.offsetHeight);
      const top = window.scrollY + section.getBoundingClientRect().top + travel * i / (cards.length - 1);
      window.scrollTo({top, behavior:'smooth'});
    });
    steps.append(button);
    return button;
  });
  const hint = document.createElement('p');
  hint.className = 'care-story-hint';
  hint.innerHTML = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3V16M5 11l5 5 5-5"/></svg><span>Défiler pour découvrir les soins</span>';
  controls.append(steps, hint);
  stage.append(controls);
  section.append(stage);
  let current = -1;
  function show(index) {
    if (index === current) return;
    current = index;
    stage.dataset.slide = String(index);
    scenes.forEach((scene, i) => {
      scene.classList.toggle('is-active', i === index);
      scene.inert = i !== index;
      scene.setAttribute('aria-hidden', i === index ? 'false' : 'true');
      buttons[i].setAttribute('aria-current', i === index ? 'true' : 'false');
    });
    hint.querySelector('span').textContent = index === 3 ? 'Continuer vers le cabinet' : 'Défiler pour découvrir le soin suivant';
  }
  let pending = false;
  function update() {
    pending = false;
    if (!enabled.matches) return;
    const rect = section.getBoundingClientRect();
    const travel = Math.max(1, section.offsetHeight - stage.offsetHeight);
    const progress = Math.min(1, Math.max(0, -rect.top / travel));
    show(Math.round(progress * (cards.length - 1)));
  }
  function schedule() {
    if (!pending) { pending = true; requestAnimationFrame(update); }
  }
  function setup() {
    section.classList.toggle('care-story-enabled', enabled.matches);
    if (enabled.matches) update();
  }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', setup, {passive:true});
  enabled.addEventListener('change', setup);
  setup();
})();

/* Teinte indépendante aux deux bords du viewport, sans bande visible. */
(() => {
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  const mobile = matchMedia('(max-width: 760px)');
  const sections = [...document.querySelectorAll('main > section, footer')];
  const stage = document.querySelector('.care-story-stage');
  let previousTop, previousBottom, pending = false;
  function updateTint() {
    pending = false;
    if (!mobile.matches) {
      if (meta && meta.content !== '#ffffff') meta.content = '#ffffff';
      root.style.removeProperty('--browser-tint-top');
      root.style.removeProperty('--browser-tint-bottom');
      previousTop = previousBottom = undefined;
      return;
    }
    const viewport = window.visualViewport;
    const top = viewport ? viewport.offsetTop : 0;
    const height = viewport ? viewport.height : window.innerHeight;
    const bounds = sections.map(el => ({el, rect: el.getBoundingClientRect()}));
    const activeStory = stage && stage.parentElement.classList.contains('care-story-enabled');
    const storyRect = activeStory ? stage.getBoundingClientRect() : null;
    const storyColor = activeStory ? getComputedStyle(stage).getPropertyValue('--story-bg').trim() : '';
    const colorAt = y => {
      if (storyRect && storyRect.top <= y && storyRect.bottom > y && storyColor) return storyColor;
      const entry = bounds.find(({rect}) => rect.top <= y && rect.bottom > y);
      const el = entry ? entry.el : (y < bounds[0].rect.top ? sections[0] : sections[sections.length - 1]);
      return getComputedStyle(el).backgroundColor;
    };
    const topColor = colorAt(top + 1);
    const bottomColor = colorAt(top + Math.max(1, height - 2));
    if (topColor !== previousTop) {
      root.style.setProperty('--browser-tint-top', topColor);
      if (meta) meta.content = topColor;
      previousTop = topColor;
    }
    if (bottomColor !== previousBottom) {
      root.style.setProperty('--browser-tint-bottom', bottomColor);
      previousBottom = bottomColor;
    }
  }
  function scheduleTint() {
    if (!pending) { pending = true; requestAnimationFrame(updateTint); }
  }
  window.addEventListener('scroll', scheduleTint, {passive: true});
  window.addEventListener('resize', scheduleTint, {passive: true});
  window.addEventListener('pageshow', scheduleTint);
  window.visualViewport?.addEventListener('resize', scheduleTint, {passive: true});
  window.visualViewport?.addEventListener('scroll', scheduleTint, {passive: true});
  mobile.addEventListener('change', scheduleTint);
  if (stage) new MutationObserver(scheduleTint).observe(stage, {attributes: true, attributeFilter: ['data-slide']});
  updateTint();
})();

/* Masquer le bouton fixe uniquement quand le bouton principal est réellement visible. */
(() => {
  const fixed = document.querySelector('.mobile-fixed-booking');
  const primary = document.querySelector('.hero-btn');
  if (!fixed || !primary || !('IntersectionObserver' in window)) return;
  const mobile = matchMedia('(max-width:760px)');
  let visible = false;
  const sync = () => fixed.classList.toggle('is-redundant', mobile.matches && visible);
  new IntersectionObserver(([entry]) => { visible = entry.intersectionRatio >= .75; sync(); }, {threshold:[0,.75,1]}).observe(primary);
  mobile.addEventListener('change', sync);
})();
/* Agrandissement des photos avec fermeture clavier et clic hors de la photo. */
(() => {
  const modal = document.querySelector('#photo-dialog');
  if (!modal || typeof modal.showModal !== 'function') return;
  const image = modal.querySelector('img');
  const caption = modal.querySelector('.photo-dialog-caption');
  const close = modal.querySelector('.photo-dialog-close');
  let opener;
  for (const link of document.querySelectorAll('.photo-zoom')) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault(); opener=link;
      image.src=link.href; image.alt=link.querySelector('img').alt;
      caption.textContent=link.closest('figure').querySelector('figcaption').textContent;
      modal.showModal(); close.focus();
    });
  }
  close.addEventListener('click',()=>modal.close());
  modal.addEventListener('click',event=>{if(event.target===modal)modal.close();});
  modal.addEventListener('close',()=>{ image.removeAttribute('src'); opener?.focus({preventScroll:true}); });
})();
