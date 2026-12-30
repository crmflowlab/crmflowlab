/* CRM Flow Lab site behavior. No dependencies. Every page works without it. */
// @ts-check
(function () {
  'use strict';

  const doc = document;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** Send an analytics event. Never pass personal details here.
   * @param {string} name @param {Record<string, string>} [params] */
  function track(name, params) {
    const gtag = /** @type {any} */ (window).gtag;
    if (typeof gtag === 'function') gtag('event', name, Object.assign({ page_path: location.pathname }, params));
  }

  // Mobile menu
  const menuBtn = doc.querySelector('.menu-btn');
  const nav = doc.getElementById('site-nav');
  if (menuBtn && nav) {
    /** @param {boolean} open */
    const setMenu = (open) => {
      menuBtn.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
      const label = menuBtn.querySelector('.menu-label');
      if (label) label.textContent = open ? 'Close' : 'Menu';
    };
    const isOpen = () => menuBtn.getAttribute('aria-expanded') === 'true';
    menuBtn.addEventListener('click', () => setMenu(!isOpen()));
    nav.addEventListener('click', (e) => { if (/** @type {Element} */ (e.target).closest('a')) setMenu(false); });
    doc.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen()) { setMenu(false); /** @type {HTMLElement} */ (menuBtn).focus(); }
    });
    doc.addEventListener('focusin', (e) => {
      const t = /** @type {Node} */ (e.target);
      if (isOpen() && !nav.contains(t) && !menuBtn.contains(t)) setMenu(false);
    });
  }

  // Click tracking for calls to action, email and phone links
  doc.addEventListener('click', (e) => {
    const a = /** @type {Element} */ (e.target).closest('a[href]');
    if (!a) return;
    // Glide only for links within the page. Arriving from another page lands on the spot at once.
    const link = /** @type {HTMLAnchorElement} */ (a);
    if (link.hash && link.pathname === location.pathname) doc.documentElement.classList.add('smooth');
    const event = a.getAttribute('data-track');
    const href = a.getAttribute('href') || '';
    if (event) track(event, { location: a.getAttribute('data-where') || 'inline' });
    else if (/^(mailto|tel):/.test(href)) track('contact_link_click', { link_type: href.split(':')[0] });
  });

  // Home page: the example customer's journey plays by itself in CSS. Restart it when a phone user scrolls to it, or on request.
  const flow = doc.getElementById('hero-flow');
  const replay = doc.getElementById('replay');
  if (flow && replay && !calm) {
    const play = () => {
      flow.getAnimations({ subtree: true }).forEach((m) => { m.currentTime = 0; m.play(); });
    };
    replay.hidden = false;
    replay.addEventListener('click', play);
    if (flow.getBoundingClientRect().top > window.innerHeight * 0.8) {
      const seen = new IntersectionObserver((entries) => {
        if (entries.some((x) => x.isIntersecting)) { seen.disconnect(); play(); }
      }, { threshold: 0.2 });
      seen.observe(flow);
    }
  }

  // Videos start by themselves once they are on screen. Every browser blocks autoplay with sound, so they start
  // muted with a clear button for sound. They pause when scrolled away and never fight a visitor who pressed pause.
  // Visitors who asked their device for less motion or less data get the cover and a play button instead.
  const connection = /** @type {any} */ (navigator).connection;
  const auto = !calm && !(connection && connection.saveData);
  const videos = Array.from(doc.querySelectorAll('video')).filter((v) => !v.loop);

  // The home page film loops, and its captions are part of the picture. Its controls sit below the picture, never on it.
  // It plays only while it is on screen, with or without sound, so a voice never keeps talking further down the page.
  const film = /** @type {HTMLVideoElement | null} */ (doc.querySelector('video[loop]'));
  const bar = doc.querySelector('.video-bar');
  if (film && bar) {
    const [playBtn, soundBtn, fullBtn] = ['.vb-play', '.vb-sound', '.vb-full'].map((c) => /** @type {HTMLButtonElement} */ (bar.querySelector(c)));
    const seek = /** @type {HTMLInputElement} */ (bar.querySelector('.vb-seek'));
    const name = film.dataset.video || 'video';
    let wanted = auto; // false once the visitor presses pause
    let heard = false;
    film.controls = false;
    film.muted = true;
    const show = () => {
      playBtn.textContent = film.paused ? 'Play' : 'Pause';
      soundBtn.textContent = film.muted ? 'Turn on sound' : 'Mute';
    };
    const play = () => film.play().catch(() => { wanted = false; show(); }); // for example low power mode on an iPhone
    const toggle = () => { wanted = film.paused; if (wanted) { play(); track('video_play', { video: name }); } else film.pause(); };
    ['play', 'pause', 'volumechange'].forEach((e) => film.addEventListener(e, show));
    film.addEventListener('loadedmetadata', () => { seek.max = String(film.duration); });
    film.addEventListener('timeupdate', () => { seek.value = String(film.currentTime); });
    seek.addEventListener('input', () => { film.currentTime = Number(seek.value); });
    playBtn.addEventListener('click', toggle);
    film.addEventListener('click', () => { if (!film.controls) toggle(); });
    soundBtn.addEventListener('click', () => {
      film.muted = !film.muted;
      if (film.muted) return;
      if (!heard) { heard = true; film.currentTime = 0; track('video_play', { video: name }); } // the voice starts at the beginning
      wanted = true;
      play();
    });
    fullBtn.addEventListener('click', () => {
      const f = /** @type {any} */ (film);
      if (f.requestFullscreen) f.requestFullscreen(); else if (f.webkitEnterFullscreen) f.webkitEnterFullscreen();
    });
    doc.addEventListener('fullscreenchange', () => { film.controls = doc.fullscreenElement === film; });
    const watchFilm = () => new IntersectionObserver((entries) => {
      const on = entries[entries.length - 1].isIntersecting;
      if (on && wanted && film.paused) {
        play();
        if (!film.dataset.counted) { film.dataset.counted = '1'; track('video_autoplay', { video: name }); }
      } else if (!on && !film.paused && !doc.fullscreenElement) film.pause();
    }, { threshold: 0.25 }).observe(film);
    show();
    if (doc.readyState === 'complete') watchFilm(); else window.addEventListener('load', watchFilm, { once: true });
  }
  videos.forEach((v) => {
    const name = v.dataset.video || 'video';
    let mode = 'click'; // how it was started: 'auto' until someone takes over
    let ours = false; // true while we are the ones pausing or playing
    v.addEventListener('play', () => {
      videos.forEach((other) => { if (other !== v) other.pause(); });
      if (!ours) { mode = 'click'; track('video_play', { video: name }); }
      ours = false;
    });
    v.addEventListener('ended', () => track('video_complete', { video: name, started: mode }), { once: true });

    // A clear play button on the cover: when nothing starts by itself, and again when the video has finished
    const big = doc.createElement('button');
    big.type = 'button';
    big.className = 'play-btn';
    big.hidden = auto;
    big.innerHTML = '<svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true" focusable="false"><path d="M7 4.500v15L20 12z" fill="currentColor"/></svg><span class="sr-only">Play video</span>';
    v.after(big);
    big.addEventListener('click', () => { v.muted = false; v.play(); v.focus(); });
    v.addEventListener('playing', () => { big.hidden = true; });
    let finished = false;
    v.addEventListener('ended', () => {
      finished = true; // it has played once, so it doesn't start by itself again
      v.muted = false;
      v.load(); // back to the cover and 0:00
      big.hidden = false;
    });
    if (!auto) return;

    const button = doc.createElement('button');
    button.type = 'button';
    button.className = 'sound-btn';
    button.hidden = true;
    button.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M3 9v6h4l5 4.5v-15L7 9z" fill="currentColor"/><path d="M16 9.5l5 5m0-5l-5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"/></svg>Turn on sound';
    v.after(button);

    let tookOver = false;
    const takeOver = () => { tookOver = true; button.hidden = true; };
    button.addEventListener('click', () => {
      const running = !v.paused;
      takeOver();
      v.muted = false;
      v.currentTime = 0;
      v.play();
      v.focus();
      if (running) track('video_play', { video: name }); // otherwise the play event counts it
      mode = 'click';
    });
    // The player's own controls count as taking over too
    v.addEventListener('volumechange', () => { if (!v.muted) takeOver(); });
    v.addEventListener('pause', () => { if (!ours && !v.ended && !tookOver && !doc.hidden) takeOver(); ours = false; });
    v.addEventListener('ended', () => { button.hidden = true; });

    const start = () => {
      const watch = new IntersectionObserver((entries) => {
        const on = entries[entries.length - 1].isIntersecting;
        if (tookOver || finished) return;
        if (on && v.paused) {
          v.muted = true;
          ours = true;
          mode = 'auto';
          v.play().then(() => {
            button.hidden = tookOver;
            if (!v.dataset.counted) { v.dataset.counted = '1'; track('video_autoplay', { video: name }); }
          }, () => { ours = false; v.muted = false; mode = 'click'; tookOver = true; big.hidden = false; }); // for example low power mode on an iPhone
        } else if (!on && !v.paused) {
          ours = true;
          v.pause();
        }
      }, { threshold: 0.25 });
      watch.observe(v);
    };
    // Let the page itself finish first
    if (doc.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });
  });

  // Booking calendar (Cal.com). Nothing is requested until someone uses the page and is heading towards it. It starts
  // well before it is on screen, so it is usually ready on arrival.
  const booking = /** @type {HTMLElement | null} */ (doc.querySelector('.booking[data-cal]'));
  if (booking) {
    let loading = false;
    const load = () => {
      if (loading) return;
      loading = true;
      const w = /** @type {any} */ (window);
      // Cal.com's own queue: calls made before its script arrives are replayed when it does.
      const cal = w.Cal = w.Cal || function (/** @type {any[]} */ ...args) {
        if (args[0] === 'init') {
          const api = Object.assign((/** @type {any[]} */ ...a) => { api.q.push(a); }, { q: /** @type {any[][]} */ ([]) });
          cal.ns[args[1]] = cal.ns[args[1]] || api;
          cal.ns[args[1]].q.push(args);
          cal.q.push(['initNamespace', args[1]]);
        } else cal.q.push(args);
      };
      cal.ns = cal.ns || {};
      cal.q = cal.q || [];
      cal.loaded = true;
      const script = doc.createElement('script');
      script.src = 'https://app.cal.com/embed/embed.js';
      script.async = true;
      const wait = booking.querySelector('.booking-wait');
      const failed = () => { if (wait) { wait.className = 'booking-failed'; wait.textContent = 'The calendar couldn’t load here. Use the link below to see open times, or send the form and we’ll reply with a time.'; } };
      script.onerror = failed;
      doc.head.append(script);
      cal('init', 'book', { origin: 'https://app.cal.com' });
      cal.ns.book('inline', { elementOrSelector: booking, calLink: booking.dataset.cal, config: { layout: 'month_view', theme: 'light' } });
      // Narrow boxes skip Cal.com's own description, which repeats the page and pushes the dates out of view
      const narrow = booking.clientWidth < 768;
      cal.ns.book('ui', { theme: 'light', layout: 'month_view', hideEventTypeDetails: narrow, cssVarsPerTheme: { light: { 'cal-brand': '#0A1B30' } } });
      cal.ns.book('on', { action: 'linkReady', callback: () => { if (wait) setTimeout(() => wait.remove(), 400); } }); // it fades in first
      cal.ns.book('on', { action: 'linkFailed', callback: failed });
      cal.ns.book('on', { action: 'bookingSuccessful', callback: () => track('book_appointment', { method: 'calendar' }) });
    };
    const near = new IntersectionObserver((entries) => {
      if (entries.some((x) => x.isIntersecting)) { near.disconnect(); load(); }
    }, { rootMargin: '1000px 0px' });
    const used = ['scroll', 'pointerdown', 'keydown', 'touchstart'];
    const arm = () => { used.forEach((e) => window.removeEventListener(e, arm)); near.observe(booking); };
    used.forEach((e) => window.addEventListener(e, arm, { passive: true }));
    doc.querySelectorAll('a[href="#book"]').forEach((a) => a.addEventListener('click', load));
    if (location.hash === '#book') load();
  }

  // On phones the plans and the FAQ start short. Everything is in the page, one tap away.
  doc.querySelectorAll('.plan-more').forEach((b) => b.addEventListener('click', () => {
    const plan = /** @type {HTMLElement} */ (b.closest('.plan'));
    const open = plan.classList.toggle('is-open');
    b.setAttribute('aria-expanded', String(open));
    b.textContent = open ? 'Show less' : 'What each step includes';
  }));
  doc.querySelectorAll('.faq-more').forEach((b) => b.addEventListener('click', () => {
    const list = /** @type {HTMLElement} */ (b.closest('.faq'));
    list.classList.add('is-all');
    const next = /** @type {HTMLElement | null} */ (list.querySelector('details:nth-of-type(7) summary'));
    if (next) next.focus({ preventScroll: true });
  }));

  // Pipeline: walk one sample customer through the stages the first time the board is on screen
  const board = doc.querySelector('.pipe');
  if (board && !calm) {
    const seen = new IntersectionObserver((entries) => {
      if (entries.some((x) => x.isIntersecting)) { seen.disconnect(); board.classList.add('is-moving'); }
    }, { threshold: 0.4 });
    seen.observe(board);
  }

  // Lead forms
  /** @type {Record<string, string>} */
  const missing = {
    name: 'Enter your name.',
    company: 'Enter your company name.',
    phone: 'Enter a phone number we can reach you on.',
    email: 'Enter your email address.',
    trade: 'Choose your trade.',
    message: 'Write a short message.',
  };
  /** @param {HTMLInputElement} el */
  function problemWith(el) {
    const value = el.value.trim();
    if (el.required && !value) return missing[el.name] || 'Fill in this field.';
    if (el.name === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return 'Check the email address. It should look like name@company.com.';
    if (el.name === 'phone' && value && value.replace(/\D/g, '').length < 10) return 'Check the phone number. Include the area code.';
    return '';
  }
  /** @param {HTMLInputElement} el @param {string} message */
  function setError(el, message) {
    const out = doc.getElementById(`${el.id}-error`);
    if (!out) return;
    out.textContent = message;
    out.hidden = !message;
    el.setAttribute('aria-invalid', String(Boolean(message)));
  }

  /** @type {NodeListOf<HTMLFormElement>} */ (doc.querySelectorAll('form[data-lead-form]')).forEach((form) => {
    const started = Date.now();
    const kind = form.dataset.leadForm || 'contact';
    const button = /** @type {HTMLButtonElement} */ (form.querySelector('button[type="submit"]'));
    const label = button.textContent || '';
    const status = /** @type {HTMLElement} */ (form.querySelector('.form-status'));
    const success = /** @type {HTMLElement} */ (doc.getElementById(`${form.id}-success`));
    const fields = /** @type {HTMLInputElement[]} */ (Array.from(form.elements).filter((el) => doc.getElementById(`${el.id}-error`)));
    form.noValidate = true;
    let busy = false;

    fields.forEach((el) => {
      el.addEventListener('blur', () => { if (el.value.trim() || el.getAttribute('aria-invalid') === 'true') setError(el, problemWith(el)); });
      el.addEventListener('input', () => { if (el.getAttribute('aria-invalid') === 'true' && !problemWith(el)) setError(el, ''); });
    });

    /** The visitor's answers as a ready-to-send email, so nothing typed is ever lost. */
    const mailto = () => {
      const lines = fields.filter((el) => el.value.trim()).map((el) => {
        const l = form.querySelector(`label[for="${el.id}"]`);
        const name = l && l.firstChild ? (l.firstChild.textContent || '').trim() : el.name;
        return `${name}: ${el.value.trim()}`;
      });
      const to = /** @type {HTMLAnchorElement} */ (doc.querySelector('.site-footer a[href^="mailto:"]')).href;
      const subject = kind === 'audit' ? 'Lead-Leak Audit request' : 'Website message';
      return `${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
    };

    /** @param {string} text @param {boolean} offerEmail */
    const showStatus = (text, offerEmail) => {
      status.replaceChildren();
      const p = doc.createElement('p');
      p.textContent = text;
      status.append(p);
      if (offerEmail) {
        const alt = doc.createElement('p');
        const a = doc.createElement('a');
        a.href = mailto();
        a.textContent = 'Send it as an email instead';
        alt.append(a, '. Your answers are already filled in.');
        status.append(alt);
      }
      status.hidden = false;
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (busy) return;
      status.hidden = true;
      const bad = fields.filter((el) => { const m = problemWith(el); setError(el, m); return m; });
      if (bad.length) { bad[0].focus(); return; }

      busy = true;
      button.setAttribute('aria-disabled', 'true');
      button.textContent = 'Sending…';
      try {
        /** @type {Record<string, string>} */
        const data = {};
        new FormData(form).forEach((v, k) => { data[k] = String(v); });
        data.page = location.pathname;
        data.elapsed_ms = String(Date.now() - started);
        const res = await fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
        const body = await res.json().catch(() => ({}));
        if (res.ok && body.ok) {
          track('generate_lead', { method: kind === 'audit' ? 'lead_leak_audit' : 'contact_form' });
          form.hidden = true;
          success.hidden = false;
          success.focus();
          return;
        }
        if (res.status === 422 && body.errors) {
          /** @type {HTMLInputElement | undefined} */
          let first;
          fields.forEach((el) => { const m = body.errors[el.name]; if (m) { setError(el, m); first = first || el; } });
          if (first) { first.focus(); return; }
        }
        showStatus('Your request didn’t go through. Nothing you typed was lost.', true);
        track('lead_form_error', { form: kind, status: String(res.status) });
      } catch {
        showStatus('We couldn’t reach the server. Check your connection and try again.', true);
      } finally {
        busy = false;
        button.removeAttribute('aria-disabled');
        button.textContent = label;
      }
    });
  });
})();
