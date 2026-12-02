/* ==========================================================================
   wireframe.js — shared interaction behaviour for the Carers UK prototypes.

   Everything is driven by ids and data attributes on the pages, so no page
   carries its own script. Every pattern is keyboard-operable and closes with
   Escape. Content comes from data.js; search lives in search.js.
   ========================================================================== */

(function () {
  'use strict';

  var D = window.CUK || {};

  /* --- Small helpers ---------------------------------------------------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function num(n) { return Math.round(n).toLocaleString('en-GB'); }
  function store(key, val) {
    try {
      if (val === undefined) return JSON.parse(window.sessionStorage.getItem(key) || 'null');
      window.sessionStorage.setItem(key, JSON.stringify(val));
    } catch (e) { /* private mode */ }
    return null;
  }
  /* Query parameters carry context between pages (?s=, ?who=). Some hosts
     strip the query string, so the last clicked link's query is kept too. */
  function currentFile() { return (window.location.pathname.split('/').pop() || 'index.html'); }
  function param(name) {
    var v = null;
    try { v = new URLSearchParams(window.location.search).get(name); } catch (e) { v = null; }
    if (v) return v;
    if (window.location.search) return null;
    var saved = store('cuk-q');
    if (saved && saved.file === currentFile()) {
      try { return new URLSearchParams(saved.q).get(name); } catch (e) { return null; }
    }
    return null;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (href.indexOf('?') !== -1) store('cuk-q', { file: href.split('?')[0].split('/').pop(), q: href.split('?')[1].split('#')[0] });
    else if (href.charAt(0) !== '#') { try { window.sessionStorage.removeItem('cuk-q'); } catch (err) { /* private mode */ } }
  }, true);
  function pageHref(file) { return (/\/pages\//.test(window.location.pathname) ? '' : 'pages/') + file; }

  var toastTimer = null;
  function toast(msg) {
    var t = $('#wf-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'wf-toast';
      t.className = 'toast';
      t.setAttribute('role', 'status');
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { t.hidden = true; }, 2600);
  }
  function reference(prefix) { return prefix + '-' + String(Math.floor(1000 + Math.random() * 9000)); }
  function pressOne(group, btn) {
    $all('button', group).forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
  }

  function initAccordions() {
    $all('.accordion-title').forEach(function (title) {
      title.setAttribute('aria-expanded', title.closest('.accordion-item').classList.contains('open') ? 'true' : 'false');
      title.addEventListener('click', function () {
        var item = title.closest('.accordion-item');
        var willOpen = !item.classList.contains('open');
        item.classList.toggle('open', willOpen);
        title.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      });
    });
  }

  /* --- Tabs ------------------------------------------------------------------
     <button class="tab" data-tab="panel-id">; a #hash matching a panel id
     opens that tab on load. */
  function activateTab(tab) {
    var group = tab.closest('.tabs');
    $all('.tab', group).forEach(function (t) { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');
    var target = document.getElementById(tab.getAttribute('data-tab'));
    if (!target) return;
    $all('.tab-panel', target.parentElement).forEach(function (p) { if (p.parentElement === target.parentElement) p.classList.remove('active'); });
    target.classList.add('active');
  }
  function initTabs() {
    $all('.tabs').forEach(function (group) {
      group.setAttribute('role', 'tablist');
      $all('.tab', group).forEach(function (tab) {
        tab.setAttribute('role', 'tab');
        tab.addEventListener('click', function () { activateTab(tab); });
      });
    });
    var hash = window.location.hash.replace('#', '');
    if (hash) {
      var t = $('.tab[data-tab="' + hash + '"]');
      if (t) activateTab(t);
    }
    $all('[data-open-tab]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var t = $('.tab[data-tab="' + a.getAttribute('data-open-tab') + '"]');
        if (!t) return;
        e.preventDefault();
        activateTab(t);
        t.scrollIntoView({ block: 'start' });
      });
    });
  }

  /* --- Modals ------------------------------------------------------------- */
  var lastFocus = null;
  function openModal(id) {
    var modal = document.getElementById(id);
    if (!modal) return;
    lastFocus = document.activeElement;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    var panel = $('.wf-modal-panel', modal);
    if (panel) { panel.setAttribute('tabindex', '-1'); panel.focus(); }
  }
  function closeModal(modal) {
    modal.classList.remove('open');
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function initModals() {
    document.addEventListener('click', function (ev) {
      var trigger = ev.target.closest && ev.target.closest('[data-modal-open]');
      if (trigger) { ev.preventDefault(); openModal(trigger.getAttribute('data-modal-open')); return; }
      var m = ev.target.closest && ev.target.closest('.wf-modal');
      if (m && (ev.target === m || ev.target.classList.contains('wf-modal-close'))) closeModal(m);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      $all('.wf-modal.open').forEach(closeModal);
    });
  }

  /* --- Notes switch (R02) ------------------------------------------------
     Shows or hides the proposal panel and the numbered annotations. Off by
     default; remembered for the session so it carries between prototypes. */
  function initNotes() {
    var hidden = true;
    try { hidden = window.sessionStorage.getItem('cuk-notes') !== 'on'; } catch (e) { /* private mode */ }
    var toggles = $all('[data-notes-toggle]');
    if (!$('.wf-note, .proposal')) {
      toggles.forEach(function (t) { t.hidden = true; });
      return;
    }
    function apply() {
      document.body.classList.toggle('wf-notes-hidden', hidden);
      toggles.forEach(function (t) {
        t.setAttribute('aria-checked', hidden ? 'false' : 'true');
        var l = $('.notes-label', t);
        if (l) l.textContent = hidden ? 'Notes off' : 'Notes on';
      });
    }
    toggles.forEach(function (t) {
      t.addEventListener('click', function () {
        hidden = !hidden;
        try { window.sessionStorage.setItem('cuk-notes', hidden ? 'off' : 'on'); } catch (e) { /* private mode */ }
        apply();
        if (!hidden) {
          var panel = $('.proposal');
          if (panel && panel.getBoundingClientRect().top < 0) panel.scrollIntoView({ block: 'start' });
        }
      });
    });
    apply();
  }

  /* --- Prototype navigator and pager (R01, R03) ------------------------- */
  function initProtoNav() {
    var file = currentFile().replace('.html', '') || 'index';
    /* Two tabs (R08): the five concepts and the quick wins. The pager stays
       inside the current tab. */
    var tab = (file === 'quick-wins' || /^qw-/.test(file)) ? 'qw' : 'big';
    $all('[data-tab-link]').forEach(function (a) {
      if (a.getAttribute('data-tab-link') === tab) a.setAttribute('aria-current', 'true');
    });
    $all('nav[data-set]').forEach(function (n) { n.hidden = n.getAttribute('data-set') !== tab; });
    var set = $('nav[data-set="' + tab + '"]');
    if (!set) return;
    var links;
    if (tab === 'qw') {
      links = [$('.proto-links a[data-proto]', set)].concat($all('.qw-seq a', set));
      var jump = $('[data-qw-jump]', set);
      if (jump) {
        var html = '<option value="">Choose…</option>';
        $all('.qw-seq a', set).forEach(function (a) {
          var on = a.getAttribute('data-proto') === file;
          if (on) a.setAttribute('aria-current', 'page');
          html += '<option value="' + a.getAttribute('href') + '"' + (on ? ' selected' : '') + '>' + esc(a.textContent.replace(/\s+/g, ' ').trim()) + '</option>';
        });
        jump.innerHTML = html;
        jump.addEventListener('change', function () { if (jump.value) window.location.href = jump.value; });
      }
      var ov = $('.proto-links a[data-proto]', set);
      if (file === 'quick-wins') ov.setAttribute('aria-current', 'page');
      var index = -1;
      links.forEach(function (a, i) { if (a.getAttribute('data-proto') === file) index = i; });
      return buildPager(links, index);
    }
    links = $all('.proto-links a[data-proto]', set);
    var index = -1;
    links.forEach(function (a, i) {
      if (a.getAttribute('data-proto').split(' ').indexOf(file) !== -1) { a.setAttribute('aria-current', 'page'); index = i; }
    });
    var current = $('.proto-links a[aria-current]');
    if (current && window.innerWidth < 1180) {
      var list = current.closest('.proto-links');
      if (list) list.scrollLeft = current.offsetLeft - 16;
    }
    buildPager(links, index);
  }

  function buildPager(links, index) {
    var pager = $('[data-proto-pager]');
    if (!pager || index < 0) return;
    function label(a) { return a.textContent.replace(/\s+/g, ' ').trim(); }
    var html = '';
    if (index > 0) html += '<a class="prev" href="' + links[index - 1].getAttribute('href') + '"><span class="wf-meta">Previous</span>' + esc(label(links[index - 1])) + '</a>';
    if (index < links.length - 1) html += '<a class="next" href="' + links[index + 1].getAttribute('href') + '"><span class="wf-meta">Next</span>' + esc(label(links[index + 1])) + '</a>';
    pager.innerHTML = html;
  }

  function initHeaderHeight() {
    var header = $('.site-header');
    if (!header) return;
    function set() { document.documentElement.style.setProperty('--header-h', header.offsetHeight + 'px'); }
    set();
    window.addEventListener('resize', set);
  }

  /* --- Shortlist (R19, R26) ------------------------------------------------ */

  /* --- Forms ------------------------------------------------------------ */
  function validate(form) {
    var ok = true;
    var first = null;
    $all('[required]', form).forEach(function (inp) {
      var field = inp.closest('.field') || inp.closest('fieldset') || inp.parentElement;
      var err = $('.field-error', field);
      var valid = inp.type === 'checkbox' ? inp.checked : inp.value.trim() !== '';
      if (valid && inp.type === 'email') valid = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(inp.value.trim());
      if (valid && inp.type === 'tel') valid = inp.value.replace(/[^\d]/g, '').length >= 10;
      field.classList.toggle('has-error', !valid);
      inp.setAttribute('aria-invalid', valid ? 'false' : 'true');
      if (!valid) {
        if (!err) { err = document.createElement('p'); err.className = 'field-error'; field.appendChild(err); }
        err.id = (inp.id || 'f') + '-err';
        inp.setAttribute('aria-describedby', err.id);
        err.textContent = inp.getAttribute('data-error') || 'Please complete this field.';
        ok = false;
        if (!first) first = inp;
      } else if (err) err.remove();
    });
    if (first) first.focus();
    return ok;
  }
  /* Forms with data-confirm="id" validate, then swap themselves for the
     confirmation panel and give it a reference number. */
  function initForms() {
    $all('form[data-confirm]').forEach(function (form) {
      form.setAttribute('novalidate', '');
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!validate(form)) return;
        var conf = document.getElementById(form.getAttribute('data-confirm'));
        $all('[data-ref]', conf).forEach(function (r) { r.textContent = reference(r.getAttribute('data-ref')); });
        $all('[data-echo]', conf).forEach(function (el) { var src = document.getElementById(el.getAttribute('data-echo')); if (src && src.value) el.textContent = src.value; });
        form.hidden = true;
        conf.hidden = false;
        conf.setAttribute('tabindex', '-1');
        conf.focus();
      });
    });
    $all('[data-reset-form]').forEach(function (b) {
      b.addEventListener('click', function () {
        var form = document.getElementById(b.getAttribute('data-reset-form'));
        form.reset();
        form.hidden = false;
        b.closest('[hidden], .confirm').hidden = true;
      });
    });
  }


  /* ==========================================================================
     Prototype 1 — Am I a carer? (R10–R16)
     ========================================================================== */
  function initChecker() {
    var root = $('[data-checker]');
    if (!root) return;
    var CK = D.CHECKER;
    var ans = { who: null, why: [], tasks: [], hours: null, life: null, nation: 'England' };
    var mode = 'me';
    var step = 1;

    /* Choices are buttons: single-choice groups act as radios, others as
       checkboxes, both with aria state. */
    $all('[data-options]').forEach(function (box) {
      var key = box.getAttribute('data-options');
      var single = box.hasAttribute('data-single');
      box.setAttribute('role', single ? 'radiogroup' : 'group');
      box.innerHTML = CK[key].map(function (o) {
        return '<button type="button" class="choice" role="' + (single ? 'radio' : 'checkbox') + '" aria-checked="false" data-v="' + o[0] + '">' + esc(o[1]) + '</button>';
      }).join('');
      box.addEventListener('click', function (e) {
        var b = e.target.closest('.choice');
        if (!b) return;
        var v = b.getAttribute('data-v');
        if (single) {
          ans[key] = v;
          $all('.choice', box).forEach(function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
        } else {
          var on = b.getAttribute('aria-checked') !== 'true';
          b.setAttribute('aria-checked', on ? 'true' : 'false');
          ans[key] = on ? ans[key].concat([v]) : ans[key].filter(function (x) { return x !== v; });
          if (key === 'tasks') $('[data-task-count]').textContent = ans.tasks.length;
        }
        $('[data-step-error]').hidden = true;
      });
    });
    var nat = $('[data-nation]');
    nat.innerHTML = CK.nations.map(function (n) { return '<button type="button" aria-pressed="' + (n === ans.nation) + '" data-v="' + n + '">' + n + '</button>'; }).join('');
    nat.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; ans.nation = b.getAttribute('data-v'); pressOne(nat, b); });

    /* Arriving from a situation page pre-answers a question (R16) */
    function preset(key, v) {
      if (!v) return;
      var b = $('[data-options="' + key + '"] .choice[data-v="' + v + '"]');
      if (b) b.click();
    }
    preset('who', param('who'));
    preset('why', param('why'));
    preset('life', param('life'));

    function setMode(m) {
      mode = m;
      $all('[data-for]', root).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-for') === m ? 'true' : 'false'); });
      $all('[data-q]').forEach(function (h) { h.textContent = h.getAttribute('data-q').split('|')[m === 'me' ? 0 : 1]; });
      $('[data-who-title]').textContent = m === 'me' ? 'Do you look after someone?' : 'Does someone you know look after someone?';
    }
    $all('[data-for]', root).forEach(function (b) { b.addEventListener('click', function () { setMode(b.getAttribute('data-for')); }); });
    if (param('for') === 'them') setMode('them');

    function show(n) {
      step = n;
      $all('.checker-step').forEach(function (s) { s.hidden = Number(s.getAttribute('data-step')) !== n; });
      $all('[data-step-label]').forEach(function (li) {
        var k = Number(li.getAttribute('data-step-label'));
        li.classList.toggle('done', k < n);
        if (k === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      });
      $('[data-step-back]').hidden = n === 1;
      $('[data-step-next]').textContent = n === 5 ? 'See my result' : 'Next';
      var h = $('.checker-step[data-step="' + n + '"] h2');
      if (h && n > 1) { h.setAttribute('tabindex', '-1'); h.focus(); }
    }
    function valid() {
      if (step === 1) return !!ans.who;
      if (step === 4) return !!ans.hours;
      if (step === 5) return !!ans.life;
      return true;
    }
    $('[data-step-next]').addEventListener('click', function () {
      if (!valid()) { $('[data-step-error]').hidden = false; return; }
      if (step < 5) show(step + 1); else result();
    });
    $('[data-step-back]').addEventListener('click', function () { if (step > 1) show(step - 1); });
    $('[data-restart]').addEventListener('click', function () { window.location.reload(); });
    $('[data-print]').addEventListener('click', function () { window.print(); });

    function label(key, v) { for (var i = 0; i < CK[key].length; i++) if (CK[key][i][0] === v) return CK[key][i][1]; return v; }
    var WHO_SHORT = { parent: 'your parent', partner: 'your partner', child: 'your child', relative: 'your relative', friend: 'your friend or neighbour', several: 'the people you help' };
    var HOURS_SHORT = { under5: 'less than 5 hours', '5to19': '5 to 19 hours', '20to34': '20 to 34 hours', '35plus': '35 hours or more', varies: 'a varying amount of time' };

    function result() {
      var me = mode === 'me';
      var you = me ? 'you' : 'they', your = me ? 'your' : 'their', You = me ? 'You' : 'They';
      var n = ans.nation, scot = n === 'Scotland', ni = n === 'Northern Ireland';
      var caring = ans.tasks.length > 0;
      $('[data-verdict]').textContent = caring ? (me ? 'It sounds like you\'re a carer' : 'It sounds like they\'re a carer') : (me ? 'You may not be caring right now' : 'They may not be caring right now');
      $('[data-verdict-text]').textContent = caring
        ? You + ' help ' + (me ? WHO_SHORT[ans.who] : WHO_SHORT[ans.who].replace('your', 'their')) + ' with ' + ans.tasks.length + (ans.tasks.length === 1 ? ' thing' : ' things') + ', for ' + HOURS_SHORT[ans.hours] + ' a week. That\'s caring, even if ' + you + '\'ve never called it that. ' + You + ' don\'t have to live with them or help every day.'
        : 'From these answers ' + you + ' aren\'t giving regular help at the moment. If that changes, even a little, come back: caring often starts small.';
      $('[data-summary]').textContent = 'Based on: ' + label('who', ans.who) + ' · ' + (ans.why.length ? ans.why.map(function (w) { return label('why', w); }).join(', ') : 'reason not given') + ' · ' + label('hours', ans.hours) + ' · ' + n;

      var r = [];
      r.push([scot ? 'An adult carer support plan' : 'A carer\'s assessment', scot ? 'The council looks at what would help ' + you + ' as a carer and agrees a plan.' : 'The council looks at what would make caring easier for ' + you + ', whatever the hours.', 'Your rights as a carer']);
      r.push(['Being recorded as a carer by ' + your + ' GP', 'Ask the practice to note it. It can mean a health check, more flexible appointments and a free flu jab.', 'Talking to your GP']);
      if (ans.hours === '35plus' || ans.hours === 'varies') {
        r.push([scot ? 'Carer Support Payment' : 'Carer\'s Allowance', You + ' may be able to get it if ' + you + ' care for 35 hours or more a week and the person gets certain disability benefits. There\'s an earnings limit if ' + you + ' work.', scot ? 'Carer Support Payment' : 'Carer\'s Allowance']);
      } else {
        r.push(['A benefits check', 'Carer\'s benefits usually need 35 hours a week, but a benefits check may still find help for ' + you + ' or the person ' + you + ' care for.', 'Benefits calculator']);
      }
      if (ans.life === 'work') {
        if (!ni) r.push(['Carer\'s Leave and flexible working', 'Up to a week\'s unpaid leave a year to care, and the right to ask for flexible working from day one.', 'Your rights in work']);
        else r.push(['Flexible working', 'The right to ask ' + your + ' employer for flexible working. Rules in Northern Ireland differ from the rest of the UK.', 'Your rights in work']);
      }
      if (ans.life === 'study') r.push(['Support while studying', 'Schools, colleges and universities can make allowances for young and student carers. Tell someone ' + you + ' trust there.', 'Young carers']);
      if (ans.why.indexOf('hospital') >= 0) r.push(['A say when they leave hospital', You + ' should be consulted before someone ' + you + ' care for is discharged.', 'Coming out of hospital']);
      if (ans.why.indexOf('memory') >= 0) r.push(['Planning ahead', 'Power of attorney lets ' + you + ' manage money and decisions if they can\'t.', 'Managing someone\'s affairs']);
      if (['20to34', '35plus', 'varies'].indexOf(ans.hours) >= 0) r.push(['A break', 'Breaks and replacement care can be part of ' + your + ' assessment.', 'Taking a break']);
      $('[data-rights]').innerHTML = r.map(function (x) {
        return '<article class="right-card"><h4>' + esc(x[0]) + '</h4><p>' + esc(x[1]) + '</p><a href="#">' + esc(x[2]) + '</a></article>';
      }).join('');

      var steps = [
        ['Tell ' + your + ' GP practice', me ? 'Ask them to record you as a carer.' : 'They can ask to be recorded as a carer.'],
        [scot ? 'Ask for an adult carer support plan' : 'Ask for a carer\'s assessment', 'Contact ' + your + ' local council. It\'s free.'],
        (ans.hours === '35plus' || ans.hours === 'varies') ? ['Check ' + your + ' money', 'Use our benefits calculator.'] : ['Join Carers UK, free', 'Advice, news and other carers to talk to.']
      ];
      $('[data-steps]').innerHTML = steps.map(function (s) { return '<li><div><b>' + esc(s[0]) + '</b><p class="small">' + esc(s[1]) + '</p></div></li>'; }).join('');
      $('[data-share-them]').hidden = me || !caring;

      $('[data-checker-form]').hidden = true;
      $('.stepper', root).hidden = true;
      $('.checker-for', root).hidden = true;
      var res = $('[data-result]');
      res.hidden = false;
      res.focus();
      window.scrollTo(0, res.getBoundingClientRect().top + window.pageYOffset - 140);
    }
    show(1);
  }

  /* ==========================================================================
     Prototype 2 — Start where you are (R20–R24)
     ========================================================================== */
  function sitById(id) { for (var i = 0; i < D.SITUATIONS.length; i++) if (D.SITUATIONS[i].id === id) return D.SITUATIONS[i]; return D.SITUATIONS[0]; }
  function initHome() {
    var tiles = $('[data-situation-tiles]');
    if (!tiles) return;
    tiles.innerHTML = D.SITUATIONS.map(function (s) {
      return '<li><a class="sit-tile" href="situation.html?s=' + s.id + '"><span class="wf-placeholder" data-photo="sit-' + s.id + '">' + esc(s.short) + '</span><b>' + esc(s.label) + '</b></a></li>';
    }).join('');
  }
  function initSituation() {
    var pick = $('[data-sit-pick]');
    if (!pick) return;
    var s = sitById(param('s') || 'parent');
    pick.innerHTML = D.SITUATIONS.map(function (x) { return '<option value="' + x.id + '"' + (x.id === s.id ? ' selected' : '') + '>' + esc(x.label) + '</option>'; }).join('');
    pick.addEventListener('change', function () { window.location.href = 'situation.html?s=' + pick.value; });
    $('[data-sit-short]').textContent = s.short;
    $('[data-sit-label]').textContent = s.label;
    $('[data-sit-intro]').textContent = s.intro;
    document.title = s.label + ' – Carers UK prototype 2';
    $('[data-sit-signs]').innerHTML = s.signs.map(function (x, i) { return '<li><label class="check"><input type="checkbox" data-sign="' + i + '"> ' + esc(x) + '</label></li>'; }).join('');
    $('[data-sit-steps]').innerHTML = s.steps.map(function (x) { return '<li><div><b><a href="' + x[2] + '">' + esc(x[0]) + '</a></b><p class="small">' + esc(x[1]) + '</p></div></li>'; }).join('');
    $('[data-sit-guides]').innerHTML = s.guides.map(function (g) { return '<li><a href="#">' + esc(g) + '</a></li>'; }).join('');
    $('[data-sit-quote]').textContent = s.story.text;
    $('[data-sit-name]').textContent = s.story.name;
    $('[data-sit-note]').textContent = ' ' + s.story.note;
    var ph = $('.sit-story [data-photo]');
    if (ph) { ph.setAttribute('data-photo', s.story.photo); ph.textContent = s.story.name; }
    var hph = $('.sit-head [data-photo]');
    if (hph) hph.setAttribute('data-photo', 'sit-' + s.id);
    $('[data-sit-others]').innerHTML = D.SITUATIONS.filter(function (x) { return x.id !== s.id; }).map(function (x) { return '<li><a href="situation.html?s=' + x.id + '">' + esc(x.label) + '</a></li>'; }).join('');
    var check = $('[data-sit-check]');
    var first = s.steps[0][2];
    check.setAttribute('href', first);
    $('[data-sit-signs]').addEventListener('change', function () {
      var n = $all('[data-sign]:checked').length;
      $('[data-iy-result]').hidden = n === 0;
      $('[data-iy-text]').textContent = n === 1 ? 'Even one of these, done because someone needs help, means you\'re a carer.' : 'You ticked ' + n + '. If you do these because someone needs help, you\'re a carer, and there\'s support for you.';
    });
  }

  /* ==========================================================================
     Prototype 3 — Help someone recognise it (R30–R36)
     ========================================================================== */
  function initSpot() {
    var text = $('[data-msg-text]');
    if (!text) return;
    var rel = 'friend', noticed = [], edited = false;
    var nb = $('[data-msg-noticed]');
    nb.innerHTML = D.NOTICED.map(function (n) { return '<button type="button" class="chip" aria-pressed="false" data-v="' + n[0] + '">' + esc(n[1].charAt(0).toUpperCase() + n[1].slice(1)) + '</button>'; }).join('');
    var LINK = 'carersuk.org/am-i-a-carer';
    function phrase(id) { for (var i = 0; i < D.NOTICED.length; i++) if (D.NOTICED[i][0] === id) return D.NOTICED[i][1]; return ''; }
    function list(items) { return items.length <= 1 ? items.join('') : items.slice(0, -1).join(', ') + ' and ' + items[items.length - 1]; }
    function compose() {
      if (edited) return;
      var name = $('[data-msg-name]').value.trim();
      var hi = name ? 'Hi ' + name + ',' : 'Hi,';
      var seen = noticed.map(function (id) { return phrase(id).replace(/^goes/, 'go').replace(/^takes/, 'take').replace(/^seems/, 'seem').replace(/^has had/, 'have had').replace(/^often talks/, 'often talk').replace(/^looks/, 'look').replace(/their/g, 'your'); });
      var body;
      if (rel === 'colleague') {
        body = hi + '\n\nI hope you don\'t mind me mentioning it. ' + (seen.length ? 'I know you ' + list(seen) + '. ' : 'I know you do a lot for someone outside work. ') + 'I recently found out that counts as being a carer, and carers have rights at work, like Carer\'s Leave and asking for flexible hours.\n\nThere\'s a two-minute check here if it\'s useful: ' + LINK + '\n\nHappy to chat over a coffee any time.';
      } else {
        var open = rel === 'sibling' ? 'I\'ve been thinking about how much you do for Mum and Dad.' : rel === 'neighbour' ? 'I hope you don\'t mind me saying, but I\'ve noticed how much you do.' : 'I\'ve been meaning to say something.';
        body = hi + '\n\n' + open + ' ' + (seen.length ? 'You ' + list(seen) + ', and that\'s a lot. ' : '') + 'Have you ever thought of yourself as a carer? I hadn\'t either, but it can mean there\'s support you\'re entitled to, like a break, or help at work.\n\nThere\'s a two-minute check here if you\'re curious: ' + LINK + '\n\nNo pressure at all. I\'m here if you want to talk.';
      }
      text.value = body;
    }
    $('[data-msg-rel]').addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b) return; rel = b.getAttribute('data-v'); pressOne($('[data-msg-rel]'), b); compose(); });
    nb.addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      var on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      var v = b.getAttribute('data-v');
      noticed = on ? noticed.concat([v]) : noticed.filter(function (x) { return x !== v; });
      compose();
    });
    $('[data-msg-name]').addEventListener('input', compose);
    text.addEventListener('input', function () { edited = true; });
    $all('[data-send]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        var kind = b.getAttribute('data-send'), msg = text.value;
        if (kind === 'copy') { try { navigator.clipboard.writeText(msg).catch(function () { /* no permission */ }); } catch (err) { /* no clipboard */ } toast('Message copied'); return; }
        e.preventDefault();
        var url = kind === 'wa' ? 'https://wa.me/?text=' + encodeURIComponent(msg) : kind === 'sms' ? 'sms:?&body=' + encodeURIComponent(msg) : 'mailto:?subject=' + encodeURIComponent('Thinking of you') + '&body=' + encodeURIComponent(msg);
        b.setAttribute('href', url);
        toast(kind === 'wa' ? 'Opens WhatsApp with your message' : kind === 'sms' ? 'Opens Messages with your message' : 'Opens your email with your message');
      });
    });
    if (param('from') === 'check') { var c = $('[data-msg-noticed] .chip'); if (c) c.click(); }
    compose();

    /* Professionals */
    var sets = $('[data-settings]');
    sets.innerHTML = D.SETTINGS.map(function (s, i) { return '<button type="button" class="chip" aria-pressed="' + (i === 0) + '" data-v="' + s.id + '">' + esc(s.label) + '</button>'; }).join('');
    function showSetting(id) {
      var s = D.SETTINGS.filter(function (x) { return x.id === id; })[0];
      $('[data-setting-detail]').innerHTML = '<div class="setting-grid"><div class="panel"><h3 class="h4">Ask</h3><ol>' + s.prompts.map(function (p) { return '<li>"' + esc(p) + '"</li>'; }).join('') + '</ol></div><div class="panel"><h3 class="h4">Record</h3><p>' + esc(s.record) + '</p></div><div class="panel"><h3 class="h4">Refer</h3><p>' + esc(s.refer) + '</p></div></div>';
    }
    sets.addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b) return; pressOne(sets, b); showSetting(b.getAttribute('data-v')); $('[data-setting-select]').value = b.getAttribute('data-v'); });
    $('[data-setting-select]').innerHTML = D.SETTINGS.map(function (s) { return '<option value="' + s.id + '">' + esc(s.label) + '</option>'; }).join('');
    showSetting(D.SETTINGS[0].id);
    var pf = $('#pledge-form');
    pf.addEventListener('submit', function () {
      if (!pf.hidden) return;
      var c = $('[data-pledge-count]');
      c.textContent = num(Number(c.textContent.replace(/,/g, '')) + 1);
    });
  }

  /* ==========================================================================
     Prototype 4 — Campaign action centre (R40–R48)
     ========================================================================== */
  var STATUS = { live: 'Live', coming: 'Coming up', ended: 'Finished' };
  function initCampaigns() {
    var grid = $('[data-camp-grid]');
    if (!grid) return;
    var status = 'all', action = null;
    var ab = $('[data-camp-action]');
    ab.innerHTML = Object.keys(D.ACTION_LABELS).map(function (k) { return '<button type="button" class="chip" aria-pressed="false" data-v="' + k + '">' + esc(D.ACTION_LABELS[k]) + '</button>'; }).join('');
    $('[data-total-actions]').textContent = num(D.CAMPAIGNS.reduce(function (a, c) { return a + c.count; }, 0));
    $('[data-live-count]').textContent = D.CAMPAIGNS.filter(function (c) { return c.status === 'live'; }).length;
    function render() {
      var list = D.CAMPAIGNS.filter(function (c) { return (status === 'all' || c.status === status) && (!action || c.actions.indexOf(action) >= 0); });
      $('[data-camp-count]').textContent = list.length + (list.length === 1 ? ' campaign' : ' campaigns');
      grid.innerHTML = list.length ? list.map(function (c) {
        var href = c.id === 'health-bill' ? 'campaign.html' : c.id === 'crd' ? 'carers-rights-day.html' : '#';
        return '<li class="camp-card status-' + c.status + '"><div class="wf-placeholder ratio-16-9" data-photo="camp-' + c.id + '">' + esc(c.title) + '</div><div class="camp-body">' +
          '<p class="camp-status"><span class="badge' + (c.status === 'live' ? ' solid' : c.status === 'coming' ? '' : ' dashed') + '">' + STATUS[c.status] + '</span> <span class="small">' + esc(c.stage) + '</span></p>' +
          '<h3><a href="' + href + '">' + esc(c.title) + '</a></h3><p>' + esc(c.line) + '</p>' +
          '<ul class="act-tags">' + c.actions.map(function (a) { return '<li' + (a === action ? ' class="on"' : '') + '>' + esc(D.ACTION_LABELS[a]) + '</li>'; }).join('') + '</ul>' +
          (c.count ? '<p class="small"><b>' + num(c.count) + '</b> actions taken</p>' : '') +
          '<a class="btn btn-sm" href="' + href + '">' + (c.status === 'ended' ? 'See what happened' : c.status === 'coming' ? 'Find out more' : 'Take action') + '</a></div></li>';
      }).join('') : '<li class="empty-state">No campaigns match. <button type="button" class="btn-link" data-camp-reset>Show all</button></li>';
    }
    $('[data-camp-status]').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; status = b.getAttribute('data-v'); pressOne($('[data-camp-status]'), b); render(); });
    ab.addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      var v = b.getAttribute('data-v');
      action = action === v ? null : v;
      $all('.chip', ab).forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-v') === action ? 'true' : 'false'); });
      render();
    });
    grid.addEventListener('click', function (e) {
      if (!e.target.closest('[data-camp-reset]')) return;
      status = 'all'; action = null;
      pressOne($('[data-camp-status]'), $('[data-camp-status] button'));
      $all('.chip', ab).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      render();
    });
    render();
  }

  function initCampaign() {
    var tr = $('[data-tracker]');
    if (!tr) return;
    tr.innerHTML = D.BILL_STAGES.map(function (s) { return '<li class="' + s[1] + '"' + (s[1] === 'now' ? ' aria-current="step"' : '') + '><span>' + esc(s[0]) + '</span>' + (s[1] === 'now' ? '<small>Next: we need MPs\' support</small>' : '') + '</li>'; }).join('');
    $('[data-asks]').innerHTML = D.ASKS.map(function (a) {
      return '<li class="ask ' + a[1] + '"><span class="badge' + (a[1] === 'won' ? ' solid' : '') + '">' + (a[1] === 'won' ? 'Commitment secured' : 'Still to win') + '</span><div><b>' + esc(a[0]) + '</b><p class="small">' + esc(a[2]) + '</p></div></li>';
    }).join('');
    var sup = $('[data-supporters]');
    sup.innerHTML = D.SUPPORTERS.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');

    /* Email your MP (R45) */
    var mp = null, as = 'carer', letterEdited = false;
    function pane(n) {
      $all('[data-mp-pane]').forEach(function (p) { p.hidden = Number(p.getAttribute('data-mp-pane')) !== n; });
      $all('[data-mp-step]').forEach(function (li) {
        var k = Number(li.getAttribute('data-mp-step'));
        li.classList.toggle('done', k < n);
        if (k === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      });
    }
    function letter() {
      if (letterEdited) return;
      var who = $('[data-mp-you]').value.trim() || '[Your name]';
      var own = $('[data-mp-own]').value.trim();
      var intro = as === 'carer' ? 'I\'m an unpaid carer in ' + mp.constituency + '.' : as === 'former' ? 'I\'ve been an unpaid carer, and I live in ' + mp.constituency + '.' : 'I live in ' + mp.constituency + ' and I support unpaid carers.';
      $('[data-mp-letter]').value = 'Dear [MP name],\n\n' + intro + ' ' + (own ? own + '\n\n' : '\n\n') +
        'The Health Bill is at Report stage. I\'m asking you to support amendments that would give Integrated Care Boards a duty to identify and record unpaid carers, a duty to promote carers\' health and wellbeing, a duty on health bodies to give carers information and advice, and a right to a break for carers.\n\n' +
        'Carers outnumber health staff by around three to one, and their support is worth as much as the NHS budget in England. Yet a third of carers say their GP doesn\'t know they\'re a carer.\n\nPlease will you support these amendments and let me know what you\'ll do?\n\nYours sincerely,\n' + who + '\n' + mp.constituency;
    }
    $('[data-mp-find]').addEventListener('click', function () {
      var raw = $('[data-mp-pc]').value.toUpperCase().replace(/\s+/g, ' ').trim();
      var out = raw.split(' ')[0];
      var hit = D.POSTCODES[out] || D.POSTCODES[out.replace(/\d+[A-Z]*$/, '')] || null;
      var err = $('[data-mp-error]');
      if (!raw) { err.textContent = 'Please enter your postcode.'; err.hidden = false; return; }
      if (!hit) { err.textContent = 'We couldn\'t find that postcode in the sample data. Try SE1, M1, B1, LS1, CF10, EH1 or BT1.'; err.hidden = false; return; }
      err.hidden = true;
      mp = hit;
      $('[data-mp-seat]').textContent = ' MP for ' + hit.constituency + ' (sample)';
      var other = $('[data-mp-other]');
      other.hidden = hit.nation === 'England';
      if (hit.nation !== 'England') $('[data-mp-other-text]').textContent = 'Health is devolved, so the Bill doesn\'t change the NHS in ' + hit.nation + '. You can still ask your MP to support carers in England, or tell your ' + (hit.nation === 'Scotland' ? 'MSP' : hit.nation === 'Wales' ? 'MS' : 'MLA') + ' what you\'d want to see where you live.';
      letter();
      pane(2);
    });
    $('[data-mp-pc]').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); $('[data-mp-find]').click(); } });
    $('[data-mp-as]').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; as = b.getAttribute('data-v'); pressOne($('[data-mp-as]'), b); letter(); });
    $('[data-mp-you]').addEventListener('input', letter);
    $('[data-mp-own]').addEventListener('input', letter);
    $('[data-mp-letter]').addEventListener('input', function () { letterEdited = true; });
    $('[data-mp-back]').addEventListener('click', function () { pane(1); });
    $('[data-mp-send]').addEventListener('click', function () {
      var ok = $('[data-mp-you]').value.trim() && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test($('[data-mp-mail]').value.trim());
      $('[data-mp-send-error]').hidden = !!ok;
      if (!ok) return;
      $('[data-mp-sent]').textContent = 'the MP for ' + mp.constituency;
      bump();
      pane(3);
    });
    function bump() {
      $all('[data-camp-actions]').forEach(function (el) { el.textContent = num(Number(el.textContent.replace(/,/g, '')) + 1); });
      var b2 = $('[data-camp-actions-2]'); if (b2) b2.textContent = $('[data-camp-actions]').textContent;
    }
    $all('[data-share]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        if (b.getAttribute('data-share') === 'copy') { try { navigator.clipboard.writeText(window.location.href).catch(function () { /* no permission */ }); } catch (err) { /* no clipboard */ } toast('Link copied'); return; }
        e.preventDefault();
        toast('Opens WhatsApp with a link to this campaign');
      });
    });
    var of = $('#org-form');
    of.addEventListener('submit', function () {
      if (!of.hidden) return;
      var name = $('[data-org-name]').value.trim();
      var li = document.createElement('li'); li.className = 'new'; li.textContent = name;
      sup.insertBefore(li, sup.firstChild);
      var c = $('[data-org-count]'); c.textContent = num(Number(c.textContent.replace(/,/g, '')) + 1);
      bump();
    });
  }

  /* ==========================================================================
     Prototype 5 — Campaign moments (R50–R56)
     ========================================================================== */
  function initMoments() {
    var sw = $('[data-phase-switch]');
    if (!sw) return;
    var BADGE = { before: 'Thursday 19 November', day: 'Today', after: '19 November 2026' };
    function phase(p) {
      $all('[data-phase]').forEach(function (el) { el.hidden = el.getAttribute('data-phase').split(' ').indexOf(p) < 0; });
      $('[data-phase-badge]').textContent = BADGE[p];
      $('[data-register-title]').textContent = p === 'after' ? 'Tell us what you did' : 'Register your activity';
      document.body.setAttribute('data-current-phase', p);
    }
    sw.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; pressOne(sw, b); phase(b.getAttribute('data-v')); });
    phase('after');

    /* Resources (R52–R53) */
    var types = [];
    D.RESOURCES.forEach(function (r) { if (types.indexOf(r[1]) < 0) types.push(r[1]); });
    var tb = $('[data-rf-type]'), type = null;
    tb.innerHTML = types.map(function (t) { return '<button type="button" class="chip" aria-pressed="false" data-v="' + esc(t) + '">' + esc(t) + '</button>'; }).join('');
    function renderRes() {
      var nat = $('[data-rf="nation"]').value, lang = $('[data-rf="lang"]').value;
      var list = D.RESOURCES.filter(function (r) {
        return (!nat || r[2].indexOf('UK') >= 0 || r[2].indexOf(nat) >= 0) && (!lang || r[3].indexOf(lang) >= 0) && (!type || r[1] === type);
      });
      $('[data-res-count]').textContent = list.length + (list.length === 1 ? ' resource' : ' resources');
      $('[data-res-grid]').innerHTML = list.map(function (r) {
        return '<li class="res-card"><div class="wf-placeholder ratio-4-3">' + esc(r[1]) + ' preview</div><div class="res-body"><h3>' + esc(r[0]) + '</h3><p class="small">' + esc(r[2].join(', ')) + ' · ' + esc(r[3].join(' and ')) + '</p><p class="small muted">' + esc(r[4]) + ' · ' + esc(r[5]) + '</p><div class="row"><button type="button" class="btn btn-sm" data-dl>Download</button><button type="button" class="btn-link small" data-preview>Preview</button></div></div></li>';
      }).join('') || '<li class="empty-state">No resources match.</li>';
    }
    tb.addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      var v = b.getAttribute('data-v');
      type = type === v ? null : v;
      $all('.chip', tb).forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-v') === type ? 'true' : 'false'); });
      renderRes();
    });
    $all('[data-rf]').forEach(function (s) { s.addEventListener('change', renderRes); });
    $('[data-res-grid]').addEventListener('click', function (e) {
      if (e.target.closest('[data-dl]')) toast('Download starts (sample)');
      if (e.target.closest('[data-preview]')) toast('Opens a preview of the first page');
    });
    renderRes();

    /* Activities (R54–R55) */
    var acts = D.ACTIVITIES.slice();
    function renderActs() {
      var nat = $('[data-af-nation]').value;
      var list = acts.filter(function (a) { return !nat || a[3] === nat; });
      $('[data-act-list]').innerHTML = list.map(function (a) { return '<li' + (a.isNew ? ' class="new"' : '') + '><b>' + esc(a[1]) + '</b><span class="small">' + esc(a[0]) + ' · ' + esc(a[2]) + ', ' + esc(a[3]) + ' · ' + esc(a[4]) + '</span></li>'; }).join('') || '<li class="small muted">No activities here yet.</li>';
      ['[data-activity-total]', '[data-activity-total-2]', '[data-activity-total-3]'].forEach(function (s) { var el = $(s); if (el) el.textContent = acts.length; });
    }
    $('[data-af-nation]').addEventListener('change', renderActs);
    var rf = $('[data-register-form]');
    rf.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate(rf)) return;
      var a = [$('#r-org').value.trim(), $('#r-what').value, $('#r-town').value.trim(), $('#r-nation').value, $('#r-format').value];
      a.isNew = true;
      acts.unshift(a);
      $('[data-af-nation]').value = '';
      renderActs();
      rf.reset();
      toast('Thank you. Your activity is on the list.');
      $('[data-act-list]').scrollIntoView({ block: 'nearest' });
    });
    renderActs();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initNotes();
    initProtoNav();
    initHeaderHeight();
    initAccordions();
    initTabs();
    initModals();
    initForms();
    initChecker();
    initHome();
    initSituation();
    initSpot();
    initCampaigns();
    initCampaign();
    initMoments();
  });

  window.CUKUI = { toast: toast, validate: validate, reference: reference, esc: esc, param: param, pageHref: pageHref };
})();
