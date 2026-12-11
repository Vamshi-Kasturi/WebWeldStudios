const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');

function closeMenu(returnFocus = false) {
  if (!menuButton || !navigation) return;
  const wasOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
  navigation.classList.remove('is-open');
  if (returnFocus && wasOpen) menuButton.focus();
}

if (menuButton && navigation) {
  menuButton.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    navigation.classList.toggle('is-open', !isOpen);
  });

  navigation.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => closeMenu());
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu(true);
  });

  document.addEventListener('click', event => {
    if (!navigation.contains(event.target) && !menuButton.contains(event.target)) {
      closeMenu();
    }
  });
}

// Project preview view switcher (Dark / Light / Mobile)
const viewButtons = document.querySelectorAll('[data-view]');
const projectBrowser = document.querySelector('#project-browser');
const projectPhone = document.querySelector('#project-phone');
const projectImage = document.querySelector('#project-image');
const previewLabel = document.querySelector('#preview-label');

const VIEW_LABELS = {
  dark: 'NEWSPOT / DESKTOP DARK',
  light: 'NEWSPOT / DESKTOP LIGHT',
  mobile: 'NEWSPOT / MOBILE'
};

let preloaded = false;
function preloadPreviewAssets() {
  if (preloaded) return;
  preloaded = true;
  ['assets/newspot-light.webp', 'assets/newspot-mobile.webp'].forEach(src => {
    const img = new Image();
    img.src = src;
  });
}

viewButtons.forEach(button => {
  button.addEventListener('pointerenter', preloadPreviewAssets, { once: true });
  button.addEventListener('focus', preloadPreviewAssets, { once: true });
  button.addEventListener('click', () => {
    const view = button.dataset.view;
    viewButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    if (previewLabel && VIEW_LABELS[view]) {
      previewLabel.textContent = VIEW_LABELS[view];
    }

    const isMobile = view === 'mobile';
    if (projectBrowser) projectBrowser.hidden = isMobile;
    if (projectPhone) projectPhone.hidden = !isMobile;

    if (!isMobile && projectImage) {
      projectImage.src = view === 'light' ? 'assets/newspot-light.webp' : 'assets/newspot-desktop.webp';
      projectImage.alt = `NewSpot desktop website in ${view} mode`;
    }
  });
});

// Pre-select service when jumping from the Services accordion
const form = document.querySelector('#brief-form');
const formStatus = document.querySelector('#form-status');

document.querySelectorAll('.service-cta[data-service]').forEach(link => {
  link.addEventListener('click', () => {
    if (!form) return;
    const service = link.dataset.service;
    const serviceField = form.elements.service;
    if (serviceField) serviceField.value = service;
    if (formStatus) {
      formStatus.textContent = `Selected "${service}" — add your details below when ready.`;
    }
  });
});

// Brief validation & multi-channel submission (WhatsApp, Email, Copy)
function buildBrief() {
  if (!form) return null;
  const data = new FormData(form);
  const name = String(data.get('name') || '').trim();
  const email = String(data.get('email') || '').trim();
  const business = String(data.get('business') || '').trim();
  const timeline = String(data.get('timeline') || '').trim();
  const service = String(data.get('service') || '').trim();
  const budget = String(data.get('budget') || '').trim();
  const idea = String(data.get('idea') || '').trim();

  const requiredFields = [
    ['name', name],
    ['email', email],
    ['business', business],
    ['timeline', timeline],
    ['service', service],
    ['budget', budget],
    ['idea', idea]
  ];
  const missingEntry = requiredFields.find(([, value]) => !value);

  if (missingEntry) {
    if (formStatus) {
      formStatus.textContent = 'Please complete all fields before sending your brief.';
    }
    form.elements[missingEntry[0]].focus();
    return null;
  }

  if (!form.elements.email.checkValidity()) {
    if (formStatus) {
      formStatus.textContent = 'Please enter a valid email address.';
    }
    form.elements.email.focus();
    return null;
  }

  const lines = [
    'Hi Web Weld Studios!',
    '',
    `Name: ${name}`,
    `Email: ${email}`,
    `Business / Brand: ${business}`,
    `Looking for: ${service}`,
    `Estimated budget: ${budget}`,
    `Timeline: ${timeline}`,
    '',
    'Project idea:',
    idea
  ];

  return {
    name,
    business,
    service,
    message: lines.join('\n')
  };
}

if (form) {
  form.addEventListener('submit', event => {
    event.preventDefault();
    const brief = buildBrief();
    if (!brief) return;
    window.open(
      `https://wa.me/918897634760?text=${encodeURIComponent(brief.message)}`,
      '_blank',
      'noopener,noreferrer'
    );
    if (formStatus) {
      formStatus.textContent = 'Your brief is ready in WhatsApp. Review it there before sending.';
    }
  });

  const emailButton = document.querySelector('#email-submit');
  if (emailButton) {
    emailButton.addEventListener('click', () => {
      const brief = buildBrief();
      if (!brief) return;
      const subject = `Project inquiry: ${brief.service}${brief.business ? ` (${brief.business})` : ''}`;
      window.location.href = `mailto:webweldstudios@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(brief.message)}`;
      if (formStatus) {
        formStatus.textContent = 'Opening your email app with your project brief ready to send.';
      }
    });
  }

  const copyButton = document.querySelector('#copy-brief');
  if (copyButton) {
    copyButton.addEventListener('click', async () => {
      const brief = buildBrief();
      if (!brief) return;
      try {
        await navigator.clipboard.writeText(brief.message);
        if (formStatus) {
          formStatus.textContent = 'Brief copied to your clipboard.';
        }
      } catch {
        if (formStatus) {
          formStatus.textContent = 'Could not access clipboard — please use WhatsApp or Email instead.';
        }
      }
    });
  }
}

// One-click email copy
const copyEmailButton = document.querySelector('#copy-email');
if (copyEmailButton) {
  let resetTimer;
  copyEmailButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('webweldstudios@gmail.com');
      copyEmailButton.textContent = 'Copied!';
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copyEmailButton.textContent = 'Copy email';
      }, 2000);
    } catch {
      copyEmailButton.textContent = 'Copy failed';
    }
  });
}

// Smooth <details> accordion animation
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('.accordion-list details').forEach(details => {
  const summary = details.querySelector('summary');
  const body = details.querySelector('.accordion-body');
  if (!summary || !body || typeof body.animate !== 'function') return;

  let activeAnimation = null;

  summary.addEventListener('click', event => {
    if (prefersReducedMotion.matches) return;
    event.preventDefault();
    if (activeAnimation) {
      activeAnimation.cancel();
      activeAnimation = null;
    }

    if (details.open) {
      const startHeight = body.offsetHeight;
      activeAnimation = body.animate(
        [{ height: `${startHeight}px`, opacity: 1 }, { height: '0px', opacity: 0 }],
        { duration: 220, easing: 'cubic-bezier(0.25, 0.8, 0.25, 1)' }
      );
      activeAnimation.onfinish = () => {
        details.open = false;
        activeAnimation = null;
      };
    } else {
      details.open = true;
      const endHeight = body.scrollHeight;
      activeAnimation = body.animate(
        [{ height: '0px', opacity: 0 }, { height: `${endHeight}px`, opacity: 1 }],
        { duration: 240, easing: 'cubic-bezier(0.25, 0.8, 0.25, 1)' }
      );
      activeAnimation.onfinish = () => {
        activeAnimation = null;
      };
    }
  });
});

// Progressive reveal & active navigation highlighting
const revealElements = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && revealElements.length) {
  document.documentElement.classList.add('js-ready');
  const revealObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );
  revealElements.forEach(el => revealObserver.observe(el));
}

const navLinks = Array.from(document.querySelectorAll('#navigation a[href^="#"]'));
const sections = navLinks
  .map(link => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);

if ('IntersectionObserver' in window && sections.length) {
  const navObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = `#${entry.target.id}`;
          navLinks.forEach(link => {
            const isActive = link.getAttribute('href') === id;
            link.classList.toggle('is-active', isActive);
            if (isActive) {
              link.setAttribute('aria-current', 'location');
            } else {
              link.removeAttribute('aria-current');
            }
          });
        }
      });
    },
    { rootMargin: '-35% 0px -55% 0px' }
  );
  sections.forEach(section => navObserver.observe(section));
}

const yearEl = document.querySelector('#year');
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}
