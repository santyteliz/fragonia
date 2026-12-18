(function () {
  'use strict';

  var config = window.FRAGONIA_CONFIG || { whatsapp: '', mensajes: {} };

  /* ---------- Enlaces de WhatsApp ---------- */
  function waUrl(key) {
    var num = String(config.whatsapp || '').replace(/\D/g, '');
    var base = num ? 'https://wa.me/' + num : 'https://wa.me/';
    var msg = (config.mensajes && config.mensajes[key]) || config.mensajes.pedido || '';
    return msg ? base + '?text=' + encodeURIComponent(msg) : base;
  }

  document.querySelectorAll('[data-wa]').forEach(function (link) {
    link.href = waUrl(link.getAttribute('data-wa'));
  });

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Menú móvil (pantalla completa) ---------- */
  var menuBtn = document.querySelector('.menu-btn');
  var menu = document.getElementById('menu-movil');
  var menuClose = menu ? menu.querySelector('.mnav-close') : null;
  var closeTimer = null;

  function isOpen() {
    return menuBtn && menuBtn.getAttribute('aria-expanded') === 'true';
  }

  function setMenu(open, returnFocus) {
    if (!menuBtn || !menu || open === isOpen()) return;
    clearTimeout(closeTimer);
    menuBtn.setAttribute('aria-expanded', String(open));
    document.documentElement.classList.toggle('menu-open', open);

    if (open) {
      menu.hidden = false;
      void menu.offsetWidth; // fuerza el reflow para que la transición arranque
      menu.classList.add('is-open');
      if (menuClose) menuClose.focus();
    } else {
      menu.classList.remove('is-open');
      closeTimer = setTimeout(function () { menu.hidden = true; }, reduced ? 0 : 700);
      if (returnFocus) menuBtn.focus();
    }
  }

  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () { setMenu(true); });
    if (menuClose) menuClose.addEventListener('click', function () { setMenu(false, true); });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    menu.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        setMenu(false, true);
        return;
      }
      if (e.key !== 'Tab') return;
      // Mantener el foco dentro del menú abierto
      var items = menu.querySelectorAll('a, button');
      var first = items[0];
      var last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
    window.matchMedia('(min-width: 1081px)').addEventListener('change', function (e) {
      if (e.matches) setMenu(false);
    });
  }

  /* ---------- Header compacto al hacer scroll ---------- */
  var header = document.querySelector('.hd');
  var ticking = false;

  function updateHeader() {
    header.classList.toggle('is-scrolled', window.scrollY > 40);
    ticking = false;
  }

  if (header) {
    updateHeader();
    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateHeader);
      }
    }, { passive: true });
  }

  /* ---------- Aparición de elementos al entrar en pantalla ---------- */
  var revealables = document.querySelectorAll('.rv, .rv-img, .rv-letters');

  if (reduced || !('IntersectionObserver' in window)) {
    revealables.forEach(function (el) { el.classList.add('in'); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealables.forEach(function (el) { observer.observe(el); });
  }

  /* ---------- Año del footer ---------- */
  var year = document.getElementById('anio');
  if (year) year.textContent = new Date().getFullYear();
})();
