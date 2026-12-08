const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#primary-nav');
const progressBar = document.querySelector('#scroll-progress-bar');
const navLinks = [...document.querySelectorAll('.primary-nav a[href^="#"]')];

function setMenuOpen(open) {
  if (!menuButton || !navigation) return;
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  navigation.classList.toggle('is-open', open);
}

menuButton?.addEventListener('click', () => {
  setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true');
});

navigation?.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenuOpen(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false);
    menuButton.focus();
  }
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 700) setMenuOpen(false);
});

function updateProgress() {
  if (!progressBar) return;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
}

window.addEventListener('scroll', updateProgress, { passive: true });
window.addEventListener('resize', updateProgress);
updateProgress();

if ('IntersectionObserver' in window) {
  const sections = document.querySelectorAll('main section[id]');
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const activeLink = navLinks.find((link) => link.hash === `#${entry.target.id}`);
      navLinks.forEach((link) => link.removeAttribute('aria-current'));
      activeLink?.setAttribute('aria-current', 'location');
    }
  }, { rootMargin: '-35% 0px -55% 0px' });
  sections.forEach((section) => observer.observe(section));
}


const journeySculpture = document.querySelector('.journey-sculpture');
const journeyStage = document.querySelector('.hero-visual');
const routeBot = document.querySelector('.route-robot');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (journeySculpture && journeyStage && !reducedMotion.matches) {
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  let sculptureFrame = 0;

  const updateSculpture = () => {
    sculptureFrame = 0;
    const stageTop = journeyStage.getBoundingClientRect().top;
    const viewport = window.innerHeight || 1;
    const fold = clamp((viewport * 0.52 - stageTop) / (viewport * 0.48), 0, 1);
    journeySculpture.style.setProperty('--fold', fold.toFixed(3));
    journeySculpture.style.setProperty('--ring-opacity', (0.42 + fold * 0.5).toFixed(3));
    journeySculpture.style.setProperty('--arrow-turn', `${(fold * 125).toFixed(1)}deg`);
    journeySculpture.style.setProperty('--arrow-scale', (1 - fold * 0.58).toFixed(3));
    journeySculpture.style.setProperty('--cube-scale', (0.62 + fold * 0.34).toFixed(3));
    journeySculpture.style.setProperty('--cube-turn-x', `${(-18 - fold * 14).toFixed(1)}deg`);
    journeySculpture.style.setProperty('--cube-turn-y', `${(28 + fold * 46).toFixed(1)}deg`);
    journeySculpture.style.setProperty('--orbit-turn', `${(fold * 110).toFixed(1)}deg`);
    journeySculpture.dataset.phase = fold < 0.34 ? 'idea' : fold < 0.72 ? 'build' : 'execute';
    routeBot?.style.setProperty('--bot-lift', `${(-Math.sin(fold * Math.PI) * 7).toFixed(1)}px`);
    routeBot?.style.setProperty('--bot-scroll-turn', `${((fold - 0.5) * 24).toFixed(1)}deg`);
  };

  const scheduleSculptureUpdate = () => {
    if (!sculptureFrame) sculptureFrame = window.requestAnimationFrame(updateSculpture);
  };

  window.addEventListener('scroll', scheduleSculptureUpdate, { passive: true });
  window.addEventListener('resize', scheduleSculptureUpdate);
  journeyStage.addEventListener('pointermove', (event) => {
    if (!routeBot) return;
    const bounds = journeyStage.getBoundingClientRect();
    const x = clamp((event.clientX - bounds.left) / bounds.width, 0, 1);
    const y = clamp((event.clientY - bounds.top) / bounds.height, 0, 1);
    routeBot.style.setProperty('--bot-tilt-x', `${((0.5 - y) * 14).toFixed(1)}deg`);
    routeBot.style.setProperty('--bot-tilt-y', `${((x - 0.5) * 20).toFixed(1)}deg`);
    routeBot.style.setProperty('--bot-eye-x', `${((x - 0.5) * 3).toFixed(1)}px`);
    routeBot.style.setProperty('--bot-eye-y', `${((y - 0.5) * 2).toFixed(1)}px`);
  });
  journeyStage.addEventListener('pointerleave', () => {
    if (!routeBot) return;
    routeBot.style.setProperty('--bot-tilt-x', '-3deg');
    routeBot.style.setProperty('--bot-tilt-y', '0deg');
    routeBot.style.setProperty('--bot-eye-x', '0px');
    routeBot.style.setProperty('--bot-eye-y', '0px');
  });
  journeySculpture.addEventListener('pointermove', (event) => {
    const bounds = journeySculpture.getBoundingClientRect();
    const x = clamp((event.clientX - bounds.left) / bounds.width, 0, 1);
    const y = clamp((event.clientY - bounds.top) / bounds.height, 0, 1);
    journeySculpture.style.setProperty('--tilt-x', `${((0.5 - y) * 20).toFixed(1)}deg`);
    journeySculpture.style.setProperty('--tilt-y', `${((x - 0.5) * 24).toFixed(1)}deg`);
  });
  journeySculpture.addEventListener('pointerleave', () => {
    journeySculpture.style.setProperty('--tilt-x', '0deg');
    journeySculpture.style.setProperty('--tilt-y', '0deg');
  });
  updateSculpture();
}

const pointerCursor = document.querySelector('.cursor-3d');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

if (pointerCursor && finePointer.matches && !reducedMotion.matches) {
  const body = document.body;
  const clampPointer = (value, min, max) => Math.min(max, Math.max(min, value));
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let targetTiltX = 0;
  let targetTiltY = 0;
  let tiltX = 0;
  let tiltY = 0;
  let pointerFrame = 0;
  let relaxTimer = 0;
  let rippleTimer = 0;
  let hasPointerPosition = false;

  body.classList.add('has-3d-cursor');

  const animatePointer = () => {
    pointerFrame = 0;
    currentX += (targetX - currentX) * 0.24;
    currentY += (targetY - currentY) * 0.24;
    tiltX += (targetTiltX - tiltX) * 0.22;
    tiltY += (targetTiltY - tiltY) * 0.22;

    pointerCursor.style.left = `${currentX.toFixed(2)}px`;
    pointerCursor.style.top = `${currentY.toFixed(2)}px`;
    pointerCursor.style.setProperty('--pointer-tilt-x', `${tiltX.toFixed(1)}deg`);
    pointerCursor.style.setProperty('--pointer-tilt-y', `${tiltY.toFixed(1)}deg`);

    const stillMoving = Math.abs(targetX - currentX) > 0.15
      || Math.abs(targetY - currentY) > 0.15
      || Math.abs(targetTiltX - tiltX) > 0.15
      || Math.abs(targetTiltY - tiltY) > 0.15;
    if (stillMoving) pointerFrame = window.requestAnimationFrame(animatePointer);
  };

  const schedulePointer = () => {
    if (!pointerFrame) pointerFrame = window.requestAnimationFrame(animatePointer);
  };

  document.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;

    const deltaX = hasPointerPosition ? event.clientX - targetX : 0;
    const deltaY = hasPointerPosition ? event.clientY - targetY : 0;
    targetX = event.clientX;
    targetY = event.clientY;
    if (!hasPointerPosition) {
      currentX = targetX;
      currentY = targetY;
      hasPointerPosition = true;
    }

    targetTiltX = clampPointer(-deltaY * 0.72, -16, 16);
    targetTiltY = clampPointer(deltaX * 0.72, -18, 18);
    window.clearTimeout(relaxTimer);
    relaxTimer = window.setTimeout(() => {
      targetTiltX = 0;
      targetTiltY = 0;
      schedulePointer();
    }, 110);

    const target = event.target instanceof Element ? event.target : null;
    const isNativeControl = Boolean(target?.closest('input, textarea, select, [contenteditable="true"], [role="textbox"]'));
    const isInteractive = Boolean(target?.closest('a, button, [role="button"], summary'));
    body.classList.toggle('native-cursor', isNativeControl);
    pointerCursor.classList.toggle('is-interactive', isInteractive);
    pointerCursor.classList.toggle('is-visible', !isNativeControl);
    schedulePointer();
  }, { passive: true });

  document.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch' || event.button !== 0 || body.classList.contains('native-cursor')) return;
    pointerCursor.classList.remove('is-clicking');
    void pointerCursor.offsetWidth;
    pointerCursor.classList.add('is-clicking');
    window.clearTimeout(rippleTimer);
    rippleTimer = window.setTimeout(() => pointerCursor.classList.remove('is-clicking'), 500);
  }, { passive: true });

  window.addEventListener('pointerout', (event) => {
    if (!event.relatedTarget) pointerCursor.classList.remove('is-visible', 'is-interactive');
  });
  window.addEventListener('blur', () => pointerCursor.classList.remove('is-visible', 'is-interactive'));

  const disablePointer = () => {
    body.classList.remove('has-3d-cursor', 'native-cursor');
    pointerCursor.classList.remove('is-visible', 'is-interactive', 'is-clicking');
    if (pointerFrame) window.cancelAnimationFrame(pointerFrame);
    pointerFrame = 0;
  };
  finePointer.addEventListener?.('change', (event) => {
    if (!event.matches) disablePointer();
  });
  reducedMotion.addEventListener?.('change', (event) => {
    if (event.matches) disablePointer();
  });
}

journeySculpture?.addEventListener('click', () => {
  const spinning = journeySculpture.classList.toggle('is-spinning');
  journeySculpture.setAttribute('aria-pressed', String(spinning));
});
