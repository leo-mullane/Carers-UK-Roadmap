/* ==========================================================================
   photos.js — Carers UK photography for the design layer

   Swaps the illustrated placeholders for Carers UK's own photography,
   loaded directly from carersuk.org. Each image is applied only once it has
   loaded, so wherever the images can't be reached (for example inside a host
   that blocks external images) the illustrated placeholder stays.
   Photography © Carers UK, used here to show how the proposals would look on
   the live site. Maps, report covers and resource previews stay drawn.
   Photos of named carers are only used beside those carers' own stories.
   ========================================================================== */
(function () {
  'use strict';

  var BASE = 'https://www.carersuk.org/media/';
  var IMG = {
    embrace: 'hnanozrw/ag581_089-min.jpg',
    couple: 't4pignjs/homepage_help.png',
    volunteer: 'fjnp0rmx/homepage_volun.png',
    group: 'khtjwqa5/people-talking-carers-centre-ageing-better-min.jpg',
    tablet: 'riyi02zv/couple-looking-at-tablet-pexels-marcus-aurelius-6787960-min.jpg',
    crdlogo: 'tk2lchda/carers-rights-day.jpg',
    paperwork: 'wktlg5hv/adobestock_528174948-min.jpeg',
    hug: 'bvyf1rcy/upsplash_8-min.jpg',
    wheelchair: '20klem4z/istock-1392914173.jpg',
    walk: 'quzctitv/arek-adeoye-ljocgjs63sm-unsplash.jpg',
    laura: '5n3fyqlf/laura-i-didnt-know-i-was-a-carer.jpg',
    kausar: 'gmydmm2e/kausar-and-brothers-10-high-res.jpg',
    adam: 't05dddlg/adam-elie-cover.jpg',
    rachel: 'r4wfekvn/rachel.jpg'
  };
  /* data-photo key → image */
  var MAP = {
    hero: 'embrace', crd: 'hug', spot: 'hug',
    'thumb-check': 'couple', 'thumb-home': 'wheelchair', 'thumb-spot': 'tablet', 'thumb-camp': 'group', 'thumb-crd': 'crdlogo',
    'sit-parent': 'couple', 'sit-partner': 'embrace', 'sit-child': 'wheelchair', 'sit-memory': 'hug', 'sit-hospital': 'walk', 'sit-work': 'tablet',
    laura: 'laura', kausar: 'kausar', adam: 'adam', rachel: 'rachel',
    'camp-health-bill': 'couple', 'camp-paid-leave': 'tablet', 'camp-poverty': 'paperwork', 'camp-pip': 'wheelchair',
    'camp-protected': 'group', 'camp-crd': 'crdlogo', 'camp-week': 'embrace', 'camp-conversation': 'volunteer'
  };
  function src(key, w) { return BASE + IMG[key] + '?width=' + w + '&quality=80'; }
  function width(el) {
    var w = el.getBoundingClientRect().width || 400;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    return w * dpr > 900 ? 1600 : (w * dpr > 450 ? 900 : 500);
  }
  function apply(el, url) {
    if (!url || el.getAttribute('data-photo-src') === url) return;
    el.setAttribute('data-photo-src', url);
    var img = new Image();
    img.onload = function () {
      if (el.getAttribute('data-photo-src') !== url) return;
      el.style.backgroundImage = 'url("' + url + '")';
      el.classList.add('has-photo');
      el.setAttribute('role', 'img');
      el.setAttribute('aria-label', (el.textContent || 'Photo').trim());
    };
    img.src = url;
  }
  function applyAll() {
    document.querySelectorAll('[data-photo]').forEach(function (el) {
      var key = MAP[el.getAttribute('data-photo')];
      if (!key) { el.classList.remove('has-photo'); el.style.backgroundImage = ''; el.removeAttribute('data-photo-src'); return; }
      apply(el, src(key, width(el)));
    });
  }
  var t = null;
  document.addEventListener('DOMContentLoaded', function () {
    applyAll();
    /* Cards rendered by script (filters, situations) get photos too */
    new MutationObserver(function () { window.clearTimeout(t); t = window.setTimeout(applyAll, 60); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-photo'] });
  });
})();
