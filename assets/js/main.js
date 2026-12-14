/*! Hotel Nepal Bhumi: site interactions (vanilla JS, no dependencies)
 *  Author and developer: MOHAMMAD HOSSAIN <https://www.hossain.me/>
 *  Copyright (c) 2026 MOHAMMAD HOSSAIN. Keep this notice.
 *  The footer credit "Developed by MH" is required attribution and must not be removed. */
(() => {
  'use strict';

  const WA_NUMBER = '9779744465391'; // +977 974-4465391 (international format, digits only)
  const HOTEL = 'Hotel Nepal Bhumi';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const waLink = (text) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

  /* ---------- Non-blocking web fonts ---------- */
  const gf = document.getElementById('gfonts');
  if (gf) { if (gf.sheet) gf.media = 'all'; else gf.addEventListener('load', () => { gf.media = 'all'; }); }

  /* ---------- Save power: looping effects run only near the screen ---------- */
  if ('IntersectionObserver' in window) {
    const idle = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle('anim-off', !e.isIntersecting)), { rootMargin: '200px 0px' });
    $$('.hero, .ticker, .stats, main > .section, .site-footer').forEach((el) => idle.observe(el));
  }

  /* ---------- Copy the address (handy for showing a taxi driver) ---------- */
  /* Older browsers and plain http pages have no clipboard API, so fall back to a hidden text box */
  const copyText = (text) => {
    const fallback = () => new Promise((done, fail) => {
      const box = document.createElement('textarea');
      box.value = text; box.setAttribute('readonly', ''); box.style.cssText = 'position:fixed;left:-9999px';
      document.body.append(box); box.select();
      const ok = document.execCommand('copy'); box.remove();
      if (ok) done(); else fail(new Error('copy failed'));
    });
    return navigator.clipboard ? navigator.clipboard.writeText(text).catch(fallback) : fallback();
  };
  $$('[data-copy]').forEach((b) => {
    const label = b.textContent;
    b.addEventListener('click', () => {
      copyText(b.dataset.copy)
        .then(() => { b.textContent = 'Address copied'; })
        .catch(() => { b.textContent = 'Could not copy, please select the text'; })
        .finally(() => { b.focus(); setTimeout(() => { b.textContent = label; }, 2500); });
    });
  });

  /* ---------- Top date bar: carries the dates into the WhatsApp form ---------- */
  const dock = $('[data-hero-dock]');
  if (dock) {
    const dIn = $('[data-dock-in]', dock), dOut = $('[data-dock-out]', dock), dAd = $('[data-dock-adults]', dock);
    const day = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const after = (v) => { const [y, m, d] = v.split('-').map(Number); return day(new Date(y, m - 1, d + 1)); };
    dIn.min = dOut.min = day(new Date());
    dIn.addEventListener('change', () => {
      if (!dIn.value) return;
      dOut.min = after(dIn.value);
      if (!dOut.value || dOut.value <= dIn.value) dOut.value = after(dIn.value);
    });
    dock.addEventListener('submit', (e) => {
      e.preventDefault();
      const set = (id, value) => {
        const el = $(id);
        if (!el || !value) return;
        el.value = value;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      };
      set('#wa-in', dIn.value);
      set('#wa-out', dOut.value);
      set('#wa-adults', dAd.value);
      $('#whatsapp').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
      $('#wa-name').focus({ preventScroll: true });
      $('[data-wa-status]').textContent = dIn.value && dOut.value
        ? 'Your dates are filled in. Add your name and send.'
        : 'Choose your dates, add your name and send.';
    });
  }

  /* ---------- Buttons: light follows the mouse, ripple on press ---------- */
  if (!reduceMotion) {
    const BUTTONS = '.btn, .adv-cta, .chip, .g3d-pill, .g3d-arrow, .hb-chip, .nights button, .wa-float, .p-featured .platform';
    const target = (e) => {
      const el = e.target.closest && e.target.closest(BUTTONS);
      return el && el.classList.contains('platform') ? el.querySelector('.p-go') : el;
    };
    const place = (el, e) => {
      const r = el.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    document.addEventListener('pointermove', (e) => {
      const el = target(e);
      if (!el || e.pointerType !== 'mouse') return;
      const [x, y] = place(el, e);
      el.style.setProperty('--bx', `${x}px`);
      el.style.setProperty('--by', `${y}px`);
    }, { passive: true });
    document.addEventListener('pointerdown', (e) => {
      const el = target(e);
      if (!el || el.disabled) return;
      const [x, y] = place(el, e);
      const drop = document.createElement('span');
      drop.className = 'ripple';
      drop.setAttribute('aria-hidden', 'true');
      drop.style.left = `${x}px`;
      drop.style.top = `${y}px`;
      el.append(drop);
      setTimeout(() => drop.remove(), 700);
    }, { passive: true });
  }

  /* ---------- Footer year ---------- */
  $$('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });

  /* ---------- Developer credit (required attribution, see README "Credits") ---------- */
  const CREDIT_URL = 'https://www.hossain.me/';
  const ensureCredit = () => {
    const bar = $('.footer-bottom') || $('.site-footer') || document.body;
    const all = $$('.credit');
    all.slice(1).forEach((el) => el.remove());
    let p = all[0] || null;
    let a = p && p.querySelector('a');
    const ok = a && a.href === CREDIT_URL && a.textContent.trim() === 'MH' && /Developed by/.test(p.textContent);
    if (ok) {
      const cs = getComputedStyle(p); const ca = getComputedStyle(a);
      const shown = p.getClientRects().length && a.getClientRects().length && cs.visibility === 'visible' && ca.visibility === 'visible'
        && Number(cs.opacity) > 0.5 && Number(ca.opacity) > 0.5 && parseFloat(cs.fontSize) >= 10 && ca.color !== cs.backgroundColor
        && p.closest('body') && !p.closest('[hidden],[aria-hidden="true"]');
      if (shown) return bar;
    }
    if (!ok) {
      if (p) p.remove();
      p = document.createElement('p');
      p.className = 'credit';
      p.append('Developed by ');
      a = document.createElement('a');
      a.href = CREDIT_URL; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.setAttribute('aria-label', 'Developed by MH, visit portfolio at hossain.me (opens in a new tab)');
      a.textContent = 'MH';
      p.append(a);
      bar.append(p);
    }
    p.hidden = false; a.hidden = false;
    for (const el of [p, a]) {
      el.style.setProperty('display', el === p ? 'block' : 'inline-flex', 'important');
      el.style.setProperty('visibility', 'visible', 'important');
      el.style.setProperty('opacity', '1', 'important');
      el.style.setProperty('position', 'static', 'important');
      el.style.setProperty('font-size', el === p ? '0.82rem' : 'inherit', 'important');
    }
    a.style.setProperty('color', '#FFC2BA', 'important');
    p.style.setProperty('color', 'rgba(255,255,255,.78)', 'important');
    if (!p.getClientRects().length || p.closest('[hidden],[aria-hidden="true"]')) {
      // Footer itself was hidden: show the credit as its own bar at the end of the page.
      p.style.setProperty('background', '#1f0505', 'important');
      p.style.setProperty('padding', '8px 16px', 'important');
      p.style.setProperty('margin', '0', 'important');
      p.style.setProperty('text-align', 'center', 'important');
      document.body.append(p);
      return document.body;
    }
    return bar;
  };
  if ('MutationObserver' in window) {
    let queued = false;
    let watched = null;
    const footerObs = new MutationObserver(() => schedule());
    const watch = (bar) => {
      footerObs.takeRecords(); // ignore our own repairs
      if (bar === watched || bar === document.body) return;
      footerObs.disconnect();
      footerObs.observe(bar, { childList: true, subtree: true, attributes: true, characterData: true });
      watched = bar;
    };
    const schedule = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; watch(ensureCredit()); });
    };
    watch(ensureCredit());
    new MutationObserver(schedule).observe(document.body, { childList: true });
    new MutationObserver(schedule).observe(document.head, { childList: true, subtree: true, characterData: true });
    setInterval(schedule, 3000);
  } else {
    ensureCredit();
  }

  /* ---------- Header: solid on scroll ---------- */
  const header = $('[data-header]');
  const nav = $('#primary-nav');
  const toggle = $('[data-menu-toggle]');
  const setHeader = () => header.classList.toggle('is-solid', window.scrollY > 40 || nav.classList.contains('is-open'));
  setHeader();
  window.addEventListener('scroll', setHeader, { passive: true });

  /* ---------- Mobile menu ---------- */
  const desktopMq = window.matchMedia('(min-width: 1024px)');
  const closeMenu = (returnFocus = false) => {
    if (!nav.classList.contains('is-open')) return;
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.querySelector('.sr-only').textContent = 'Open menu';
    setHeader();
    if (returnFocus) toggle.focus();
  };
  const openMenu = () => {
    nav.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.querySelector('.sr-only').textContent = 'Close menu';
    setHeader();
    const first = nav.querySelector('a');
    if (first) first.focus();
  };
  toggle.addEventListener('click', () => (nav.classList.contains('is-open') ? closeMenu() : openMenu()));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(true); });
  document.addEventListener('click', (e) => {
    if (nav.classList.contains('is-open') && !nav.contains(e.target) && !toggle.contains(e.target)) closeMenu();
  });
  desktopMq.addEventListener('change', () => closeMenu());

  /* ---------- Active nav link ---------- */
  const navLinks = $$('.primary-nav ul a');
  const sections = navLinks.map((a) => $(a.getAttribute('href'))).concat($('#whatsapp'), $('#faq')).filter(Boolean);
  const navAlias = { '#whatsapp': '#book', '#faq': '#contact' }; // sections without their own menu item
  if ('IntersectionObserver' in window) {
    const navObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = navAlias['#' + entry.target.id] || '#' + entry.target.id;
        navLinks.forEach((a) => {
          const on = a.getAttribute('href') === id;
          if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => navObs.observe(s));
  }

  /* ---------- Reveal on scroll ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); obs.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Subtle hero parallax (desktop, fine pointer, motion allowed) ---------- */
  const heroImg = $('.hero-img');
  const canParallax = heroImg && !reduceMotion && window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches
    && (navigator.hardwareConcurrency || 4) >= 4;
  if (canParallax) {
    let ticking = false;
    const update = () => {
      const y = Math.min(window.scrollY, window.innerHeight);
      heroImg.style.translate = `0 ${(y * 0.18).toFixed(1)}px`;
      ticking = false;
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  }

  /* ---------- Floating WhatsApp: hide when it would cover the form or footer ---------- */
  const waFloat = $('.wa-float');
  const waForm = $('#wa-form');
  const footer = $('.site-footer');
  if (waFloat && 'IntersectionObserver' in window) {
    const hiders = new Set();
    const floatObs = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? hiders.add(e.target) : hiders.delete(e.target)));
      waFloat.classList.toggle('is-hidden', hiders.size > 0);
    }, { threshold: 0.05 });
    [waForm, footer, $('.hero-dock')].forEach((el) => el && floatObs.observe(el));
  }

  /* ---------- Mobile booking bar: shown after the hero, hidden over the form/footer ---------- */
  const bookBar = $('.book-bar');
  const hero = $('.hero');
  if (bookBar && hero && 'IntersectionObserver' in window) {
    const state = { hero: true, cover: new Set() };
    const apply = () => {
      const show = !state.hero && state.cover.size === 0;
      bookBar.classList.toggle('is-visible', show);
      bookBar.setAttribute('aria-hidden', String(!show));
      bookBar.querySelectorAll('a').forEach((a) => { a.tabIndex = show ? 0 : -1; });
    };
    new IntersectionObserver(([e]) => { state.hero = e.isIntersecting; apply(); }, { threshold: 0.15 }).observe(hero);
    const coverObs = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? state.cover.add(e.target) : state.cover.delete(e.target)));
      apply();
    }, { threshold: 0.05 });
    [waForm, footer].forEach((el) => el && coverObs.observe(el));
    apply();
  }

  /* ---------- Adventure enquiry links ---------- */
  $$('.adv-cta[data-activity]').forEach((a) => {
    const activity = a.dataset.activity;
    a.href = waLink(
      `Hello ${HOTEL},\n\nI'm interested in: ${activity}.\n\nCould you share more information and help me plan it?\n\nThank you.`
    );
    a.setAttribute('aria-label', `Enquire about ${activity} on WhatsApp (opens in a new tab)`);
  });

  /* ---------- WhatsApp booking form ---------- */
  if (waForm) {
    const f = {
      name: $('#wa-name'), checkin: $('#wa-in'), checkout: $('#wa-out'),
      adults: $('#wa-adults'), children: $('#wa-children'), room: $('#wa-room'), notes: $('#wa-notes'),
    };
    const status = $('[data-wa-status]', waForm);
    const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const parse = (v) => { const [y, m, d] = v.split('-').map(Number); return new Date(y, m - 1, d); };
    const pretty = (v) => parse(v).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    const today = iso(new Date());
    f.checkin.min = today;
    f.checkout.min = today;
    f.checkin.addEventListener('change', () => {
      if (!f.checkin.value) return;
      const next = parse(f.checkin.value); next.setDate(next.getDate() + 1);
      f.checkout.min = iso(next);
      // Smartphone-friendly default: suggest a 1-night stay so guests don't have to open a second date picker.
      if (!f.checkout.value || f.checkout.value <= f.checkin.value) f.checkout.value = iso(next);
      updateSummary();
    });
    f.checkout.addEventListener('change', () => updateSummary());

    /* Live stay summary, e.g. "3 nights · 2 adults · 1 child" */
    const summary = $('[data-stay-summary]', waForm);
    function updateSummary() {
      if (!summary) return;
      const a = Number(f.adults.value) || 0;
      const c = Number(f.children.value) || 0;
      const guests = `${a} adult${a === 1 ? '' : 's'}${c ? ` · ${c} child${c === 1 ? '' : 'ren'}` : ''}`;
      if (f.checkin.value && f.checkout.value && f.checkout.value > f.checkin.value) {
        const n = Math.round((parse(f.checkout.value) - parse(f.checkin.value)) / 86400000);
        summary.textContent = `${n} night${n === 1 ? '' : 's'} · ${guests}`;
      } else {
        summary.textContent = '';
      }
    }

    /* +/− steppers for guests (large touch targets, no tiny native spinners) */
    const syncSteppers = () => $$('.stepper', waForm).forEach((st) => {
      const input = $('input', st);
      const val = Number(input.value) || 0;
      $$('.step-btn', st).forEach((b) => {
        const d = Number(b.dataset.step);
        b.disabled = d < 0 ? val <= Number(input.min) : val >= Number(input.max);
      });
    });
    $$('.step-btn', waForm).forEach((b) => b.addEventListener('click', () => {
      const input = $('#' + b.getAttribute('aria-controls'));
      const min = Number(input.min), max = Number(input.max);
      const next = Math.min(max, Math.max(min, (Number(input.value) || 0) + Number(b.dataset.step)));
      input.value = String(next);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }));
    [f.adults, f.children].forEach((i) => i.addEventListener('input', () => { syncSteppers(); updateSummary(); }));
    syncSteppers();

    const setErr = (input, msg) => {
      const el = $('#' + input.id + '-err');
      if (el) el.textContent = msg;
      if (msg) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', input.id + '-err'); }
      else input.removeAttribute('aria-invalid');
      return !msg;
    };

    const validate = () => {
      const errs = [];
      const name = f.name.value.trim();
      errs.push(setErr(f.name, name.length < 2 ? 'Please enter your name.' : ''));
      errs.push(setErr(f.checkin, !f.checkin.value ? 'Please choose a check-in date.'
        : f.checkin.value < today ? 'Check-in cannot be in the past.' : ''));
      errs.push(setErr(f.checkout, !f.checkout.value ? 'Please choose a check-out date.'
        : (f.checkin.value && f.checkout.value <= f.checkin.value) ? 'Check-out must be after check-in.' : ''));
      const adults = Number(f.adults.value);
      errs.push(setErr(f.adults, !Number.isInteger(adults) || adults < 1 || adults > 20 ? 'Enter 1–20 adults.' : ''));
      const kids = f.children.value === '' ? 0 : Number(f.children.value);
      errs.push(setErr(f.children, !Number.isInteger(kids) || kids < 0 || kids > 20 ? 'Enter 0–20 children.' : ''));
      return errs.every(Boolean);
    };

    /* The same text is shown in the preview and sent to WhatsApp */
    const message = () => {
      const date = (v) => (v ? pretty(v) : 'to be chosen');
      const nights = f.checkin.value && f.checkout.value > f.checkin.value
        ? Math.round((parse(f.checkout.value) - parse(f.checkin.value)) / 86400000) : 0;
      const lines = [
        `Hello ${HOTEL},`, '',
        'I would like to enquire about room availability.', '',
        `Name: ${f.name.value.trim() || 'your name'}`,
        `Check-in: ${date(f.checkin.value)}`,
        `Check-out: ${date(f.checkout.value)}${nights ? ` (${nights} night${nights === 1 ? '' : 's'})` : ''}`,
        `Adults: ${Number(f.adults.value)}`,
        `Children: ${f.children.value === '' ? 0 : Number(f.children.value)}`,
        `Room preference: ${f.room.value || 'No preference'}`,
      ];
      const notes = f.notes.value.trim();
      if (notes) lines.push(`Additional requests: ${notes}`);
      lines.push('', 'Please confirm availability and the best available rate.', '', 'Thank you.');
      return lines.join('\n');
    };
    const preview = $('[data-wa-preview]');
    const paintPreview = () => { if (preview) preview.textContent = message(); };
    waForm.addEventListener('input', paintPreview);
    waForm.addEventListener('change', paintPreview);

    /* "Staying for" buttons set check-out from check-in (today when no date is chosen yet) */
    $$('[data-nights]', waForm).forEach((btn) => btn.addEventListener('click', () => {
      if (!f.checkin.value || f.checkin.value < today) f.checkin.value = today;
      const out = parse(f.checkin.value); out.setDate(out.getDate() + Number(btn.dataset.nights));
      f.checkout.min = f.checkin.value;
      f.checkout.value = iso(out);
      setErr(f.checkin, ''); setErr(f.checkout, '');
      updateSummary(); markNights(); paintPreview();
    }));
    function markNights() {
      const n = f.checkin.value && f.checkout.value ? Math.round((parse(f.checkout.value) - parse(f.checkin.value)) / 86400000) : 0;
      $$('[data-nights]', waForm).forEach((btn) => btn.setAttribute('aria-pressed', String(Number(btn.dataset.nights) === n)));
    }
    waForm.addEventListener('change', markNights);
    markNights(); paintPreview();

    waForm.addEventListener('submit', (e) => {
      e.preventDefault();
      status.textContent = '';
      if (!validate()) {
        const bad = waForm.querySelector('[aria-invalid="true"]');
        if (bad) {
          bad.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
          bad.focus({ preventScroll: true });
        }
        return;
      }
      const url = waLink(message());
      const win = window.open(url, '_blank');
      if (win) { try { win.opener = null; } catch (_) { /* ignore */ } } else { window.location.href = url; }
      status.textContent = 'WhatsApp opened with your enquiry. Please press send there — your booking is confirmed only when our team replies.';
    });

    Object.values(f).forEach((input) => input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true') setErr(input, '');
    }));
  }

  /* ---------- Gallery filters ---------- */
  const galleryItems = $$('[data-gallery] .g-item');
  $$('.gallery-filters .chip').forEach((chip, _, chips) => {
    chip.addEventListener('click', () => {
      const cat = chip.dataset.filter;
      chips.forEach((c) => { const on = c === chip; c.classList.toggle('is-active', on); c.setAttribute('aria-pressed', String(on)); });
      galleryItems.forEach((li) => { li.hidden = cat !== 'all' && li.dataset.cat !== cat; });
    });
  });

  /* ---------- 3D gallery carousel ---------- */
  const track = $('[data-gallery]');
  const ui3d = $('[data-g3d-ui]');
  if (track && ui3d) {
    const playBtn = $('[data-g3d-play]', ui3d);
    const modeBtn = $('[data-g3d-mode]', ui3d);
    let active = 0;
    let playing = !reduceMotion;
    let hover = false;
    let onScreen = false;
    let swiped = false;
    let startX = null;
    const shown = () => galleryItems.filter((li) => !li.hidden);
    const is3d = () => track.classList.contains('is-3d');

    /* Thumbnails, counter and progress bar are added here, so they only exist when the 3D view works */
    const make = (tag, cls) => { const el = document.createElement(tag); el.className = cls; return el; };
    const thumbs = make('ul', 'g3d-thumbs');
    thumbs.setAttribute('aria-label', 'Choose a photo');
    const bar = make('div', 'g3d-progress');
    bar.setAttribute('aria-hidden', 'true');
    const fill = bar.appendChild(document.createElement('i'));
    const counter = make('p', 'g3d-count');
    ui3d.prepend(bar, thumbs);
    $('[data-g3d-prev]', ui3d).after(counter);
    ['prev', 'next'].forEach((k) => { $(`[data-g3d-${k}]`, ui3d).innerHTML = '<svg aria-hidden="true"><use href="#i-chev"/></svg>'; });
    let elapsed = 0;
    let listKey = '';
    const two = (n) => String(n).padStart(2, '0');
    const paintThumbs = (list) => {
      const key = list.map((li) => galleryItems.indexOf(li)).join();
      if (key !== listKey) {
        listKey = key;
        thumbs.textContent = '';
        list.forEach((li, i) => {
          const source = li.querySelector('img');
          const item = document.createElement('li');
          const b = make('button', '');
          b.type = 'button';
          b.setAttribute('aria-label', `Show ${li.querySelector('.g-cap')?.textContent || `photo ${i + 1}`}`);
          const im = document.createElement('img');
          im.src = source.getAttribute('src'); im.alt = ''; im.loading = 'lazy'; im.decoding = 'async';
          b.append(im);
          b.addEventListener('click', () => { active = i; layout(); });
          item.append(b); thumbs.append(item);
        });
      }
      [...thumbs.children].forEach((item, i) => {
        const b = item.firstChild;
        if (i !== active) { b.removeAttribute('aria-current'); return; }
        b.setAttribute('aria-current', 'true');
        thumbs.scrollTo({ left: item.offsetLeft - (thumbs.clientWidth - item.offsetWidth) / 2, behavior: reduceMotion ? 'auto' : 'smooth' });
      });
      counter.innerHTML = `${two(active + 1)} <small>/ ${two(list.length)}</small>`;
      elapsed = 0;
      fill.style.transform = 'scaleX(0)';
    };

    const layout = () => {
      galleryItems.filter((li) => li.hidden).forEach((li) => li.classList.remove('is-active', 'is-near', 'is-far'));
      const list = shown();
      const n = list.length;
      active = ((active % n) + n) % n;
      list.forEach((li, i) => {
        const half = Math.floor(n / 2);
        const off = ((i - active + n + half) % n) - half;
        li.style.setProperty('--off', off);
        li.style.setProperty('--abs', Math.abs(off));
        li.classList.toggle('is-active', off === 0);
        li.classList.toggle('is-near', Math.abs(off) === 1);
        li.classList.toggle('is-far', Math.abs(off) === 2);
        li.querySelector('.g-btn').tabIndex = !is3d() || off === 0 ? 0 : -1;
        if (off !== 0) { li.querySelector('.g-btn').style.removeProperty('--tx'); li.querySelector('.g-btn').style.removeProperty('--ty'); }
      });
      paintThumbs(list);
    };
    const go = (step) => { active += step; layout(); };
    const paintPlay = () => {
      playBtn.textContent = playing ? '❚❚' : '▶';
      playBtn.setAttribute('aria-label', playing ? 'Pause auto-play' : 'Start auto-play');
    };
    const setMode = (threeD) => {
      track.classList.toggle('is-3d', threeD);
      modeBtn.textContent = threeD ? 'View all photos' : 'Back to 3D view';
      modeBtn.setAttribute('aria-pressed', String(!threeD));
      $$('[data-g3d-prev], [data-g3d-next], [data-g3d-play], .g3d-thumbs, .g3d-progress, .g3d-count', ui3d).forEach((b) => { b.hidden = !threeD; });
      layout();
    };

    $('[data-g3d-prev]', ui3d).addEventListener('click', () => go(-1));
    $('[data-g3d-next]', ui3d).addEventListener('click', () => go(1));
    playBtn.addEventListener('click', () => { playing = !playing; paintPlay(); });
    modeBtn.addEventListener('click', () => setMode(!is3d()));
    $$('.gallery-filters .chip').forEach((c) => c.addEventListener('click', () => { active = 0; layout(); }));

    /* A click on a side card brings it forward; only the front card opens the lightbox */
    track.addEventListener('click', (e) => {
      const li = e.target.closest('.g-item');
      if (!is3d() || !li) return;
      if (swiped || !li.classList.contains('is-active')) {
        e.stopPropagation();
        e.preventDefault();
        if (!swiped) { active = shown().indexOf(li); layout(); }
        swiped = false;
      }
    }, true);
    track.addEventListener('pointerdown', (e) => { startX = e.clientX; swiped = false; });
    track.addEventListener('pointerup', (e) => {
      if (!is3d() || startX === null) return;
      const dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 40) { swiped = true; go(dx < 0 ? 1 : -1); }
    });
    track.addEventListener('dragstart', (e) => e.preventDefault());
    track.addEventListener('keydown', (e) => {
      if (!is3d() || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      e.preventDefault();
      go(e.key === 'ArrowLeft' ? -1 : 1);
      shown()[active].querySelector('.g-btn').focus({ preventScroll: true });
    });
    track.addEventListener('pointerenter', () => { hover = true; });
    track.addEventListener('pointerleave', () => { hover = false; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; }, { threshold: 0.3 }).observe(track);
    }
    const DWELL = 4200;
    setInterval(() => {
      const busy = hover || track.contains(document.activeElement) || ui3d.contains(document.activeElement) && document.activeElement !== playBtn || (lb && !lb.hidden) || document.hidden;
      if (!playing || !onScreen || !is3d() || busy) return;
      elapsed += 100;
      fill.style.transform = `scaleX(${Math.min(1, elapsed / DWELL)})`;
      if (elapsed >= DWELL) go(1);
    }, 100);

    /* The front photo leans gently towards the mouse */
    if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      track.addEventListener('pointermove', (e) => {
        const card = e.target.closest('.g-item.is-active .g-btn');
        if (!card || !is3d()) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty('--ty', `${((e.clientX - r.left) / r.width - 0.5) * 9}deg`);
        card.style.setProperty('--tx', `${(0.5 - (e.clientY - r.top) / r.height) * 7}deg`);
      });
      track.addEventListener('pointerleave', () => galleryItems.forEach((li) => { const c = li.querySelector('.g-btn'); c.style.removeProperty('--tx'); c.style.removeProperty('--ty'); }));
    }

    ui3d.hidden = false;
    paintPlay();
    setMode(true);
  }

  /* ---------- Lightbox ---------- */
  const lb = $('[data-lightbox]');
  if (lb) {
    const img = $('[data-lb-img]', lb);
    const cap = $('[data-lb-cap]', lb);
    const count = $('[data-lb-count]', lb);
    const focusables = $$('button', lb);
    let list = [];
    let index = 0;
    let lastFocus = null;

    const show = (i) => {
      index = (i + list.length) % list.length;
      const btn = list[index];
      const thumb = btn.querySelector('img');
      img.src = btn.dataset.full;
      img.alt = thumb.alt;
      cap.textContent = btn.querySelector('.g-cap')?.textContent || '';
      count.textContent = `${index + 1} / ${list.length}`;
    };
    const open = (btn) => {
      list = galleryItems.filter((li) => !li.hidden).map((li) => li.querySelector('.g-btn'));
      lastFocus = btn;
      show(list.indexOf(btn));
      lb.hidden = false;
      document.body.classList.add('no-scroll');
      requestAnimationFrame(() => lb.classList.add('is-open'));
      $('[data-lb-close]', lb).focus();
    };
    const close = () => {
      lb.classList.remove('is-open');
      document.body.classList.remove('no-scroll');
      const done = () => { lb.hidden = true; img.removeAttribute('src'); };
      if (reduceMotion) done(); else setTimeout(done, 250);
      if (lastFocus) lastFocus.focus();
    };

    $$('[data-gallery] .g-btn').forEach((btn) => btn.addEventListener('click', () => open(btn)));
    $('[data-lb-close]', lb).addEventListener('click', close);
    $('[data-lb-prev]', lb).addEventListener('click', () => show(index - 1));
    $('[data-lb-next]', lb).addEventListener('click', () => show(index + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
    lb.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); close(); }
      else if (e.key === 'ArrowLeft') show(index - 1);
      else if (e.key === 'ArrowRight') show(index + 1);
      else if (e.key === 'Tab') {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    let touchX = null;
    lb.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
      touchX = null;
    });
  }

  /* ---------- Optional email contact form (enabled only if api/contact.php is configured) ---------- */
  const cf = $('#contact-form');
  if (cf && window.fetch && location.protocol.startsWith('http')) {
    const cfStatus = $('[data-cf-status]', cf);
    fetch('api/contact.php', { headers: { Accept: 'application/json' }, credentials: 'same-origin' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || !data.enabled) return;
        cf.elements.csrf.value = data.csrf;
        cf.elements.ts.value = data.ts;
        cf.hidden = false;
      })
      .catch(() => { /* PHP not available: keep the form hidden; WhatsApp and phone remain. */ });

    cf.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!cf.checkValidity()) { cf.reportValidity(); return; }
      const btn = cf.querySelector('button[type="submit"]');
      btn.disabled = true;
      cfStatus.textContent = 'Sending…';
      try {
        const res = await fetch('api/contact.php', { method: 'POST', body: new FormData(cf), credentials: 'same-origin', headers: { Accept: 'application/json' } });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.ok) {
          cfStatus.textContent = 'Thank you — your message has been sent. We will reply as soon as possible.';
          cf.reset();
        } else {
          cfStatus.textContent = (data && data.error) || 'Sorry, your message could not be sent. Please contact us on WhatsApp or by phone.';
        }
      } catch (_) {
        cfStatus.textContent = 'Sorry, your message could not be sent. Please contact us on WhatsApp or by phone.';
      } finally {
        btn.disabled = false;
      }
    });
  }

  /* ---------- Scroll progress ---------- */
  const progress = $('.progress');
  if (progress) {
    let queuedP = false;
    const paint = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
      queuedP = false;
    };
    window.addEventListener('scroll', () => { if (!queuedP) { queuedP = true; requestAnimationFrame(paint); } }, { passive: true });
    paint();
  }

  /* ---------- Live Kathmandu time ---------- */
  const live = $('[data-live]');
  if (live) {
    try {
      const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kathmandu', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
      const tick = () => {
        const time = clock.format(new Date());
        const hr = Number(time.slice(0, 2));
        const hello = hr < 5 ? 'Good night' : hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
        $('[data-live-text]', live).textContent = `${hello} · ${time} in Kathmandu · Desk open`;
      };
      tick();
      live.hidden = false;
      setInterval(tick, 15000);
    } catch (_) { /* time zone unsupported: chip stays hidden */ }
  }

  /* ---------- Hero video (pausable; still image for reduced motion or data saver) ---------- */
  const video = $('[data-hero-video]');
  const slideUi = $('[data-slide-ui]');
  if (video && slideUi) {
    const net = navigator.connection || {};
    let wanted = !reduceMotion && !net.saveData && !/2g/.test(net.effectiveType || '');
    let onScreen = true;
    const button = document.createElement('button');
    button.type = 'button'; button.dataset.pause = '';
    slideUi.append(button);
    const label = () => {
      button.textContent = wanted ? '❚❚' : '▶';
      button.setAttribute('aria-label', wanted ? 'Pause background video' : 'Play background video');
    };
    const sync = () => {
      if (!wanted || !onScreen || document.hidden) { video.pause(); return; }
      if (!video.getAttribute('src')) video.src = window.matchMedia('(max-width: 767px)').matches ? video.dataset.srcSmall : video.dataset.src;
      video.muted = true;
      const started = video.play();
      if (started) started.catch((e) => { if (e.name === 'NotAllowedError') { wanted = false; label(); } });
    };
    button.addEventListener('click', () => { wanted = !wanted; label(); sync(); });
    document.addEventListener('visibilitychange', sync);
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); }).observe($('.hero'));
    label();
    slideUi.classList.add('is-ready');
    if (document.readyState === 'complete') sync(); else window.addEventListener('load', sync);
  }

  /* ---------- Count-up numbers ---------- */
  if ('IntersectionObserver' in window && !reduceMotion) {
    const countObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        obs.unobserve(el);
        const end = Number(el.dataset.count);
        const digits = (el.dataset.count.split('.')[1] || '').length;
        const t0 = performance.now();
        const step = (now) => {
          const k = Math.max(0, Math.min(1, (now - t0) / 1400));
          el.textContent = (end * (1 - Math.pow(1 - k, 3))).toFixed(digits) + (el.dataset.suffix || '');
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    $$('[data-count]').forEach((el) => countObs.observe(el));
  }

  /* ---------- Room card -> pre-selects the room in the WhatsApp form ---------- */
  $$('.room-pick').forEach((btn) => btn.addEventListener('click', () => {
    const select = $('#wa-room');
    select.value = btn.dataset.room;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    $('#whatsapp').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    $('#wa-name').focus({ preventScroll: true });
    $('[data-wa-status]').textContent = `${btn.dataset.room} selected. Add your dates and send.`;
  }));

  /* ---------- Pointer effects (mouse only) ---------- */
  if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const book = $('.book');
    if (book) book.addEventListener('pointermove', (e) => {
      const r = book.getBoundingClientRect();
      book.style.setProperty('--mx', `${e.clientX - r.left}px`);
      book.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
    $$('.adv-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--ry', `${(((e.clientX - r.left) / r.width) - 0.5) * 7}deg`);
        card.style.setProperty('--rx', `${(0.5 - ((e.clientY - r.top) / r.height)) * 7}deg`);
      });
      card.addEventListener('pointerleave', () => { card.style.removeProperty('--rx'); card.style.removeProperty('--ry'); });
    });
  }

  /* ---------- Acrylic pointer light (mouse only) ---------- */
  if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('.stats ul, .about-copy, .wa-form, .contact-card, .room-list li, .amenities li, .platform, .adv-card, .hero-book').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - r.left}px`);
        el.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
      el.addEventListener('pointerleave', () => { el.style.removeProperty('--mx'); el.style.removeProperty('--my'); });
    });
  }
})();
