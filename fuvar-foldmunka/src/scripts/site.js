/* Németh Viktor E.V. – a weboldal interakciói (külső könyvtár nélkül).
 *
 * Minden rész önállóan működik, és csak akkor indul el, ha az adott elem az oldalon van.
 * JavaScript nélkül az oldal ugyanúgy olvasható és használható: a menü, a képek és
 * az űrlap szkript nélkül is működnek, a szkript csak kényelmesebbé teszi őket.
 */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var $ = function (sel, ctx) { return (ctx || doc).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var desktopNav = window.matchMedia('(min-width: 1160px)');

  // Jelzés a <head>-ben lévő indítószkriptnek: a fő szkript betöltődött.
  window.__nvReady = true;
  root.classList.remove('no-js');
  root.classList.add('js');

  /* ----------------------------------------------------------------------------
   * 1) Fejléc, hívássáv, „vissza a tetejére” gomb – görgetéshez igazodva
   * -------------------------------------------------------------------------- */
  var header = $('[data-header]');
  var callBar = $('[data-callbar]');
  var toTop = $('[data-totop]');
  var ticking = false;

  function onScroll() {
    ticking = false;
    var y = window.scrollY;
    if (header) header.classList.toggle('is-stuck', y > 8);
    if (callBar) callBar.classList.toggle('is-visible', y > 320);
    if (toTop) toTop.classList.toggle('is-visible', y > 1100);
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ----------------------------------------------------------------------------
   * 2) Menü: mobil panel + „Szolgáltatások” almenü
   * -------------------------------------------------------------------------- */
  var menuToggle = $('.menu-toggle');
  var nav = $('#fo-menu');
  var sub = $('[data-submenu]');
  var subToggle = sub && $('.nav-sub-toggle', sub);
  var behindMenu = $$('#tartalom, .site-footer, .call-bar, .to-top');

  function setSub(open) {
    if (!sub) return;
    sub.classList.toggle('is-open', open);
    subToggle.setAttribute('aria-expanded', String(open));
  }
  function setMenu(open, opts) {
    if (!menuToggle) return;
    root.classList.toggle('nav-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Menü bezárása' : 'Menü megnyitása');
    behindMenu.forEach(function (el) { el.inert = open; });
    if (open) {
      setSub(true); // telefonon a szolgáltatások rögtön látszanak
      var first = $('a, button', nav);
      if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 60);
    } else {
      setSub(false);
      if (opts && opts.focus) menuToggle.focus();
    }
  }
  var menuOpen = function () { return root.classList.contains('nav-open'); };

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', function () { setMenu(!menuOpen(), { focus: false }); });
    // Menüpontra kattintva a panel bezárul (az oldalon belüli ugrásoknál is).
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a') && menuOpen()) setMenu(false);
    });
    // Töréspont átlépésekor (ablakméretezés, táblagép elforgatása) a menü animáció nélkül vált nézetet.
    var resizeTimer;
    desktopNav.addEventListener('change', function () {
      root.classList.add('is-resizing');
      setMenu(false);
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { root.classList.remove('is-resizing'); }, 200);
    });
  }

  if (sub) {
    var hoverTimer;
    subToggle.addEventListener('click', function () { setSub(!sub.classList.contains('is-open')); });
    // Asztali nézetben egérrel rámutatva is nyílik.
    sub.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'mouse' || !desktopNav.matches) return;
      clearTimeout(hoverTimer);
      setSub(true);
    });
    sub.addEventListener('pointerleave', function (e) {
      if (e.pointerType !== 'mouse' || !desktopNav.matches) return;
      hoverTimer = setTimeout(function () { setSub(false); }, 180);
    });
    sub.addEventListener('focusout', function (e) {
      if (desktopNav.matches && !sub.contains(e.relatedTarget)) setSub(false);
    });
    doc.addEventListener('click', function (e) {
      if (desktopNav.matches && !sub.contains(e.target)) setSub(false);
    });
  }

  doc.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (menuOpen()) { setMenu(false, { focus: true }); return; }
    if (sub && sub.classList.contains('is-open') && desktopNav.matches) {
      var inside = sub.contains(doc.activeElement);
      setSub(false);
      if (inside) subToggle.focus();
    }
  });

  /* ----------------------------------------------------------------------------
   * 3) A menüben mindig az a pont van kiemelve, amelyik résznél a látogató jár
   * -------------------------------------------------------------------------- */
  if (location.pathname === '/' && 'IntersectionObserver' in window && nav) {
    var spy = {};
    $$('.nav-list > li > a.nav-link', nav).forEach(function (a) {
      var id = (a.getAttribute('href') || '').split('#')[1];
      if (id && doc.getElementById(id)) spy[id] = a;
    });
    if (subToggle && doc.getElementById('szolgaltatasok')) spy.szolgaltatasok = subToggle;
    var spyObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        Object.keys(spy).forEach(function (id) { spy[id].classList.toggle('is-active', id === en.target.id); });
      });
    }, { rootMargin: '-45% 0px -54% 0px' });
    Object.keys(spy).forEach(function (id) { spyObserver.observe(doc.getElementById(id)); });
    // A lap tetején (a nyitóképnél) nincs kiemelés.
    window.addEventListener('scroll', function () {
      if (window.scrollY < 200) Object.keys(spy).forEach(function (id) { spy[id].classList.remove('is-active'); });
    }, { passive: true });
  }

  /* ----------------------------------------------------------------------------
   * 4) Görgetésre megjelenő elemek (egymás mellettiek kis késleltetéssel)
   * -------------------------------------------------------------------------- */
  var revealEls = $$('[data-reveal]');
  function showNow(el) { el.classList.add('is-in', 'is-done'); }

  if (!('IntersectionObserver' in window) || reduceMotion.matches) {
    revealEls.forEach(showNow);
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      var perParent = new Map();
      entries.forEach(function (en) {
        var el = en.target;
        if (!en.isIntersecting) {
          // Ami már a látható rész fölött van (pl. oldalon belüli ugrás után), az animáció nélkül látszik.
          if (en.boundingClientRect.bottom < 0) { showNow(el); revealObserver.unobserve(el); }
          return;
        }
        var n = perParent.get(el.parentElement) || 0;
        perParent.set(el.parentElement, n + 1);
        el.style.setProperty('--i', Math.min(n, 3));
        el.classList.add('is-in');
        setTimeout(function () { el.classList.add('is-done'); }, 600 + Math.min(n, 3) * 60);
        revealObserver.unobserve(el);
      });
      // Már akkor indul, amikor az elem széle megjelenik a képernyő alján.
    }, { rootMargin: '0px 0px -2% 0px', threshold: 0 });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ----------------------------------------------------------------------------
   * 5) Számláló: a számok felpörögnek, amikor láthatóvá válnak
   * -------------------------------------------------------------------------- */
  var counters = $$('[data-count]');
  if (counters.length && 'IntersectionObserver' in window && !reduceMotion.matches) {
    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        countObserver.unobserve(en.target);
        var el = en.target;
        var target = parseInt(el.textContent, 10);
        if (!isFinite(target) || target < 2) return;
        var start = null;
        var dur = 900;
        el.textContent = '0';
        requestAnimationFrame(function step(ts) {
          if (start === null) start = ts;
          var p = Math.min((ts - start) / dur, 1);
          el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
          if (p < 1) requestAnimationFrame(step);
        });
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { countObserver.observe(el); });
  }

  /* ----------------------------------------------------------------------------
   * 6) Betöltődő képek finom megjelenése
   * -------------------------------------------------------------------------- */
  $$('img[loading="lazy"]').forEach(function (img) {
    if (img.complete) return;
    img.classList.add('is-lazy');
    var done = function () { img.classList.add('is-loaded'); };
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', done, { once: true });
  });

  /* ----------------------------------------------------------------------------
   * 7) Képnézegető (nagyítás, lapozás billentyűvel, gombbal és húzással)
   * -------------------------------------------------------------------------- */
  var lightbox = (function () {
    var dlg = $('#kepnezegeto');
    if (!dlg || typeof dlg.showModal !== 'function') return null;
    var img = $('[data-lb-img]', dlg);
    var stage = $('[data-lb-stage]', dlg);
    var count = $('[data-lb-count]', dlg);
    var cat = $('[data-lb-cat]', dlg);
    var title = $('[data-lb-title]', dlg);
    var items = [];
    var index = 0;
    var token = 0;
    var trigger = null;
    var warm = {};

    // Melyik fájl kell? A képernyőn látszó méret és a kijelző felbontása dönti el
    // (a közepes 1200-as legtöbbször elég, a teljes 1800-as csak nagy vagy sűrű kijelzőre megy).
    function urlOf(a) {
      var cs = getComputedStyle(stage);
      var availW = stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      var availH = stage.clientHeight;
      if (!(availW > 0) || !(availH > 0)) { availW = window.innerWidth; availH = window.innerHeight - 130; }
      var w = Number(a.dataset.w);
      var h = Number(a.dataset.h);
      var shown = Math.min(availW, availH * (w / h || 4 / 3));
      var need = shown * Math.min(window.devicePixelRatio || 1, 2);
      var mediumW = w * (1200 / Math.max(w, h));
      return need > mediumW * 1.1 ? a.getAttribute('href') : a.dataset.medium;
    }
    // Letöltés és kibontás a háttérben: mire a kép sorra kerül, már kész van. Egy címre csak egyszer.
    function load(url) {
      if (!warm[url]) {
        var p = new Image();
        var keep = function () { return p; };
        p.src = url;
        warm[url] = (p.decode ? p.decode() : new Promise(function (done) { p.onload = done; p.onerror = done; })).then(keep, keep);
      }
      return warm[url];
    }
    function neighbour(d) {
      var a = items[(index + d + items.length) % items.length];
      if (a) load(urlOf(a));
    }
    // Lapozás. A kép pontosan egyszer jelenik meg: a régi kiúszik, és az új csak akkor úszik be,
    // amikor már le van töltve és ki van bontva. Közben semmi nem látszik félig
    // (korábban a töltés alatti halványítás felülírta a rejtést, ettől ugrott be kétszer a kép).
    function show(i, dir) {
      index = (i + items.length) % items.length;
      var a = items[index];
      var my = ++token;
      var url = urlOf(a);
      var thumb = $('img', a);
      var slide = dir && !reduceMotion.matches ? dir : 0;
      var empty = !img.getAttribute('src');

      count.textContent = (index + 1) + ' / ' + items.length;
      cat.textContent = a.dataset.catLabel || '';
      title.textContent = a.dataset.title || '';
      stage.classList.add('is-loading'); // a töltésjelző késleltetve jelenik meg, gyors váltásnál nem látszik

      var left = null;
      if (slide) {
        img.style.setProperty('--dir', slide);
        img.classList.add('is-leaving');
        left = new Promise(function (done) { setTimeout(done, 150); });
      } else if (empty) {
        img.style.setProperty('--dir', 0); // megnyitáskor nincs elmozdulás, a kép csak előtűnik
        img.classList.add('is-arriving');
      }
      // (Csökkentett mozgásnál a régi kép a helyén marad, amíg az új el nem készül.)

      Promise.all([load(url), left]).then(function () {
        if (my !== token) return;
        if (slide) {
          img.classList.add('is-arriving');
          img.classList.remove('is-leaving');
        }
        img.width = Number(a.dataset.w);
        img.height = Number(a.dataset.h);
        img.alt = thumb ? thumb.alt : a.dataset.title || '';
        img.src = url;
        var ready = function () {
          if (my !== token) return;
          stage.classList.remove('is-loading');
          void img.offsetWidth; // a böngésző vegye észre a kiinduló (rejtett) állapotot
          img.classList.remove('is-arriving', 'is-leaving');
          neighbour(1);
          neighbour(-1);
        };
        if (img.decode) img.decode().then(ready, ready);
        else { img.onload = ready; img.onerror = ready; }
      });
    }
    function open(list, i, opener) {
      items = list;
      trigger = opener || null;
      $$('.lb-nav', dlg).forEach(function (b) { b.hidden = items.length < 2; });
      img.classList.remove('is-leaving', 'is-arriving');
      dlg.showModal(); // előbb nyílik meg, így a kép helye már mérhető
      root.classList.add('lb-open');
      show(i, 0);
    }
    var step = function (d) { if (items.length > 1) show(index + d, d); };

    $('[data-lb-prev]', dlg).addEventListener('click', function () { step(-1); });
    $('[data-lb-next]', dlg).addEventListener('click', function () { step(1); });
    $('[data-lb-close]', dlg).addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('close', function () {
      root.classList.remove('lb-open');
      token++;
      warm = {};
      stage.classList.remove('is-loading');
      img.classList.remove('is-leaving', 'is-arriving');
      img.removeAttribute('src');
      // A fókusz az utoljára nézett kép bélyegképére kerül (ha látszik), különben a megnyitóra.
      var current = items[index];
      var back = current && !current.closest('[hidden]') ? current : trigger;
      if (back) back.focus({ preventScroll: true });
    });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      else if (e.key === 'Home') { e.preventDefault(); show(0, -1); }
      else if (e.key === 'End') { e.preventDefault(); show(items.length - 1, 1); }
    });
    // A kép melletti üres területre kattintva bezárul.
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || e.target === stage) dlg.close();
    });
    // Lapozás húzással (érintőképernyőn).
    var startX = null;
    var startY = 0;
    stage.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') return;
      startX = e.clientX;
      startY = e.clientY;
    });
    stage.addEventListener('pointerup', function (e) {
      if (startX === null) return;
      var dx = e.clientX - startX;
      var dy = e.clientY - startY;
      startX = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
    });
    stage.addEventListener('pointercancel', function () { startX = null; });

    return { open: open };
  })();

  /* ----------------------------------------------------------------------------
   * 8) Galéria: szűrés kategória szerint, „összes kép”, nagyítás
   * -------------------------------------------------------------------------- */
  var wideGrid = window.matchMedia('(min-width: 760px)');
  var FEATURE_SIZES = '(min-resolution: 2.5dppx) and (max-width: 759px) 66vw, (min-width: 1320px) 820px, (min-width: 760px) 66vw, 100vw';
  var CELL_SIZES = '(min-resolution: 2.5dppx) and (max-width: 759px) 32vw, (min-width: 1320px) 400px, (min-width: 760px) 33vw, 50vw';

  $$('[data-gallery]').forEach(function (gallery) {
    var grid = $('.g-grid', gallery);
    var cells = $$('.g-cell', grid);
    var chips = $$('[data-filter]', gallery);
    var more = $('[data-gallery-more]', gallery);
    var status = $('[data-gallery-status]', gallery);
    var toggle = $('[data-gallery-toggle]', gallery);
    var baseInitial = Number(gallery.dataset.initial) || 6;
    var filter = 'all';
    var expanded = false;

    // Az első (nagy) kép 2×2 helyet foglal: 3 oszlopban 6, 2 oszlopban 5 kép ad teli sorokat.
    var initial = function () { return wideGrid.matches ? baseInitial : baseInitial - 1; };
    var matching = function () {
      return cells.filter(function (c) { return filter === 'all' || c.dataset.cat === filter; });
    };

    function render(animate) {
      var list = matching();
      var limit = expanded ? list.length : Math.min(initial(), list.length);
      var shown = list.slice(0, limit);
      var n = 0;
      cells.forEach(function (c) {
        var on = shown.indexOf(c) !== -1;
        var wasHidden = c.hidden;
        c.hidden = !on;
        c.classList.toggle('is-feature', on && c === shown[0]);
        var im = $('img', c);
        if (im && im.srcset) im.sizes = c === shown[0] ? FEATURE_SIZES : CELL_SIZES;
        c.classList.remove('is-entering');
        if (on && animate && (wasHidden || animate === 'all') && !reduceMotion.matches) {
          c.style.setProperty('--i', Math.min(n++, 6));
          void c.offsetWidth;
          c.classList.add('is-entering');
        }
      });
      grid.classList.add('is-custom');
      if (more) {
        more.hidden = list.length <= initial();
        status.textContent = expanded ? 'Mind a ' + list.length + ' kép látható.' : list.length + ' képből ' + shown.length + ' látható.';
        toggle.textContent = expanded ? 'Kevesebb kép' : 'Összes kép megtekintése (' + list.length + ')';
        toggle.setAttribute('aria-expanded', String(expanded));
      }
    }

    // Előtöltés: amint a látogató a szűrőre vagy az „összes kép" gombra mutat (vagy rákoppint),
    // a hamarosan megjelenő képek letöltése már indul – kattintáskor így azonnal ott vannak.
    function warm(list) {
      list.forEach(function (c, i) {
        var im = $('img', c);
        if (!im || im.complete || im.loading === 'eager') return;
        if (im.srcset) im.sizes = i === 0 ? FEATURE_SIZES : CELL_SIZES;
        im.loading = 'eager';
      });
    }
    function onIntent(el, fn) {
      ['pointerenter', 'focus', 'touchstart'].forEach(function (type) {
        el.addEventListener(type, fn, { passive: true });
      });
    }
    chips.forEach(function (chip) {
      onIntent(chip, function () {
        var f = chip.dataset.filter;
        if (f === filter) return;
        warm(cells.filter(function (c) { return f === 'all' || c.dataset.cat === f; }).slice(0, initial()));
      });
    });
    // Az „összes kép" gombnál csak az első pár sort töltjük elő; a többi görgetéskor érkezik.
    if (toggle) onIntent(toggle, function () { if (!expanded) warm(matching().slice(0, initial() + 9)); });

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        if (chip.dataset.filter === filter) return;
        filter = chip.dataset.filter;
        expanded = false;
        chips.forEach(function (c) {
          var on = c === chip;
          c.classList.toggle('is-active', on);
          c.setAttribute('aria-pressed', String(on));
        });
        render('all');
      });
    });
    if (toggle) {
      toggle.addEventListener('click', function () {
        expanded = !expanded;
        render(true);
        if (!expanded) gallery.scrollIntoView({ block: 'start', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      });
    }
    wideGrid.addEventListener('change', function () { render(false); });

    // Nagyítás: a képnézegető az éppen kiválasztott kategória összes képét lapozza.
    grid.addEventListener('click', function (e) {
      var a = e.target.closest('.g-item');
      if (!a || !lightbox || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      var list = matching().map(function (c) { return $('.g-item', c); });
      lightbox.open(list, Math.max(0, list.indexOf(a)), a);
    });

    render(false);
    gallery.classList.add('is-ready');
  });

  /* ----------------------------------------------------------------------------
   * 9) Ajánlatkérő űrlap: mezőnkénti ellenőrzés gépelés közben, küldés oldalújratöltés nélkül
   * -------------------------------------------------------------------------- */
  var SERVICE_KEY = 'nv-szolgaltatas';
  // Aloldalról érkezve az űrlapon előre kiválasztjuk az adott szolgáltatást.
  if (doc.body.dataset.service) {
    doc.addEventListener('click', function (e) {
      var a = e.target.closest('a[href$="#ajanlatkeres"]');
      if (!a) return;
      try { sessionStorage.setItem(SERVICE_KEY, doc.body.dataset.service); } catch (err) { /* privát mód */ }
    });
  }

  var form = $('[data-inquiry-form]');
  if (form && window.fetch) {
    /* A mezőszabályok (fieldError, formatPhone, suggestEmail, LIMITS) a közös
     * src/shared/validation.mjs fájlból kerülnek ide a build során – a szerver
     * ugyanezekkel a szabályokkal ellenőriz még egyszer. */
    /* @include validation */

    var FIELDS = ['nev', 'telefon', 'email', 'helyszin', 'uzenet', 'adatkezeles'];
    var loadedAt = Date.now();
    var alertBox = $('[data-form-alert]', form);
    var successBox = $('[data-form-success]', form);
    var submitBtn = $('.form-submit', form);
    var suggestBox = $('[data-suggest]', form);
    var requestId = null;
    var tried = false;
    form.noValidate = true; // a böngésző buborékai helyett a saját, magyar nyelvű üzeneteinket mutatjuk

    var wrapOf = function (name) { return $('[data-field="' + name + '"]', form); };
    var isFilled = function (el) { return el.type === 'checkbox' ? el.checked : el.value.trim() !== ''; };

    /* Egy mező állapota: hibás (piros keret + üzenet), rendben (zöld pipa) vagy semleges. */
    function setState(name, message, valid) {
      var wrap = wrapOf(name);
      var el = form.elements[name];
      if (!wrap || !el) return;
      var box = $('.field-error', wrap);
      var hint = $('.field-hint', wrap);
      wrap.classList.toggle('is-invalid', !!message);
      wrap.classList.toggle('is-valid', !message && !!valid);
      if (box.textContent !== (message || '')) box.textContent = message || '';
      box.hidden = !message;
      if (message) el.setAttribute('aria-invalid', 'true');
      else el.removeAttribute('aria-invalid');
      var ids = [];
      if (hint) ids.push(hint.id);
      if (message) ids.push(box.id);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    }
    /* Teljes ellenőrzés: hibát is mutat. Igazat ad vissza, ha a mező rendben van. */
    function check(name) {
      var el = form.elements[name];
      if (!el) return true;
      var message = fieldError(name, el.value, el.checked);
      setState(name, message, isFilled(el));
      if (name === 'email') suggest();
      return !message;
    }
    /* Gépelés közben: a jó értéket azonnal visszaigazoljuk, hibát viszont csak akkor
     * mutatunk, ha a mező már hibásnak volt jelölve (nem „kiabálunk” az első betűnél). */
    function checkQuietly(name) {
      var el = form.elements[name];
      var wrap = wrapOf(name);
      var message = fieldError(name, el.value, el.checked);
      if (!message) setState(name, '', isFilled(el));
      else if (wrap.classList.contains('is-invalid')) setState(name, message, false);
      else wrap.classList.remove('is-valid');
      if (name === 'email') suggest();
    }

    /* E-mail-elírás (pl. gmail.con) esetén egy kattintással elfogadható javítás. */
    function suggest() {
      if (!suggestBox) return;
      var el = form.elements.email;
      var fix = suggestEmail(el.value);
      suggestBox.textContent = '';
      suggestBox.hidden = !fix;
      if (!fix) return;
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.textContent = fix;
      btn.addEventListener('click', function () {
        el.value = fix;
        check('email');
        el.focus();
      });
      suggestBox.appendChild(doc.createTextNode('Erre gondolt: '));
      suggestBox.appendChild(btn);
      suggestBox.appendChild(doc.createTextNode('?'));
    }

    /* Karakterszámláló az üzenet alatt. */
    $$('[data-count-for]', form).forEach(function (out) {
      var el = form.elements[out.getAttribute('data-count-for')];
      var max = Number(el.getAttribute('maxlength')) || LIMITS.uzenet;
      var update = function () {
        var n = el.value.length;
        out.textContent = n + ' / ' + max;
        out.classList.toggle('is-near', n >= max * 0.95);
      };
      el.addEventListener('input', update);
      update();
    });

    function showAlert(text, withPhone) {
      alertBox.textContent = '';
      if (!text) { alertBox.hidden = true; return; }
      alertBox.appendChild(doc.createTextNode(text));
      if (withPhone && callBar) {
        var a = doc.createElement('a');
        a.href = callBar.getAttribute('href');
        a.textContent = callBar.textContent.replace(/^\s*Hívás:\s*/, '').trim();
        alertBox.appendChild(doc.createTextNode(' '));
        alertBox.appendChild(a);
      }
      alertBox.hidden = false;
    }

    try {
      var preset = sessionStorage.getItem(SERVICE_KEY);
      if (preset && form.elements.szolgaltatas) {
        form.elements.szolgaltatas.value = preset;
        sessionStorage.removeItem(SERVICE_KEY);
      }
    } catch (err) { /* privát mód */ }

    FIELDS.forEach(function (name) {
      var el = form.elements[name];
      if (!el) return;
      if (el.type === 'checkbox') {
        el.addEventListener('change', function () { check(name); });
        return;
      }
      // A mezőből kilépve teljes ellenőrzés (az üresen hagyott mezőt csak küldési kísérlet után jelezzük).
      el.addEventListener('blur', function () {
        if (name === 'telefon' && !fieldError(name, el.value)) el.value = formatPhone(el.value);
        if (tried || isFilled(el) || wrapOf(name).classList.contains('is-invalid')) check(name);
      });
      el.addEventListener('input', function () { checkQuietly(name); });
    });
    // A választólista nem kötelező: ha van kiválasztott érték, azt is visszaigazoljuk.
    var serviceSelect = form.elements.szolgaltatas;
    if (serviceSelect) {
      var markSelect = function () { wrapOf('szolgaltatas').classList.toggle('is-valid', !!serviceSelect.value); };
      serviceSelect.addEventListener('change', markSelect);
      markSelect();
    }
    // A böngésző által előre kitöltött mezők (automatikus kitöltés) rögtön megkapják az állapotukat.
    setTimeout(function () {
      FIELDS.forEach(function (name) {
        var el = form.elements[name];
        if (el && el.type !== 'checkbox' && isFilled(el)) checkQuietly(name);
      });
    }, 600);

    // Gépelés közben a rögzített hívássáv ne takarja az űrlapot.
    form.addEventListener('focusin', function () { root.classList.add('is-typing'); });
    form.addEventListener('focusout', function () { root.classList.remove('is-typing'); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.classList.contains('is-sending')) return;
      tried = true;
      showAlert('');
      var invalid = FIELDS.filter(function (name) { return !check(name); });
      if (invalid.length) {
        showAlert(invalid.length === 1 ? 'Még egy mezőt javítani kell – pirossal jelöltük.' : 'Még ' + invalid.length + ' mezőt javítani kell – pirossal jelöltük őket.');
        form.classList.remove('is-shaking');
        void form.offsetWidth;
        form.classList.add('is-shaking');
        setTimeout(function () { form.classList.remove('is-shaking'); }, 500);
        form.elements[invalid[0]].focus();
        return;
      }

      var payload = { t: Date.now() - loadedAt };
      new FormData(form).forEach(function (value, key) { if (typeof value === 'string') payload[key] = value; });
      // Ugyanaz az azonosító megy újrapróbálkozáskor is, így a levél nem megy ki kétszer.
      requestId = requestId || (window.crypto && crypto.randomUUID ? crypto.randomUUID() : 'nv-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10));
      payload.id = requestId;

      var ctrl = 'AbortController' in window ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 20000);
      form.classList.add('is-sending');
      submitBtn.setAttribute('aria-busy', 'true');

      fetch(form.action, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify(payload),
        signal: ctrl ? ctrl.signal : undefined
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (body) { return { res: res, body: body }; });
        })
        .then(function (r) {
          if (r.res.ok && r.body.ok) {
            requestId = null;
            form.classList.add('is-done');
            successBox.hidden = false;
            successBox.focus({ preventScroll: true });
            form.scrollIntoView({ block: 'center', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
            return;
          }
          // A szerver is ellenőriz: ha ott akad fenn valami, mezőnként megmutatjuk.
          if (r.res.status === 422 && r.body.fields) {
            var names = Object.keys(r.body.fields);
            names.forEach(function (name) { setState(name, r.body.fields[name], false); });
            showAlert(names.length === 1 ? 'Még egy mezőt javítani kell – pirossal jelöltük.' : 'Még ' + names.length + ' mezőt javítani kell – pirossal jelöltük őket.');
            if (names.length && form.elements[names[0]]) form.elements[names[0]].focus();
            return;
          }
          throw new Error('send_failed');
        })
        .catch(function () {
          showAlert('Az üzenetet most nem sikerült elküldeni. Kérjük, próbálja meg újra, vagy hívjon minket:', true);
        })
        .then(function () {
          clearTimeout(timer);
          form.classList.remove('is-sending');
          submitBtn.removeAttribute('aria-busy');
        });
    });
  }

  /* ----------------------------------------------------------------------------
   * 10) E-mail-előnézet: a keretek magassága a levél hosszához igazodik
   * -------------------------------------------------------------------------- */
  $$('[data-mail-frame]').forEach(function (frame) {
    var fit = function () {
      try {
        var d = frame.contentDocument;
        if (d && d.documentElement) frame.style.height = d.documentElement.scrollHeight + 'px';
      } catch (err) { /* más eredetű tartalom – marad az alapmagasság */ }
    };
    frame.addEventListener('load', function () { fit(); setTimeout(fit, 400); });
    window.addEventListener('resize', fit);
    fit();
  });
})();
