/* Portafolio: tema claro/oscuro, aparición al hacer scroll y sección activa en el menú */
(() => {
  const root = document.documentElement;

  /* ---------- Tema ----------
     Por defecto sigue la configuración del sistema (prefers-color-scheme); si el sistema no
     indica preferencia, modo claro. El botón cambia el tema solo durante esta visita (no se guarda),
     y si el usuario cambia la configuración del sistema, la página vuelve a seguirla. */
  const toggle = document.getElementById('theme-toggle');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => root.dataset.theme === 'dark' || (!root.dataset.theme && prefersDark.matches);
  const syncLabel = () => toggle.setAttribute('aria-label', isDark() ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');

  syncLabel();
  prefersDark.addEventListener('change', () => { delete root.dataset.theme; syncLabel(); });
  toggle.addEventListener('click', () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    syncLabel();
  });

  /* ---------- Aparición al hacer scroll ---------- */
  const reveals = document.querySelectorAll('.reveal');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!('IntersectionObserver' in window) || reduceMotion) {
    reveals.forEach((el) => el.classList.add('is-visible'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    reveals.forEach((el) => io.observe(el));
  }

  /* ---------- Menú móvil ----------
     Diálogo modal (ui-ux-pro-max: dialog-focus, modal-escape): al abrir, el foco entra al menú
     y queda atrapado (botón de cerrar + opciones); Escape, el fondo o elegir una opción lo cierran
     y el foco vuelve al botón. El resto de la página queda inerte y sin scroll mientras está abierto. */
  const header = document.querySelector('.header');
  const menuBtn = document.getElementById('menu-toggle');
  const menu = document.getElementById('mobile-menu');
  const backdrop = document.getElementById('menu-backdrop');
  const outside = [document.querySelector('main'), document.querySelector('.footer'), document.querySelector('.brand'), document.getElementById('theme-toggle'), document.querySelector('.skip')];
  const setHeaderH = () => root.style.setProperty('--header-h', `${header.offsetHeight}px`);
  setHeaderH();
  window.addEventListener('resize', setHeaderH);

  let closeTimer = null;
  const isOpen = () => menuBtn.getAttribute('aria-expanded') === 'true';
  const focusables = () => [menuBtn, ...menu.querySelectorAll('a[href], button:not([disabled])')];

  function openMenu() {
    clearTimeout(closeTimer);
    setHeaderH();
    menu.hidden = false; backdrop.hidden = false;
    requestAnimationFrame(() => { menu.classList.add('is-open'); backdrop.classList.add('is-open'); });
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', 'Cerrar menú');
    root.classList.add('menu-open');
    outside.forEach((el) => el && (el.inert = true));
    const current = menu.querySelector('a[aria-current="true"]') || menu.querySelector('a');
    current.focus({ preventScroll: true });
  }

  function closeMenu({ returnFocus = true } = {}) {
    if (!isOpen()) return;
    menu.classList.remove('is-open'); backdrop.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Abrir menú');
    root.classList.remove('menu-open');
    outside.forEach((el) => el && (el.inert = false));
    closeTimer = setTimeout(() => { menu.hidden = true; backdrop.hidden = true; }, reduceMotion ? 0 : 160);
    if (returnFocus) menuBtn.focus({ preventScroll: true });
  }

  menuBtn.addEventListener('click', () => (isOpen() ? closeMenu() : openMenu()));
  backdrop.addEventListener('click', () => closeMenu());
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) closeMenu({ returnFocus: false }); // la página se desbloquea y el ancla hace scroll
  });
  document.addEventListener('keydown', (e) => {
    if (!isOpen()) return;
    if (e.key === 'Escape') { e.preventDefault(); closeMenu(); return; }
    if (e.key !== 'Tab') return;
    const f = focusables();
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  window.matchMedia('(min-width: 768px)').addEventListener('change', (e) => { if (e.matches) closeMenu({ returnFocus: false }); });

  /* ---------- Sección activa ---------- */
  const links = [...document.querySelectorAll('.nav a, .mobile-menu__list a')];
  if ('IntersectionObserver' in window) {
    const so = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => {
          if (a.getAttribute('href') === `#${entry.target.id}`) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach((s) => so.observe(s));
  }

  /* ---------- Videos de proyectos ----------
     Se reproducen solo cuando están visibles; con "reducir movimiento" quedan en pausa
     y el botón permite pausar/reanudar (WCAG 2.2.2). */
  document.querySelectorAll('.card__media').forEach((wrap) => {
    const video = wrap.querySelector('video');
    const btn = wrap.querySelector('.media-toggle');
    let userPaused = reduceMotion;
    const sync = () => {
      const paused = video.paused;
      btn.dataset.paused = String(paused);
      btn.setAttribute('aria-label', paused ? 'Reproducir animación' : 'Pausar animación');
    };
    const tryPlay = () => { const p = video.play(); if (p && p.catch) p.catch(() => {}); };
    video.addEventListener('play', sync);
    video.addEventListener('pause', sync);
    btn.addEventListener('click', () => {
      if (video.paused) { userPaused = false; tryPlay(); } else { userPaused = true; video.pause(); }
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && !userPaused) tryPlay(); else if (!entry.isIntersecting) video.pause();
      }, { threshold: 0.35 }).observe(wrap);
    } else if (!userPaused) { tryPlay(); }
    sync();
  });

  /* ---------- Webs de empresas en ventana emergente ----------
     Ningún navegador permite abrir una pestaña en segundo plano, así que en escritorio la web
     se abre en una ventana más pequeña encima del CV (que sigue visible detrás). En móvil,
     con Ctrl/Cmd/Shift/clic central, o si se bloquea la ventana, se usa la pestaña nueva normal. */
  const desktop = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)');
  document.querySelectorAll('a.company').forEach((link) => {
    link.addEventListener('click', (e) => {
      if (!desktop.matches || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const w = Math.min(1000, screen.availWidth - 80);
      const h = Math.min(700, screen.availHeight - 80);
      const left = Math.round((window.screenX || 0) + (window.outerWidth - w) / 2);
      const top = Math.round((window.screenY || 0) + (window.outerHeight - h) / 2);
      const popup = window.open('', 'empresa', `popup=yes,width=${w},height=${h},left=${left},top=${top}`);
      if (!popup) return; // bloqueada: se abre la pestaña nueva por defecto
      e.preventDefault();
      popup.opener = null; // la web externa no puede controlar el CV
      popup.location.href = link.href;
      popup.focus();
    });
  });

  /* ---------- Botón "volver arriba" ----------
     Aparece cuando la sección inicial ya no está a la vista; sube con scroll suave
     (instantáneo con "reducir movimiento") y deja el foco al inicio para teclado/lector de pantalla. */
  const toTop = document.getElementById('to-top');
  const hero = document.getElementById('inicio');
  if (toTop && hero) {
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        toTop.classList.toggle('is-visible', !entry.isIntersecting);
      }, { rootMargin: '-80px 0px 0px 0px' }).observe(hero);
    } else {
      const onScroll = () => toTop.classList.toggle('is-visible', window.scrollY > 500);
      window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    }
    toTop.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
      document.querySelector('.brand').focus({ preventScroll: true });
    });
  }

  document.getElementById('year').textContent = String(new Date().getFullYear());
})();
