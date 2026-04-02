document.documentElement.classList.add('js');

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const nav = document.querySelector('.home-nav');
if (nav) {
  const syncNavState = () => nav.classList.toggle('is-scrolled', window.scrollY > 40);
  syncNavState();
  window.addEventListener('scroll', syncNavState, { passive: true });
}

const revealNodes = document.querySelectorAll('.reveal');
if (revealNodes.length) {
  if (prefersReducedMotion) {
    revealNodes.forEach((node) => node.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealNodes.forEach((node) => revealObserver.observe(node));
  }
}

const studioDevice = document.getElementById('studio-device');
const parallaxLayers = studioDevice ? studioDevice.querySelectorAll('[data-depth]') : [];

if (studioDevice && parallaxLayers.length && !prefersReducedMotion) {
  const animateLayers = (clientX, clientY) => {
    const rect = studioDevice.getBoundingClientRect();
    const relativeX = (clientX - rect.left) / rect.width - 0.5;
    const relativeY = (clientY - rect.top) / rect.height - 0.5;

    parallaxLayers.forEach((layer) => {
      const depth = Number(layer.getAttribute('data-depth')) || 0;
      const baseRotate = Number(layer.getAttribute('data-rotate')) || 0;
      const moveX = relativeX * depth;
      const moveY = relativeY * depth;
      const rotate = baseRotate + relativeX * (depth * 0.08);
      layer.style.transform = `translate3d(${moveX}px, ${moveY}px, 0) rotate(${rotate}deg)`;
    });
  };

  studioDevice.addEventListener('pointermove', (e) => animateLayers(e.clientX, e.clientY));
  studioDevice.addEventListener('pointerleave', () => {
    parallaxLayers.forEach((layer) => { layer.style.transform = ''; });
  });
}

(function () {
  const mark = document.getElementById('nav-mark');
  const navLinks = document.querySelectorAll('.minimal-nav__links a');
  if (!mark || !navLinks.length) return;

  const defaultLetter = mark.textContent.trim();

  navLinks.forEach((link) => {
    const letter = link.textContent.trim().charAt(0).toUpperCase();
    link.addEventListener('mouseenter', () => { mark.textContent = letter; });
    link.addEventListener('mouseleave', () => { mark.textContent = defaultLetter; });
  });
})();

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const href = link.getAttribute('href');
    if (!href || href === '#') return;

    const target = document.querySelector(href);
    if (!target) return;

    event.preventDefault();
    event.stopPropagation();

    const offset = 24;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({
      top,
      behavior: prefersReducedMotion ? 'auto' : 'smooth'
    });

    if (target.id) {
      history.replaceState(null, '', '#' + target.id);
    }
  });
});

const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    const btn = contactForm.querySelector('button[type="submit"]');
    const status = document.getElementById('form-status');

    btn.disabled = true;
    btn.textContent = 'SENDING...';
    status.className = 'contact-form-minimal__status';
    status.textContent = '';

    try {
      const res = await fetch(contactForm.action, {
        method: 'POST',
        body: new FormData(contactForm),
        headers: { Accept: 'application/json' }
      });

      if (res.ok) {
        status.textContent = "Sent. I'll be in touch shortly.";
        status.classList.add('contact-form-minimal__status--success');
        contactForm.reset();
      } else {
        status.textContent = 'Something went wrong — email me directly.';
        status.classList.add('contact-form-minimal__status--error');
      }
    } catch {
      status.textContent = 'Something went wrong — email me directly.';
      status.classList.add('contact-form-minimal__status--error');
    }

    btn.disabled = false;
    btn.textContent = 'SEND ↗';
  });
}
