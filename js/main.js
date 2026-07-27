/* ═══════════════════════════════════════════════════════════════════════
   ALEJANDRO & VALENTINA · main.js
   Animaciones cinematográficas (GSAP) + scroll fluido (Lenis)
   Arquitectura modular · cada módulo es independiente y tolerante a fallos
═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ── Configuración ─────────────────────────────────────────────────── */
  const CONFIG = {
    weddingDate: new Date('2026-10-18T17:00:00'),
    whatsapp: '521234567890',          // ← reemplaza por el número real (con código de país)
    names: 'Alejandro & Valentina',
  };

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from((c || document).querySelectorAll(s));
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined';

  if (hasGSAP && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  /* Red de seguridad: si algo falla o no hay GSAP, mostrar todo el contenido */
  function revealAllFallback() {
    document.documentElement.classList.remove('js');
    const pre = $('#preloader'); if (pre) pre.style.display = 'none';
  }

  /* ════════════════════════════════════════════════════════════════════
     1 · LENIS · scroll suave + sincronía con ScrollTrigger
  ════════════════════════════════════════════════════════════════════ */
  let lenis = null;
  function initLenis() {
    if (prefersReduced || typeof Lenis === 'undefined') return;
    lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.6,
    });
    if (hasGSAP) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    lenis.stop(); // se reanuda al terminar el preloader
  }

  function smoothScrollTo(target) {
    const el = typeof target === 'string' ? $(target) : target;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.6 });
    else el.scrollIntoView({ behavior: 'smooth' });
  }

  /* ════════════════════════════════════════════════════════════════════
     2 · PRELOADER
  ════════════════════════════════════════════════════════════════════ */
  function initPreloader(onDone) {
    const pre = $('#preloader');
    if (!pre || !hasGSAP) { if (pre) pre.style.display = 'none'; onDone(); return; }

    const numEl = $('#preNum');
    const line  = $('#preLine');
    const state = { n: 0 };

    const tl = gsap.timeline({ onComplete: () => {
      gsap.to(pre, {
        opacity: 0, duration: 1, ease: 'power2.inOut',
        onComplete: () => { pre.style.display = 'none'; onDone(); },
      });
    }});

    tl.fromTo('.preloader__mono', { opacity: 0, y: 20, filter: 'blur(10px)' },
                                  { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.1, ease: 'power2.out' })
      .to(line, { width: 180, duration: 1.1, ease: 'power2.inOut' }, '-=0.5')
      .to(state, { n: 100, duration: 1.4, ease: 'power1.inOut',
        onUpdate: () => { if (numEl) numEl.textContent = Math.round(state.n); } }, '-=1.0')
      .to('.preloader__inner', { opacity: 0, y: -14, duration: 0.6, ease: 'power2.in' }, '+=0.15');
  }

  /* ════════════════════════════════════════════════════════════════════
     3 · HERO · entrada cinematográfica + parallax
  ════════════════════════════════════════════════════════════════════ */
  function initHero() {
    if (!hasGSAP) return;
    const media = $('#heroMedia');

    // Estado inicial
    gsap.set(media, { scale: 1.28, filter: 'blur(14px)' });
    gsap.set('.hero__overlay', { opacity: 0 });
    gsap.set('[data-hero-name]', { opacity: 0, y: 60, filter: 'blur(12px)' });
    gsap.set('[data-hero]', { opacity: 0, y: 30 });
    gsap.set('.hero__corner', { opacity: 0, scale: 0.7, transformOrigin: 'center' });

    const tl = gsap.timeline({ delay: 0.1 });
    tl.to(media, { scale: 1, filter: 'blur(0px)', duration: 2.4, ease: 'power2.out' })
      .to('.hero__overlay', { opacity: 1, duration: 2.0, ease: 'power1.out' }, 0)
      .to('[data-hero="1"]', { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out' }, 0.5)
      .to('[data-hero-name]', { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.6, stagger: 0.22, ease: 'power3.out' }, 0.75)
      .to('[data-hero="2"]', { opacity: 1, y: 0, duration: 1.0 }, 1.15)
      .to('[data-hero="3"]', { opacity: 1, y: 0, duration: 1.0, ease: 'power3.out' }, 1.5)
      .to('[data-hero="4"]', { opacity: 1, y: 0, duration: 1.0, ease: 'power3.out' }, 1.75)
      .to('.hero__corner', { opacity: 0.9, scale: 1, duration: 1.6, stagger: 0.12, ease: 'power2.out' }, 1.0)
      .to('[data-hero="5"]', { opacity: 1, y: 0, duration: 1.0 }, 2.0);

    // Parallax del fondo al hacer scroll
    if (media && !prefersReduced) {
      gsap.to(media, {
        yPercent: 18, scale: 1.12, ease: 'none',
        scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true },
      });
    }
  }

  /* ════════════════════════════════════════════════════════════════════
     4 · REVEALS al hacer scroll (fade · up · máscara)
  ════════════════════════════════════════════════════════════════════ */
  function initReveals() {
    if (!hasGSAP) { revealAllFallback(); return; }

    $$('[data-reveal]').forEach((el) => {
      const type = el.getAttribute('data-reveal');
      const from = { opacity: 0, filter: 'blur(8px)' };
      if (type === 'up') from.y = 46;
      if (type === 'fade') from.scale = 1.04;

      gsap.set(el, from);
      gsap.to(el, {
        opacity: 1, y: 0, scale: 1, filter: 'blur(0px)',
        duration: 1.25, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 86%', once: true },
      });
    });

    // Parallax sutil de la foto de "Nuestra historia"
    const depth = $('[data-depth]');
    if (depth && !prefersReduced) {
      gsap.fromTo(depth, { yPercent: -8, scale: 1.12 }, {
        yPercent: 8, scale: 1.12, ease: 'none',
        scrollTrigger: { trigger: depth, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    }
  }

  /* ════════════════════════════════════════════════════════════════════
     5 · BOTÁNICA · movimiento lento casi imperceptible
  ════════════════════════════════════════════════════════════════════ */
  function initFloralSway() {
    if (!hasGSAP || prefersReduced) return;
    // Flotación muy lenta y sutil (sin rotación marcada) para las flores de esquina
    $$('.corner, .hero__corner').forEach((el, i) => {
      gsap.to(el, {
        y: (i % 2 ? 1 : -1) * 7,
        rotation: (i % 2 ? 1 : -1) * 0.9,
        duration: 11 + (i % 5),
        ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * 0.3,
        transformOrigin: 'center',
      });
    });
  }

  /* ════════════════════════════════════════════════════════════════════
     6 · UI DE SCROLL · barra de progreso + marca + fondos oscuros
  ════════════════════════════════════════════════════════════════════ */
  function initScrollUI() {
    const bar = $('#scrollProgress');
    const topbar = $('#topbar');
    const brand = $('#brandMono');
    const music = $('#musicToggle');

    function onScroll() {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const p = h > 0 ? (window.scrollY / h) * 100 : 0;
      if (bar) bar.style.width = p + '%';
      if (topbar) topbar.classList.toggle('show', window.scrollY > window.innerHeight * 0.7);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Marca clara sobre secciones vino
    if (hasGSAP) {
      $$('.bg-wine').forEach((sec) => {
        ScrollTrigger.create({
          trigger: sec, start: 'top 60px', end: 'bottom 60px',
          onToggle: (self) => { if (brand) brand.classList.toggle('on-dark', self.isActive); },
        });
      });
    }
  }

  /* ════════════════════════════════════════════════════════════════════
     7 · CUENTA REGRESIVA
  ════════════════════════════════════════════════════════════════════ */
  function initCountdown() {
    const els = {
      d: $('[data-u="d"]'), h: $('[data-u="h"]'),
      m: $('[data-u="m"]'), s: $('[data-u="s"]'),
    };
    if (!els.d) return;
    const prev = {};
    const pad = (n) => String(n).padStart(2, '0');

    function tick() {
      const diff = CONFIG.weddingDate - new Date();
      let v;
      if (diff <= 0) v = { d: 0, h: 0, m: 0, s: 0 };
      else {
        const s = Math.floor(diff / 1000);
        v = { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600),
              m: Math.floor((s % 3600) / 60), s: s % 60 };
      }
      for (const k in els) {
        const txt = k === 'd' ? String(v[k]) : pad(v[k]);
        if (txt !== prev[k]) {
          prev[k] = txt;
          const el = els[k];
          if (hasGSAP && !prefersReduced) {
            gsap.fromTo(el, { y: -8, opacity: 0.35 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' });
          }
          el.textContent = txt;
        }
      }
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ════════════════════════════════════════════════════════════════════
     8 · GALERÍA · carrusel coverflow con profundidad
  ════════════════════════════════════════════════════════════════════ */
  function initCarousel() {
    const track = $('#carTrack');
    if (!track) return;
    const slides = $$('.slide', track);
    const n = slides.length;
    const dotsWrap = $('#carDots');
    let active = 0, autoTimer = null;

    // puntos
    slides.forEach((_, i) => {
      const b = document.createElement('button');
      b.setAttribute('aria-label', 'Ir a la foto ' + (i + 1));
      b.addEventListener('click', () => { go(i); rearm(); });
      dotsWrap.appendChild(b);
    });
    const dots = $$('button', dotsWrap);

    const spacing = () => Math.min(window.innerWidth * 0.56, 300);

    function layout() {
      const sp = spacing();
      slides.forEach((slide, i) => {
        let off = i - active;
        if (off > n / 2) off -= n;
        if (off < -n / 2) off += n;
        const a = Math.abs(off);
        const props = {
          xPercent: -50, yPercent: -50,
          x: off * sp,
          z: -a * 220,
          rotationY: off * -26,
          scale: 1 - a * 0.14,
          opacity: a > 2 ? 0 : 1 - a * 0.32,
          filter: 'blur(' + a * 1.5 + 'px)',
          zIndex: 100 - a,
        };
        if (hasGSAP && !prefersReduced) gsap.to(slide, { ...props, duration: 0.9, ease: 'power3.out' });
        else {
          slide.style.transform = `translate(-50%,-50%) translateX(${props.x}px) translateZ(${props.z}px) rotateY(${props.rotationY}deg) scale(${props.scale})`;
          slide.style.opacity = props.opacity; slide.style.zIndex = props.zIndex;
        }
        slide.classList.toggle('is-active', off === 0);
      });
      dots.forEach((d, i) => d.classList.toggle('on', i === active));
    }

    function go(i) { active = (i % n + n) % n; layout(); }
    function next() { go(active + 1); }
    function prev() { go(active - 1); }

    $('#carNext').addEventListener('click', () => { next(); rearm(); });
    $('#carPrev').addEventListener('click', () => { prev(); rearm(); });
    slides.forEach((slide, i) => slide.addEventListener('click', () => {
      if (i !== active) { go(i); rearm(); }
    }));

    // arrastre / swipe
    let startX = 0, dragging = false;
    const down = (e) => { dragging = true; startX = (e.touches ? e.touches[0].clientX : e.clientX); stopAuto(); };
    const up = (e) => {
      if (!dragging) return; dragging = false;
      const endX = (e.changedTouches ? e.changedTouches[0].clientX : e.clientX);
      const dx = endX - startX;
      if (Math.abs(dx) > 45) (dx < 0 ? next() : prev());
      rearm();
    };
    track.addEventListener('mousedown', down); window.addEventListener('mouseup', up);
    track.addEventListener('touchstart', down, { passive: true }); window.addEventListener('touchend', up);

    // autoplay
    function startAuto() { autoTimer = setInterval(next, 5000); }
    function stopAuto() { clearInterval(autoTimer); }
    function rearm() { stopAuto(); startAuto(); }
    const carousel = $('#carousel');
    carousel.addEventListener('mouseenter', stopAuto);
    carousel.addEventListener('mouseleave', startAuto);

    window.addEventListener('resize', layout);
    layout(); startAuto();
  }

  /* ════════════════════════════════════════════════════════════════════
     9 · MÚSICA · botón flotante
  ════════════════════════════════════════════════════════════════════ */
  function initMusic() {
    const btn = $('#musicToggle');
    const audio = $('#bgMusic');
    if (!btn || !audio) return;
    let playing = false;

    btn.addEventListener('click', () => {
      if (playing) {
        audio.pause();
        btn.classList.remove('playing');
        playing = false;
      } else {
        const p = audio.play();
        btn.classList.add('playing'); // feedback visual aunque no haya archivo aún
        playing = true;
        if (p && p.catch) p.catch(() => {
          // Sin archivo de audio: mantenemos la animación, sin sonido.
          console.info('Añade tu canción en music/cancion.mp3 para reproducir sonido.');
        });
      }
    });
  }

  /* ════════════════════════════════════════════════════════════════════
     10 · PARTÍCULAS · polvo dorado del mensaje final
  ════════════════════════════════════════════════════════════════════ */
  function initParticles() {
    const canvas = $('#particles');
    if (!canvas || prefersReduced) return;
    const ctx = canvas.getContext('2d');
    let W, H, parts = [], raf = null, visible = false;
    const COUNT = 46;

    function resize() {
      const r = canvas.getBoundingClientRect();
      W = canvas.width = r.width; H = canvas.height = r.height;
    }
    function make() {
      parts = Array.from({ length: COUNT }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        r: Math.random() * 1.8 + 0.4,
        vy: -(Math.random() * 0.3 + 0.05),
        vx: (Math.random() - 0.5) * 0.2,
        a: Math.random() * 0.6 + 0.2,
        tw: Math.random() * Math.PI * 2,
      }));
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      parts.forEach((p) => {
        p.y += p.vy; p.x += p.vx; p.tw += 0.03;
        if (p.y < -5) { p.y = H + 5; p.x = Math.random() * W; }
        const tw = (Math.sin(p.tw) + 1) / 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(231,205,140,' + (p.a * tw).toFixed(3) + ')';
        ctx.shadowColor = 'rgba(231,205,140,.8)'; ctx.shadowBlur = 6;
        ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    }
    function start() { if (!raf) { resize(); if (!parts.length) make(); draw(); } }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = null; } }

    window.addEventListener('resize', () => { resize(); make(); });
    // Animar solo cuando el footer es visible (rendimiento)
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { visible = e.isIntersecting; visible ? start() : stop(); });
    }, { threshold: 0.05 });
    io.observe(canvas);
  }

  /* ════════════════════════════════════════════════════════════════════
     11 · RSVP · confirmación por WhatsApp
  ════════════════════════════════════════════════════════════════════ */
  function initRSVP() {
    const form = $('#rsvpForm');
    if (!form) return;
    const guestsField = $('#guestsField');
    const attNo = $('#attNo'), attYes = $('#attYes');

    function toggleGuests() {
      if (guestsField) guestsField.style.display = (attNo && attNo.checked) ? 'none' : '';
    }
    [attYes, attNo].forEach((r) => r && r.addEventListener('change', toggleGuests));
    toggleGuests();

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#rsvpName').value.trim();
      const attend = (form.querySelector('input[name="attend"]:checked') || {}).value || 'Sí asistiré';
      const guests = $('#rsvpGuests').value || '0';

      if (!name) {
        const inp = $('#rsvpName');
        inp.focus();
        if (hasGSAP) gsap.fromTo(inp, { x: -8 }, { x: 0, duration: 0.4, ease: 'elastic.out(1,0.4)' });
        return;
      }

      let msg = `Hola Alejandro y Valentina 💍%0A%0A*Confirmación de asistencia*%0A`;
      msg += `Nombre: ${name}%0A`;
      msg += `Asistencia: ${attend}%0A`;
      if (attend === 'Sí asistiré') msg += `Acompañantes: ${guests}%0A`;
      msg += `%0A¡Con mucho cariño! 🥂`;

      const url = `https://wa.me/${CONFIG.whatsapp}?text=${msg}`;
      window.open(url, '_blank', 'noopener');
    });
  }

  /* ════════════════════════════════════════════════════════════════════
     12 · Enlaces con scroll suave
  ════════════════════════════════════════════════════════════════════ */
  function initSmoothLinks() {
    $$('[data-scroll]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const href = a.getAttribute('href');
        if (href && href.startsWith('#')) { e.preventDefault(); smoothScrollTo(href); }
      });
    });
  }

  /* ════════════════════════════════════════════════════════════════════
     ARRANQUE
  ════════════════════════════════════════════════════════════════════ */
  function boot() {
    try {
      initLenis();
      initHero();
      initReveals();
      initFloralSway();
      initScrollUI();
      initCountdown();
      initCarousel();
      initMusic();
      initParticles();
      initRSVP();
      initSmoothLinks();

      initPreloader(function onReady() {
        if (lenis) lenis.start();
        if (hasGSAP && window.ScrollTrigger) ScrollTrigger.refresh();
      });

      // Salvavidas: si el preloader no cerró en 6 s, forzar visibilidad
      setTimeout(() => {
        const pre = $('#preloader');
        if (pre && getComputedStyle(pre).display !== 'none') {
          pre.style.display = 'none';
          if (lenis) lenis.start();
        }
      }, 6000);
    } catch (err) {
      console.error('Fallo al iniciar la invitación:', err);
      revealAllFallback();
      if (lenis) lenis.start();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
