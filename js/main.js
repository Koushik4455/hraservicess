/* ==========================================================
   UPNEST – main.js
   Preloader, sticky nav, scroll progress, counters, filters,
   favourites, gallery, form validation, cursor, tilt, AOS init
   ========================================================== */
(function () {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* Preloader */
  window.addEventListener('load', () => {
    const p = $('#preloader');
    if (p) setTimeout(() => p.classList.add('hide'), 350);
  });

  /* AOS animations */
  if (window.AOS) AOS.init({ duration: 900, once: true, easing: 'ease-out-cubic', offset: 70 });

  /* Sticky nav + progress bar + back-to-top */
  const nav = $('.main-nav'), bar = $('#progress'), top = $('#toTop');
  const onScroll = () => {
    const y = window.scrollY;
    if (nav) nav.classList.toggle('sticky', y > 140);
    if (bar) {
      const h = document.documentElement.scrollHeight - innerHeight;
      bar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    }
    if (top) top.classList.toggle('show', y > 500);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (top) top.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  /* Close mobile menu after clicking a link */
  $$('.navbar-nav .nav-link:not(.dropdown-toggle), .dropdown-item').forEach(a =>
    a.addEventListener('click', () => {
      const c = $('#navMenu');
      if (c && c.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(c).hide();
    }));

  /* Animated counters */
  const counters = $$('[data-count]');
  if (counters.length) {
    const io = new IntersectionObserver((entries, o) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target, end = +el.dataset.count, dur = 2000, t0 = performance.now();
        const tick = t => {
          const p = Math.min((t - t0) / dur, 1);
          el.textContent = Math.floor((1 - Math.pow(1 - p, 3)) * end).toLocaleString();
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        o.unobserve(el);
      });
    }, { threshold: .5 });
    counters.forEach(c => io.observe(c));
  }

  /* Property filter */
  $$('.filter-btns button').forEach(btn => btn.addEventListener('click', () => {
    $$('.filter-btns button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.filter;
    $$('.prop-item').forEach(it => {
      const show = f === 'all' || it.dataset.cat === f;
      it.classList.toggle('hide', !show);
      if (show) { it.style.animation = 'none'; it.offsetHeight; it.style.animation = 'fadeUp .6s var(--ease)'; }
    });
  }));

  /* Favourite hearts (saved in localStorage) */
  let favs = [];
  try { favs = JSON.parse(localStorage.getItem('upnest-favs') || '[]'); } catch (e) {}
  $$('.fav').forEach(b => {
    const id = b.dataset.id;
    if (favs.includes(id)) b.classList.add('on');
    b.addEventListener('click', e => {
      e.preventDefault();
      b.classList.toggle('on');
      favs = b.classList.contains('on') ? [...new Set([...favs, id])] : favs.filter(x => x !== id);
      try { localStorage.setItem('upnest-favs', JSON.stringify(favs)); } catch (e) {}
    });
  });

  /* Gallery thumbnails on detail pages */
  $$('.thumb-row img').forEach(t => t.addEventListener('click', () => {
    const big = $('#bigImg');
    if (!big) return;
    big.style.opacity = 0;
    setTimeout(() => { big.src = t.dataset.big || t.src; big.style.opacity = 1; }, 200);
    $$('.thumb-row img').forEach(i => i.classList.remove('on'));
    t.classList.add('on');
  }));

  /* Mortgage calculator (property details page) */
  const calc = $('#mortgageForm');
  if (calc) {
    const run = () => {
      const P = +$('#mcPrice').value, r = +$('#mcRate').value / 1200, n = +$('#mcYears').value * 12;
      const emi = r === 0 ? P / n : P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
      $('#mcResult').textContent = '₹' + Math.round(emi).toLocaleString('en-IN');
    };
    calc.addEventListener('input', run); run();
  }

  /* Bootstrap form validation + fake submit */
  $$('.needs-validation').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    if (!f.checkValidity()) { e.stopPropagation(); f.classList.add('was-validated'); return; }
    const ok = $('.form-ok', f.parentElement);
    f.reset(); f.classList.remove('was-validated');
    if (ok) { ok.classList.remove('d-none'); setTimeout(() => ok.classList.add('d-none'), 5000); }
  }));
  $$('.news-form').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const i = $('input', f); i.value = ''; i.placeholder = 'Thanks for subscribing!';
  }));

  /* Pricing monthly / yearly toggle */
  const tg = $('#billingToggle');
  if (tg) tg.addEventListener('change', () => {
    $$('[data-month]').forEach(el => el.textContent = tg.checked ? el.dataset.year : el.dataset.month);
    $$('.per').forEach(el => el.textContent = tg.checked ? '/year' : '/month');
  });

  /* 3D tilt on cards (desktop) */
  if (matchMedia('(hover:hover)').matches) {
    $$('.tilt').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        card.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-8px)`;
      });
      card.addEventListener('mouseleave', () => card.style.transform = '');
    });
  }

  /* Custom cursor */
  const dot = $('.cursor-dot'), ring = $('.cursor-ring');
  if (dot && ring && matchMedia('(hover:hover)').matches) {
    let mx = 0, my = 0, rx = 0, ry = 0;
    addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx - 4}px,${my - 4}px)`; });
    (function loop() { rx += (mx - rx) * .15; ry += (my - ry) * .15; ring.style.transform = `translate(${rx - 19}px,${ry - 19}px)`; requestAnimationFrame(loop); })();
    $$('a,button,.prop-card,.service-card,.team-card').forEach(el => {
      el.addEventListener('mouseenter', () => ring.classList.add('grow'));
      el.addEventListener('mouseleave', () => ring.classList.remove('grow'));
    });
  }

  /* Parallax for hero blobs */
  const blobs = $$('.hero .blob');
  if (blobs.length) addEventListener('mousemove', e => {
    const x = (e.clientX / innerWidth - .5) * 40, y = (e.clientY / innerHeight - .5) * 40;
    blobs.forEach((b, i) => b.style.translate = `${x * (i + 1)}px ${y * (i + 1)}px`);
  });

  /* Footer year */
  $$('.year').forEach(y => y.textContent = new Date().getFullYear());
})();
