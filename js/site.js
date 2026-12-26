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
    const event = a.getAttribute('data-track');
    const href = a.getAttribute('href') || '';
    if (event) track(event, { location: a.getAttribute('data-where') || 'inline' });
    else if (/^(mailto|tel):/.test(href)) track('contact_link_click', { link_type: href.split(':')[0] });
  });

  // Home page: the conversation plays by itself in CSS. Restart it when a phone user scrolls to it, or on request.
  const phone = doc.getElementById('hero-phone');
  const replay = doc.getElementById('replay');
  if (phone && replay && !calm) {
    const ticket = doc.querySelector('.hero-ticket');
    const play = () => {
      const moving = [phone, ticket].flatMap((el) => (el ? el.getAnimations({ subtree: true }) : []));
      moving.forEach((m) => { m.currentTime = 0; m.play(); });
    };
    replay.hidden = false;
    replay.addEventListener('click', play);
    if (phone.getBoundingClientRect().top > window.innerHeight * 0.8) {
      const seen = new IntersectionObserver((entries) => {
        if (entries.some((x) => x.isIntersecting)) { seen.disconnect(); play(); }
      }, { threshold: 0.2 });
      seen.observe(phone);
    }
  }

  // Videos start by themselves once they are on screen. Every browser blocks autoplay with sound, so they start
  // muted with a clear button for sound. They pause when scrolled away and never fight a visitor who pressed pause.
  // Visitors who asked their device for less motion or less data get the cover and a play button instead.
  const connection = /** @type {any} */ (navigator).connection;
  const auto = !calm && !(connection && connection.saveData);
  const videos = Array.from(doc.querySelectorAll('video'));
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
        if (tookOver || v.ended) return;
        if (on && v.paused) {
          v.muted = true;
          ours = true;
          mode = 'auto';
          v.play().then(() => {
            button.hidden = tookOver;
            if (!v.dataset.counted) { v.dataset.counted = '1'; track('video_autoplay', { video: name }); }
          }, () => { ours = false; v.muted = false; mode = 'click'; tookOver = true; }); // for example low power mode on an iPhone
        } else if (!on && !v.paused) {
          ours = true;
          v.pause();
        }
      }, { threshold: 0.35 });
      watch.observe(v);
    };
    // Let the page itself finish first
    if (doc.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });
  });

  // Booking calendar (Cal.com). Nothing is requested until someone scrolls close to it.
  const booking = /** @type {HTMLElement | null} */ (doc.querySelector('.booking[data-cal]'));
  if (booking) {
    const load = () => {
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
      script.onerror = () => { if (wait) wait.textContent = 'The calendar couldn’t load here. Use the link below to see open times.'; };
      doc.head.append(script);
      cal('init', 'book', { origin: 'https://app.cal.com' });
      cal.ns.book('inline', { elementOrSelector: booking, calLink: booking.dataset.cal, config: { layout: 'month_view', theme: 'light' } });
      cal.ns.book('ui', { theme: 'light', layout: 'month_view', cssVarsPerTheme: { light: { 'cal-brand': '#0A1B30' } } });
      cal.ns.book('on', { action: 'linkReady', callback: () => { if (wait) wait.remove(); } });
      cal.ns.book('on', { action: 'bookingSuccessful', callback: () => track('book_appointment', { method: 'calendar' }) });
    };
    const near = new IntersectionObserver((entries) => {
      if (entries.some((x) => x.isIntersecting)) { near.disconnect(); load(); }
    }, { rootMargin: '250px 0px' });
    near.observe(booking);
  }

  // Pipeline: walk one sample lead through the stages the first time the board is on screen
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
    if (message) el.setAttribute('aria-invalid', 'true');
    else el.removeAttribute('aria-invalid');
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
      el.addEventListener('blur', () => { if (el.value.trim() || el.hasAttribute('aria-invalid')) setError(el, problemWith(el)); });
      el.addEventListener('input', () => { if (el.hasAttribute('aria-invalid') && !problemWith(el)) setError(el, ''); });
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
