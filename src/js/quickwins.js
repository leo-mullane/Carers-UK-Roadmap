/* ==========================================================================
   quickwins.js — behaviour for the quick-win demos (pages written by
   tools/quick_wins.py). Each demo is found by its data-qw attribute.
   ========================================================================== */
(function () {
  'use strict';

  var D = window.CUK || {};
  var UI = window.CUKUI || { toast: function () {}, esc: function (s) { return s; } };
  function $(s, r) { return (r || document).querySelector(s); }
  function $all(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var esc = UI.esc;
  function reveal(btn, target) {
    btn.addEventListener('click', function () {
      var open = target.hidden;
      target.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* QW1 Who is a carer? */
  function define(root) { reveal($('[data-define-more]', root), $('[data-define-text]', root)); }

  /* QW2 You might be a carer */
  function might(root) {
    reveal($('[data-might-more]', root), $('[data-might-list]', root));
    var box = $('[data-might-box]', root), closed = $('[data-might-closed]', root);
    function apply(isClosed) { box.hidden = isClosed; closed.hidden = !isClosed; }
    var was = false;
    try { was = window.sessionStorage.getItem('cuk-might') === 'closed'; } catch (e) { /* private mode */ }
    apply(was);
    $('[data-might-close]', root).addEventListener('click', function () {
      try { window.sessionStorage.setItem('cuk-might', 'closed'); } catch (e) { /* private mode */ }
      apply(true);
    });
    closed.insertAdjacentHTML('beforeend', ' <button type="button" class="btn-link small" data-might-reset>Show it again</button>');
    closed.addEventListener('click', function (e) {
      if (!e.target.closest('[data-might-reset]')) return;
      try { window.sessionStorage.removeItem('cuk-might'); } catch (err) { /* private mode */ }
      apply(false);
    });
  }

  /* QW3 Stories */
  var STORIES = [
    ['Laura\'s story: "I didn\'t know I was a carer"', ['rec']], ['Anne\'s story', ['rec', 'parent']], ['Bamidele\'s story', ['rec']], ['Rachel\'s story', ['rec']],
    ['Kausar\'s story: "As their carer, I became a mother to my brothers"', ['rec', 'young']], ['Mina\'s story', ['parent']], ['Olga\'s story', ['parent']],
    ['Annette\'s story', ['parent']], ['Tandy and Valerie', ['parent']], ['Matthew\'s story', ['young']], ['Geoff\'s story', []], ['Adam and Evie', []], ['Norman\'s story', []]
  ];
  function stories(root) {
    var chips = $('[data-story-chips]', root);
    function render(v) {
      var list = STORIES.filter(function (s) { return v === 'all' || s[1].indexOf(v) >= 0; });
      $('[data-story-list]', root).innerHTML = list.map(function (s) { return '<li>' + esc(s[0]) + '</li>'; }).join('');
      $('[data-story-count]', root).textContent = list.length + ' stories';
    }
    chips.addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      $all('.chip', chips).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      render(b.getAttribute('data-v'));
    });
    render('all');
  }

  /* QW4 GP letter */
  function gp(root) {
    function val(k, d) { var v = $('[data-gp="' + k + '"]', root).value.trim(); return v || d; }
    function render() {
      $('[data-gp-letter]', root).textContent = 'Dear ' + val('prac', '[GP practice]') + ',\n\nI am writing to let you know that I am an unpaid carer for ' + val('them', '[the person you look after]') + '.\n\nPlease could you record on my patient record that I am a carer. I would also like to know about any support the practice offers carers, such as a carer\'s health check, flexible appointments and the flu jab.\n\nYours sincerely,\n' + val('you', '[Your name]') + '\n[Date of birth and address, so the practice can find your record]';
    }
    $all('[data-gp]', root).forEach(function (i) { i.addEventListener('input', render); });
    $('[data-gp-copy]', root).addEventListener('click', function () { try { navigator.clipboard.writeText($('[data-gp-letter]', root).textContent).catch(function () { /* no permission */ }); } catch (e) { /* no clipboard */ } UI.toast('Letter copied'); });
    $('[data-gp-print]', root).addEventListener('click', function () { window.print(); });
    render();
  }

  /* QW5 Share message */
  function sharemsg(root) {
    $all('[data-share-via]', root).forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-share-via');
        if (v === 'copy') { try { navigator.clipboard.writeText($('[data-share-text]', root).textContent).catch(function () { /* no permission */ }); } catch (e) { /* no clipboard */ } UI.toast('Message copied'); return; }
        UI.toast('Opens ' + v + ' with this message ready to send');
      });
    });
  }

  /* QW6 One result per page */
  function dedupe(root) {
    var PAGES = [['Looking after yourself', ['UK', 'Northern Ireland', 'Scotland', 'Wales']], ['Looking after your body', ['UK', 'Northern Ireland', 'Scotland', 'Wales']], ['Looking after someone guide', ['UK', 'Northern Ireland', 'Scotland', 'Wales']], ['Looking after someone and nutrition', ['UK', 'Northern Ireland', 'Scotland', 'Wales']], ['Carer Support Payment', ['Scotland']]];
    var sel = $('[data-dedupe-nation]', root);
    function render() {
      var n = sel.value, own = n === 'England' ? 'UK' : n;
      $('[data-dedupe-list]', root).innerHTML = PAGES.filter(function (p) { return n === 'UK' || n === 'England' ? p[1].indexOf('UK') >= 0 : true; }).map(function (p) {
        var v = p[1].indexOf(own) >= 0 ? own + ' version' : 'UK version';
        return '<li>' + esc(p[0]) + '<small>' + (p[1].length === 4 ? 'All nations' : p[1].join(', ')) + ' · opens the ' + esc(v) + '</small></li>';
      }).join('');
    }
    sel.addEventListener('change', render);
    render();
  }

  /* QW7 Everyday words (uses search.js) */
  function synsearch(root) {
    var S = window.CUKSearch;
    if (!S) return;
    var input = $('[data-syn-input]', root);
    function run() {
      var r = S.search({ q: input.value, cat: 'all', sort: 'relevance', raw: false, f: { topic: [], who: [], nation: [], year: [] } });
      var syn = Object.keys(r.synHits);
      var note = $('[data-syn-note]', root);
      note.hidden = !syn.length && !r.corrected;
      note.innerHTML = (r.corrected ? 'Showing results for <b>' + esc(r.corrected) + '</b>. ' : '') + (syn.length ? 'Also showing results for ' + syn.map(function (k) { return '<b>' + esc(r.synHits[k]) + '</b> (you searched ‘' + esc(k) + '’)'; }).join(', ') : '');
      $('[data-syn-list]', root).innerHTML = r.hits.slice(0, 6).map(function (h) { return '<li>' + esc(h.doc.title) + '<small>' + esc(h.doc.summary) + '</small></li>'; }).join('') || '<li>No results</li>';
    }
    $('[data-syn-form]', root).addEventListener('submit', function (e) { e.preventDefault(); run(); });
    $all('[data-syn-try]', root).forEach(function (b) { b.addEventListener('click', function () { input.value = b.textContent; run(); }); });
    run();
  }

  /* QW8 Campaign status */
  function status(root) {
    var LBL = { live: 'Live', coming: 'Coming up', ended: 'Finished' };
    var seg = $('[data-status-seg]', root);
    function render(v) {
      $('[data-status-list]', root).innerHTML = (D.CAMPAIGNS || []).filter(function (c) { return v === 'all' || c.status === v; }).map(function (c) {
        return '<li><span>' + esc(c.title) + '<br><small class="muted">' + esc(c.stage) + '</small></span><span class="badge' + (c.status === 'live' ? ' solid' : c.status === 'ended' ? ' dashed' : '') + '">' + LBL[c.status] + '</span></li>';
      }).join('');
    }
    seg.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      $all('button', seg).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      render(b.getAttribute('data-v'));
    });
    render('all');
  }

  /* QW9 What you can do */
  function actions(root) {
    $all('[data-act]', root).forEach(function (b) { b.addEventListener('click', function () { UI.toast(b.getAttribute('data-act') + ': opens a short form here'); }); });
  }

  /* QW10 Email your MP */
  function mp(root) {
    var seat = null;
    function letter() {
      if (!seat) return;
      var own = $('[data-qmp-own]', root).value.trim();
      $('[data-qmp-letter]', root).textContent = 'Dear [MP name],\n\nI live in ' + seat + '. ' + (own ? own + '\n\n' : '\n\n') + 'Please support amendments to the Health Bill that would require the NHS to identify unpaid carers and look after their health.\n\nYours sincerely,\n[Your name]';
    }
    $('[data-qmp-find]', root).addEventListener('click', function () {
      var pc = $('[data-qmp-pc]', root).value.toUpperCase().trim().split(' ')[0];
      var hit = (D.POSTCODES || {})[pc];
      $('[data-qmp-seat]', root).textContent = hit ? 'MP for ' + hit.constituency + ' (sample)' : 'Not in the sample data. Try SE1, M1, B1, LS1, CF10, EH1 or BT1.';
      seat = hit ? hit.constituency : null;
      $('[data-qmp-send]', root).disabled = !hit;
      letter();
    });
    $('[data-qmp-own]', root).addEventListener('input', letter);
    $('[data-qmp-send]', root).addEventListener('click', function () { $('[data-qmp-done]', root).textContent = 'Sent. Thank you.'; UI.toast('Email sent to your MP (sample)'); });
  }

  /* QW11 Organisation sign-up */
  function orgs(root) {
    var form = $('#qorg-form', root);
    form.addEventListener('submit', function () {
      if (!form.hidden) return;
      var li = document.createElement('li');
      li.innerHTML = '<b>' + esc($('#qorg-name', root).value.trim()) + '</b>';
      var list = $('[data-qorg-list]', root);
      list.insertBefore(li, list.firstChild);
      var c = $('[data-qorg-count]', root); c.textContent = Number(c.textContent) + 1;
    });
  }

  /* QW13 Downloads */
  function downloads(root) { $all('[data-dl-preview]', root).forEach(function (b) { b.addEventListener('click', function () { UI.toast('Opens a preview of the first page'); }); }); }

  /* QW14 Sharing */
  function share(root) {
    var title = 'Put unpaid carers at the heart of the NHS | Carers UK';
    var url = 'https://www.carersuk.org/news-and-campaigns/our-campaigns/health-bill/';
    var OUT = {
      WhatsApp: 'WhatsApp message: "' + title + ' ' + url + '"',
      Facebook: 'Facebook post with the page\'s title, summary and image',
      X: 'Post: "' + title + '" with the link attached',
      Email: 'Email subject: "' + title + '"\nBody: the summary and the link',
      Copy: 'Copied: ' + url
    };
    $all('[data-sh]', root).forEach(function (b) { b.addEventListener('click', function () { $('[data-sh-out]', root).textContent = OUT[b.getAttribute('data-sh')]; }); });
  }

  /* QW16 Two numbers */
  function numbers(root) { reveal($('[data-num-more]', root), $('[data-num-text]', root)); }

  /* QW17 Tidy-ups */
  function fixes(root) {
    var all = $('[data-fix-all]', root);
    all.addEventListener('change', function () { root.classList.toggle('all-checked', all.checked); UI.toast(all.checked ? 'All marked as checked' : 'Cleared'); });
  }

  var MAP = { define: define, might: might, stories: stories, gp: gp, sharemsg: sharemsg, dedupe: dedupe, synsearch: synsearch, status: status, actions: actions, mp: mp, orgs: orgs, downloads: downloads, share: share, numbers: numbers, fixes: fixes };
  document.addEventListener('DOMContentLoaded', function () {
    $all('[data-qw]').forEach(function (el) { var f = MAP[el.getAttribute('data-qw')]; if (f) f(el); });
  });
})();
