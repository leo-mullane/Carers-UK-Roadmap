/* ==========================================================================
   search.js — one search engine for the Carers UK prototypes (R25–R29).

   Follows ClerksWell's search prototype standard: one unified index, tiered
   ranking by type, field weighting, synonyms that say when they were used,
   spelling correction, facets with live counts, category tabs whose counts
   stay visible, URL state, typeahead with topics first, a best bet, PDF page
   matching, an advanced builder and a configuration readout.
   Every search box calls CUKSearch.search(). Settings live in CUK.CONFIG.
   ========================================================================== */
(function () {
  'use strict';

  var D = window.CUK;
  if (!D) return;
  var C = D.CONFIG;
  var STOP = ['and', 'the', 'of', 'for', 'in', 'a', 'an', 'to', 'on', 'with', 'by', 'at', 'is', 'my', 'i', 'am', 'me', 'who', 'how', 'do', 'what', 'can', 'get'];

  function norm(s) {
    return (s || '').toLowerCase().replace(/[’']/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/&/g, ' and ').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $all(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function inPages() { return /\/pages\//.test(window.location.pathname); }
  function pageHref(f) { return (inPages() ? '' : 'pages/') + f; }
  function fmtDate(iso) {
    if (!iso) return '';
    var m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var p = iso.split('-');
    return parseInt(p[2], 10) + ' ' + m[parseInt(p[1], 10) - 1] + ' ' + p[0];
  }

  /* --- Build the one index (R25) --------------------------------------- */
  var LINKS = { 'am-i-a-carer': 'am-i-a-carer.html', 'health-bill': 'campaign.html', 'crd': 'carers-rights-day.html' };
  var docs = [];
  function addDoc(d) {
    d.n = { title: norm(d.title), tags: norm(d.tagText), summary: norm(d.summary), body: norm(d.body) };
    d.tier = C.tiers[d.cat] || 1;
    docs.push(d);
  }
  D.INDEX.forEach(function (r) {
    addDoc({
      id: r[0], cat: r[1], title: r[2], summary: r[3], date: r[7], body: r[8],
      url: LINKS[r[0]] ? pageHref(LINKS[r[0]]) : '#',
      /* Pages for anyone who cares are also found by relationship words */
      tagText: r[4].concat(r[5]).join(' ') + (r[5][0] === 'Anyone' ? ' parent partner child relative friend neighbour' : ''),
      facets: { topic: r[4], who: r[5], nation: r[6][0] === 'All' ? ['All nations'] : r[6], year: r[7] ? [r[7].slice(0, 4)] : [] },
      nations: r[6]
    });
  });
  D.DOCUMENTS.forEach(function (d) {
    addDoc({
      id: d[0], cat: 'documents', title: d[1], date: d[2], summary: d[6], pageCount: d[4], pages: d[5],
      url: '#', tagText: d[3].join(' '), body: d[5].map(function (p) { return p[1]; }).join(' '),
      facets: { topic: d[3], who: [], nation: ['All nations'], year: [d[2].slice(0, 4)] }, nations: ['All']
    });
  });
  var CAT_LABEL = {};
  C.categories.forEach(function (c) { CAT_LABEL[c.key] = c.label; });
  var TYPE_LABEL = { help: 'Help and advice', guides: 'Guide', stories: 'Carer\'s story', campaigns: 'Campaign', news: 'News', documents: 'PDF report' };

  /* --- Vocabulary for spelling correction (R27) ------------------------- */
  var vocab = {};
  docs.forEach(function (d) {
    [d.n.title, d.n.tags, d.n.summary, d.n.body].join(' ').split(' ').forEach(function (w) { if (w.length >= 3) vocab[w] = (vocab[w] || 0) + 1; });
  });
  C.synonyms.forEach(function (g) { g.forEach(function (m) { norm(m).split(' ').forEach(function (w) { vocab[w] = (vocab[w] || 0) + 1; }); }); });
  var vocabWords = Object.keys(vocab);
  function lev(a, b) {
    var dp = [], i, j;
    for (i = 0; i <= a.length; i++) dp[i] = [i];
    for (j = 0; j <= b.length; j++) dp[0][j] = j;
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return dp[a.length][b.length];
  }
  function correct(nq) {
    var changed = false;
    var out = nq.split(' ').map(function (t) {
      if (t.length < 4 || STOP.indexOf(t) >= 0 || vocab[t]) return t;
      if (vocabWords.some(function (w) { return w.indexOf(t) === 0; })) return t;
      var max = t.length >= 7 ? 3 : 2, best = null, bestD = 99;
      vocabWords.forEach(function (w) {
        if (Math.abs(w.length - t.length) > 2) return;
        var dd = lev(t, w);
        if (dd <= max && (dd < bestD || (dd === bestD && vocab[w] > vocab[best]))) { best = w; bestD = dd; }
      });
      if (best) { changed = true; return best; }
      return t;
    }).join(' ');
    return changed ? out : null;
  }

  /* --- Query parsing: concepts, OR across synonyms, AND across concepts -- */
  var SYN = C.synonyms.map(function (g) { return g.map(norm); });
  function parse(nq) {
    var concepts = [];
    var rest = ' ' + nq + ' ';
    var members = [];
    SYN.forEach(function (g, gi) { g.forEach(function (m) { members.push({ m: m, gi: gi }); }); });
    members.sort(function (a, b) { return b.m.length - a.m.length; });
    var used = {};
    members.forEach(function (x) {
      var pat = ' ' + x.m + ' ';
      if (rest.indexOf(pat) >= 0 && !used[x.gi]) {
        used[x.gi] = true;
        concepts.push({ orig: x.m, alts: SYN[x.gi], syn: true });
        rest = rest.split(pat).join(' ');
      }
    });
    rest.trim().split(' ').forEach(function (t) {
      if (t && STOP.indexOf(t) < 0) concepts.push({ orig: t, alts: [t], syn: false });
    });
    return concepts;
  }
  function has(text, phrase) {
    if (!text) return false;
    if (phrase.length <= 3) return (' ' + text + ' ').indexOf(' ' + phrase + ' ') >= 0;
    return (' ' + text).indexOf(' ' + phrase) >= 0;
  }
  function scoreDoc(d, concepts, nq, synHits) {
    var W = C.weights, total = 0;
    for (var i = 0; i < concepts.length; i++) {
      var c = concepts[i], best = 0, bestAlt = null;
      c.alts.forEach(function (alt) {
        var s = 0;
        if (has(d.n.title, alt)) s += W.title;
        if (has(d.n.tags, alt)) s += W.tags;
        if (has(d.n.summary, alt)) s += W.summary;
        if (has(d.n.body, alt)) s += W.body;
        if (s > best) { best = s; bestAlt = alt; }
      });
      if (!best) return 0;
      if (c.syn && bestAlt !== c.orig && bestAlt.indexOf(c.orig) !== 0 && c.orig.indexOf(bestAlt) !== 0) synHits[c.orig] = bestAlt;
      total += best;
    }
    if (d.n.title === nq) total += W.exactTitle;
    else if (d.n.title.indexOf(nq) === 0) total += W.titlePrefix;
    return total * d.tier;
  }

  /* --- State in the URL (R28) -------------------------------------------- */
  var FKEYS = C.facets.map(function (f) { return f.key; });
  function readState(search) {
    var p = new URLSearchParams(search == null ? window.location.search : search);
    var s = { q: p.get('q') || '', cat: p.get('cat') || 'all', sort: p.get('sort') || 'relevance', layout: p.get('layout') || 'sidebar', raw: p.get('raw') === '1', f: {} };
    FKEYS.forEach(function (k) { s.f[k] = p.getAll(k); });
    return s;
  }
  function toParams(s) {
    var p = new URLSearchParams();
    if (s.q) p.set('q', s.q);
    if (s.cat !== 'all') p.set('cat', s.cat);
    FKEYS.forEach(function (k) { s.f[k].forEach(function (v) { p.append(k, v); }); });
    if (s.sort !== 'relevance') p.set('sort', s.sort);
    if (s.layout !== 'sidebar') p.set('layout', s.layout);
    if (s.raw) p.set('raw', '1');
    return p.toString();
  }

  function passes(d, f, except) {
    for (var k in f) {
      if (k === except || !f[k].length) continue;
      var vals = d.facets[k] || [];
      /* "All nations" pages count under every nation */
      if (k === 'nation' && vals.indexOf('All nations') >= 0) continue;
      if (!f[k].some(function (w) { return vals.indexOf(w) >= 0; })) return false;
    }
    return true;
  }

  function search(state) {
    var out = { hits: [], tabCounts: {}, facetCounts: {}, synHits: {}, corrected: null, bestBet: null, total: 0 };
    var nq = norm(state.q);
    var base;
    if (nq) {
      var run = function (q) {
        var concepts = parse(q), syn = {};
        var r = [];
        docs.forEach(function (d) { var sc = scoreDoc(d, concepts, q, syn); if (sc > 0) r.push({ doc: d, score: sc }); });
        return { r: r, syn: syn };
      };
      var first = run(nq);
      if (!first.r.length && !state.raw) {
        var cq = correct(nq);
        if (cq) { var second = run(cq); if (second.r.length) { first = second; out.corrected = cq; } }
      }
      base = first.r;
      out.synHits = first.syn;
      var bb = C.bestBets[out.corrected || nq];
      if (bb) out.bestBet = docs.filter(function (d) { return d.id === bb; })[0] || null;
    } else {
      base = docs.map(function (d) { return { doc: d, score: d.tier }; });
    }
    /* Tab counts with every facet applied (R26) */
    out.tabCounts.all = 0;
    C.categories.forEach(function (c) { out.tabCounts[c.key] = 0; });
    base.forEach(function (h) { if (passes(h.doc, state.f)) { out.tabCounts[h.doc.cat]++; out.tabCounts.all++; } });
    var inCat = base.filter(function (h) { return state.cat === 'all' || h.doc.cat === state.cat; });
    /* Facet counts: every filter except the facet's own */
    FKEYS.forEach(function (k) {
      var counts = {};
      inCat.forEach(function (h) {
        if (!passes(h.doc, state.f, k)) return;
        (h.doc.facets[k] || []).forEach(function (v) { counts[v] = (counts[v] || 0) + 1; });
      });
      out.facetCounts[k] = counts;
    });
    var hits = inCat.filter(function (h) { return passes(h.doc, state.f); });
    var srt = state.sort;
    hits.sort(function (a, b) {
      if (srt === 'newest' || srt === 'oldest') {
        if (!a.doc.date && !b.doc.date) return b.score - a.score;
        if (!a.doc.date) return 1;
        if (!b.doc.date) return -1;
        return srt === 'newest' ? b.doc.date.localeCompare(a.doc.date) : a.doc.date.localeCompare(b.doc.date);
      }
      if (srt === 'az') return a.doc.title.replace(/^\W+/, '').localeCompare(b.doc.title.replace(/^\W+/, ''));
      return b.score - a.score;
    });
    out.hits = hits;
    out.total = hits.length;
    out.terms = nq ? parse(out.corrected || nq) : [];
    return out;
  }

  /* --- Highlighting -------------------------------------------------------- */
  function highlight(text, terms) {
    var t = esc(text);
    var alts = [];
    terms.forEach(function (c) { c.alts.forEach(function (a) { if (a.length > 1) alts.push(a); }); });
    alts.sort(function (a, b) { return b.length - a.length; });
    alts.forEach(function (a) {
      var re = new RegExp('(^|[^a-z])(' + a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '[\\s\\W]+') + (a.length <= 3 ? ')(?![a-z])' : ')'), 'gi');
      t = t.replace(re, '$1<mark>$2</mark>');
    });
    return t;
  }

  /* --- Typeahead (R29): topics first, then help pages, then everything ---- */
  function topicList() {
    var pop = {};
    docs.forEach(function (d) { (d.facets.topic || []).forEach(function (t) { pop[t] = (pop[t] || 0) + 1; }); });
    return Object.keys(pop).map(function (t) { return { name: t, pop: pop[t] }; });
  }
  var TOPICS = topicList();
  function suggest(q) {
    var nq = norm(q);
    if (nq.length < 2) return [];
    var groups = [];
    /* A synonym prefix maps to its group's first member */
    var viaSyn = null;
    SYN.forEach(function (g) { g.forEach(function (m) { if (!viaSyn && m.indexOf(nq) === 0 && m !== g[0]) viaSyn = { term: m, maps: g[0] }; }); });
    var tops = TOPICS.filter(function (t) { return (' ' + norm(t.name)).indexOf(' ' + nq) >= 0; })
      .sort(function (a, b) { return (norm(b.name).indexOf(nq) === 0) - (norm(a.name).indexOf(nq) === 0) || b.pop - a.pop; })
      .slice(0, 3).map(function (t) { return { label: t.name, href: pageHref('search.html') + '?topic=' + encodeURIComponent(t.name), kind: 'Topic' }; });
    if (tops.length) groups.push({ title: 'Topics', items: tops });
    var res = search({ q: viaSyn ? viaSyn.maps : q, cat: 'all', sort: 'relevance', f: { topic: [], who: [], nation: [], year: [] } });
    var help = res.hits.filter(function (h) { return h.doc.cat === 'help'; }).slice(0, 4).map(function (h) { return { label: h.doc.title, href: h.doc.url, kind: 'Help', via: viaSyn ? viaSyn.term + ' → ' + viaSyn.maps : '' }; });
    if (help.length) groups.push({ title: 'Help and advice', items: help });
    var other = res.hits.filter(function (h) { return h.doc.cat !== 'help'; }).slice(0, 3).map(function (h) { return { label: h.doc.title, href: h.doc.url, kind: TYPE_LABEL[h.doc.cat] }; });
    if (other.length) groups.push({ title: 'Stories, campaigns and reports', items: other });
    return groups;
  }
  function initTypeahead() {
    $all('[data-typeahead]').forEach(function (input, n) {
      var wrap = input.closest('.ta-wrap') || input.parentElement;
      var list = document.createElement('div');
      list.className = 'ta-list';
      list.id = 'ta-list-' + n;
      list.setAttribute('role', 'listbox');
      list.hidden = true;
      wrap.appendChild(list);
      input.setAttribute('role', 'combobox');
      input.setAttribute('aria-autocomplete', 'list');
      input.setAttribute('aria-expanded', 'false');
      input.setAttribute('aria-controls', list.id);
      var active = -1;
      function close() { list.hidden = true; input.setAttribute('aria-expanded', 'false'); active = -1; input.removeAttribute('aria-activedescendant'); }
      function render() {
        var q = input.value;
        var groups = suggest(q);
        if (norm(q).length < 2) return close();
        var nq = norm(q), i = 0;
        var html = groups.map(function (g) {
          return '<div class="ta-group"><p class="ta-head">' + esc(g.title) + '</p>' + g.items.map(function (it) {
            var lab = esc(it.label);
            var idx = it.label.toLowerCase().indexOf(nq);
            if (idx >= 0) lab = esc(it.label.slice(0, idx)) + '<b>' + esc(it.label.slice(idx, idx + nq.length)) + '</b>' + esc(it.label.slice(idx + nq.length));
            return '<a role="option" id="' + list.id + '-o' + (i++) + '" href="' + esc(it.href) + '"><span>' + lab + '</span>' + (it.via ? '<small>via ' + esc(it.via) + '</small>' : '<small>' + esc(it.kind) + '</small>') + '</a>';
          }).join('') + '</div>';
        }).join('');
        html += '<a role="option" class="ta-all" id="' + list.id + '-o' + (i++) + '" href="' + pageHref('search.html') + '?q=' + encodeURIComponent(q) + '">Search all for \u2018' + esc(q) + '\u2019</a>';
        list.innerHTML = html;
        list.hidden = false;
        input.setAttribute('aria-expanded', 'true');
        active = -1;
      }
      input.addEventListener('input', render);
      input.addEventListener('focus', function () { if (input.value) render(); });
      input.addEventListener('keydown', function (e) {
        var opts = $all('[role="option"]', list);
        if (list.hidden || !opts.length) return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          active = e.key === 'ArrowDown' ? (active + 1) % opts.length : (active <= 0 ? opts.length - 1 : active - 1);
          opts.forEach(function (o, k) { o.classList.toggle('active', k === active); });
          input.setAttribute('aria-activedescendant', opts[active].id);
        } else if (e.key === 'Enter' && active >= 0) {
          e.preventDefault();
          window.location.href = opts[active].getAttribute('href');
        } else if (e.key === 'Escape') { close(); }
      });
      document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) close(); });
    });
  }

  /* --- Search page (R26–R28) --------------------------------------------- */
  var state;
  function go(s, push) {
    state = s;
    var qs = toParams(s);
    if (push) window.history.pushState(null, '', window.location.pathname + (qs ? '?' + qs : ''));
    renderPage();
  }
  function facetLabel(k) { for (var i = 0; i < C.facets.length; i++) if (C.facets[i].key === k) return C.facets[i].label; return k; }

  function renderPage() {
    var page = $('[data-search-page]');
    if (!page) return;
    var r = search(state);
    var input = $('[data-search-input]');
    if (input && document.activeElement !== input) input.value = state.q;
    $('[data-sort]').value = state.sort;
    page.classList.toggle('layout-top', state.layout === 'top');
    $all('[data-layout]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-layout') === state.layout ? 'true' : 'false'); });

    /* Tabs with counts that stay visible */
    var tabs = '<button type="button" class="stab" data-cat="all" aria-pressed="' + (state.cat === 'all') + '">All <span>' + r.tabCounts.all + '</span></button>';
    C.categories.forEach(function (c) {
      tabs += '<button type="button" class="stab" data-cat="' + c.key + '" aria-pressed="' + (state.cat === c.key) + '"' + (r.tabCounts[c.key] ? '' : ' disabled') + '>' + esc(c.label) + ' <span>' + r.tabCounts[c.key] + '</span></button>';
    });
    $('[data-tabs]').innerHTML = tabs;

    /* Notices */
    var notes = [];
    if (r.corrected) notes.push('Showing results for <b>' + esc(r.corrected) + '</b>. <a href="?' + toParams(Object.assign({}, state, { raw: true })) + '">Search instead for \u2018' + esc(state.q) + '\u2019</a>');
    var syn = Object.keys(r.synHits);
    if (syn.length) notes.push('Also showing results for ' + syn.map(function (k) { return '<b>' + esc(r.synHits[k]) + '</b> (you searched \u2018' + esc(k) + '\u2019)'; }).join(', ') + '.');
    $('[data-notices]').innerHTML = notes.map(function (n) { return '<p class="s-notice">' + n + '</p>'; }).join('');

    /* Best bet */
    var bbEl = $('[data-bestbet]');
    if (r.bestBet && state.cat === 'all') {
      bbEl.hidden = false;
      bbEl.innerHTML = '<span class="eyebrow">Recommended</span><h2><a href="' + esc(r.bestBet.url) + '">' + esc(r.bestBet.title) + '</a></h2><p>' + esc(r.bestBet.summary) + '</p>';
    } else bbEl.hidden = true;

    /* Facets */
    var fhtml = '';
    C.facets.forEach(function (f) {
      var counts = r.facetCounts[f.key], ticked = state.f[f.key];
      var vals = Object.keys(counts).filter(function (v) { return counts[v] > 0 || ticked.indexOf(v) >= 0; });
      ticked.forEach(function (v) { if (vals.indexOf(v) < 0) vals.push(v); });
      if (vals.length <= 1 && !ticked.length) return;
      vals.sort(f.key === 'year' ? function (a, b) { return b.localeCompare(a); } : function (a, b) { return (counts[b] || 0) - (counts[a] || 0) || a.localeCompare(b); });
      var long = vals.length > 5;
      fhtml += '<fieldset class="facet" data-facet="' + f.key + '"><legend>' + esc(f.label) + '</legend>' +
        (long ? '<input type="search" class="facet-filter" placeholder="Filter ' + esc(f.label.toLowerCase()) + '" aria-label="Filter ' + esc(f.label) + '">' : '') +
        vals.map(function (v, i) {
          return '<label class="check' + (long && i >= 5 && ticked.indexOf(v) < 0 ? ' more' : '') + '"><input type="checkbox" value="' + esc(v) + '"' + (ticked.indexOf(v) >= 0 ? ' checked' : '') + '> ' + esc(v) + ' <span class="ct">' + (counts[v] || 0) + '</span></label>';
        }).join('') + (long ? '<button type="button" class="btn-link small" data-more>Show ' + (vals.length - 5) + ' more</button>' : '') + '</fieldset>';
    });
    $('[data-facets]').innerHTML = fhtml || '<p class="small muted">No filters for these results.</p>';

    /* Chips */
    var chips = [];
    /* A section search shows its scope as a chip that widens to everything */
    if (state.cat !== 'all') chips.push('<button type="button" class="chip" data-cat="all">In: ' + esc(CAT_LABEL[state.cat]) + ' <span aria-hidden="true">×</span><span class="sr-only">Search everything</span></button>');
    FKEYS.forEach(function (k) { state.f[k].forEach(function (v) { chips.push('<button type="button" class="chip" data-chip="' + k + '" data-v="' + esc(v) + '">' + esc(facetLabel(k)) + ': ' + esc(v) + ' <span aria-hidden="true">×</span><span class="sr-only">Remove</span></button>'); }); });
    $('[data-chips]').innerHTML = chips.length ? chips.join('') + '<button type="button" class="btn-link small" data-clear>Clear all</button>' : '';

    /* Count */
    $('[data-count]').textContent = state.q ? r.total + (r.total === 1 ? ' result' : ' results') + ' for \u2018' + state.q + '\u2019' : r.total + ' pages to browse';

    /* Results or browse or zero */
    var out = $('[data-results]');
    if (!state.q && state.cat === 'all' && !chips.length) {
      out.innerHTML = '<div class="browse">' + C.categories.map(function (c) {
        var items = docs.filter(function (d) { return d.cat === c.key; });
        return '<section class="panel"><h3>' + esc(c.label) + ' <span class="ct">' + items.length + '</span></h3><ul>' + items.slice(0, 4).map(function (d) { return '<li><a href="' + esc(d.url) + '">' + esc(d.title) + '</a></li>'; }).join('') + '</ul><button type="button" class="btn-link small" data-cat-go="' + c.key + '">See all ' + items.length + '</button></section>';
      }).join('') + '</div>';
      return;
    }
    if (!r.total) {
      out.innerHTML = '<div class="empty-state"><h3>No results for \u2018' + esc(state.q) + '\u2019</h3><p>Try fewer words, or ' + (chips.length || state.cat !== 'all' ? '<button type="button" class="btn-link" data-widen>search everything without filters</button>' : 'a different word') + '.</p><p>Popular routes: ' + C.suggested.map(function (s) { return '<a href="?q=' + encodeURIComponent(s) + '">' + esc(s) + '</a>'; }).join(' · ') + '</p><p>Or <a href="#">talk to our helpline</a>.</p></div>';
      return;
    }
    out.innerHTML = '<ol class="s-results">' + r.hits.map(function (h) {
      var d = h.doc, snippet = d.summary, pageNote = '';
      if (d.pages && r.terms.length) {
        var pg = d.pages.filter(function (p) { var np = norm(p[1]); return r.terms.every(function (c) { return c.alts.some(function (a) { return has(np, a); }); }); })[0];
        if (pg) { snippet = pg[1]; pageNote = 'Page ' + pg[0] + ' of ' + d.pageCount; }
      }
      var meta = [TYPE_LABEL[d.cat]];
      if (pageNote) meta.push(pageNote);
      if (d.date) meta.push(fmtDate(d.date));
      if (d.nations && d.nations[0] !== 'All') meta.push(d.nations.join(', '));
      return '<li class="s-result"><p class="s-meta">' + meta.map(esc).join(' · ') + '</p><h3><a href="' + esc(d.url) + '">' + highlight(d.title, r.terms) + '</a></h3><p>' + highlight(snippet, r.terms) + '</p></li>';
    }).join('') + '</ol>';
  }

  function initSearchPage() {
    var page = $('[data-search-page]');
    if (!page) return;
    state = readState();
    window.addEventListener('popstate', function () { state = readState(); renderPage(); });
    $('[data-search-form]').addEventListener('submit', function (e) {
      e.preventDefault();
      go(Object.assign({}, state, { q: $('[data-search-input]').value.trim(), raw: false, cat: 'all' }), true);
    });
    $('[data-sort]').addEventListener('change', function (e) { go(Object.assign({}, state, { sort: e.target.value }), true); });
    page.addEventListener('click', function (e) {
      var t = e.target.closest('button');
      if (!t) return;
      var copy = JSON.parse(JSON.stringify(state));
      if (t.hasAttribute('data-cat')) { copy.cat = t.getAttribute('data-cat'); return go(copy, true); }
      if (t.hasAttribute('data-cat-go')) { copy.cat = t.getAttribute('data-cat-go'); return go(copy, true); }
      if (t.hasAttribute('data-chip')) { var k = t.getAttribute('data-chip'); copy.f[k] = copy.f[k].filter(function (v) { return v !== t.getAttribute('data-v'); }); return go(copy, true); }
      if (t.hasAttribute('data-clear')) { FKEYS.forEach(function (k2) { copy.f[k2] = []; }); return go(copy, true); }
      if (t.hasAttribute('data-widen')) { FKEYS.forEach(function (k2) { copy.f[k2] = []; }); copy.cat = 'all'; return go(copy, true); }
      if (t.hasAttribute('data-layout')) { copy.layout = t.getAttribute('data-layout'); return go(copy, true); }
      if (t.hasAttribute('data-more')) { $all('.more', t.closest('fieldset')).forEach(function (l) { l.classList.remove('more'); }); t.remove(); }
      if (t.hasAttribute('data-copy-link')) {
        var url = window.location.href;
        try { navigator.clipboard.writeText(url).catch(function () { /* no permission */ }); } catch (err) { /* no clipboard */ }
        if (window.CUKUI) window.CUKUI.toast('Link copied: it opens this exact search');
      }
    });
    page.addEventListener('change', function (e) {
      var cb = e.target;
      if (cb.type !== 'checkbox' || !cb.closest('[data-facet]')) return;
      var k = cb.closest('[data-facet]').getAttribute('data-facet');
      var copy = JSON.parse(JSON.stringify(state));
      copy.f[k] = cb.checked ? copy.f[k].concat([cb.value]) : copy.f[k].filter(function (v) { return v !== cb.value; });
      go(copy, true);
    });
    page.addEventListener('input', function (e) {
      if (!e.target.classList.contains('facet-filter')) return;
      var q = norm(e.target.value);
      $all('label.check', e.target.closest('fieldset')).forEach(function (l) { l.hidden = q && norm(l.textContent).indexOf(q) < 0; if (q) l.classList.remove('more'); });
    });
    initAdvanced();
    renderPage();
  }

  /* --- Advanced search: conditions without syntax ------------------------ */
  function initAdvanced() {
    var box = $('[data-advanced]');
    if (!box) return;
    var catSel = $('[data-adv-cat]', box), words = $('[data-adv-words]', box), not = $('[data-adv-not]', box);
    catSel.innerHTML = '<option value="all">Anything</option>' + C.categories.map(function (c) { return '<option value="' + c.key + '">' + esc(c.label) + '</option>'; }).join('');
    var topSel = $('[data-adv-topic]', box);
    topSel.innerHTML = '<option value="">Any topic</option>' + TOPICS.map(function (t) { return '<option>' + esc(t.name) + '</option>'; }).join('');
    var natSel = $('[data-adv-nation]', box);
    natSel.innerHTML = '<option value="">Any nation</option><option>England</option><option>Scotland</option><option>Wales</option><option>Northern Ireland</option>';
    function build() {
      var s = { q: words.value.trim(), cat: catSel.value, sort: 'relevance', layout: state.layout, raw: false, f: { topic: topSel.value ? [topSel.value] : [], who: [], nation: natSel.value ? [natSel.value] : [], year: [] } };
      var r = search(s);
      var excl = norm(not.value);
      var n = excl ? r.hits.filter(function (h) { return !has(norm(h.doc.title + ' ' + h.doc.summary + ' ' + h.doc.body), excl); }).length : r.total;
      var read = 'Find ' + (s.cat === 'all' ? 'anything' : CAT_LABEL[s.cat].toLowerCase()) + (s.q ? ' mentioning \u2018' + s.q + '\u2019' : '') + (topSel.value ? ', about ' + topSel.value.toLowerCase() : '') + (natSel.value ? ', for ' + natSel.value : '') + (excl ? ', but not \u2018' + not.value + '\u2019' : '') + '.';
      $('[data-adv-read]', box).textContent = read;
      $('[data-adv-count]', box).textContent = n + (n === 1 ? ' match' : ' matches');
      return s;
    }
    $all('[data-modal-open="adv-modal"]').forEach(function (b) {
      b.addEventListener('click', function () {
        words.value = state.q; catSel.value = state.cat;
        topSel.value = state.f.topic[0] || ''; natSel.value = state.f.nation[0] || ''; not.value = '';
        build();
      });
    });
    box.addEventListener('input', build);
    box.addEventListener('change', build);
    $('[data-adv-go]', box).addEventListener('click', function () {
      var s = build();
      var m = box.closest('.wf-modal');
      if (m) m.classList.remove('open');
      document.body.style.overflow = '';
      go(s, true);
    });
  }

  /* --- Configuration readout (R29) --------------------------------------- */
  function initConfig() {
    var el = $('[data-config]');
    if (!el) return;
    el.innerHTML =
      '<section class="panel"><h2>Ranking by type</h2><p class="small muted">Each result\'s score is multiplied by its type\'s weight, so help pages come before news and PDFs.</p><table class="cfg"><tbody>' + Object.keys(C.tiers).map(function (k) { return '<tr><th>' + esc(CAT_LABEL[k]) + '</th><td>' + C.tiers[k] + '</td></tr>'; }).join('') + '</tbody></table></section>' +
      '<section class="panel"><h2>Field weights</h2><table class="cfg"><tbody>' + Object.keys(C.weights).map(function (k) { return '<tr><th>' + esc(k) + '</th><td>' + C.weights[k] + '</td></tr>'; }).join('') + '</tbody></table></section>' +
      '<section class="panel"><h2>Synonym groups</h2><p class="small muted">Any word in a group finds the others. Editors maintain these.</p><ul class="cfg-syn">' + C.synonyms.map(function (g) { return '<li>' + g.map(esc).join(' · ') + '</li>'; }).join('') + '</ul></section>' +
      '<section class="panel"><h2>Filters</h2><ol>' + C.facets.map(function (f) { return '<li>' + esc(f.label) + '</li>'; }).join('') + '</ol></section>' +
      '<section class="panel"><h2>Recommended results</h2><ul>' + Object.keys(C.bestBets).map(function (k) { return '<li>\u2018' + esc(k) + '\u2019 → ' + esc(docs.filter(function (d) { return d.id === C.bestBets[k]; })[0].title) + '</li>'; }).join('') + '</ul></section>' +
      '<section class="panel"><h2>Suggested searches</h2><p class="small muted">Chosen by editors, never generated from what people search for.</p><ul>' + C.suggested.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></section>';
  }

  document.addEventListener('DOMContentLoaded', function () { initTypeahead(); initSearchPage(); initConfig(); });
  window.CUKSearch = { search: search, readState: readState, docs: docs, norm: norm };
})();
