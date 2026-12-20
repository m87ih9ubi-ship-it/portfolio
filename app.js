/* MAHMOUD NABEIH — portfolio preview interactions */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- intro ---------- */
  function runIntro() {
    var intro = $('#intro');
    if (!intro) return;
    document.body.classList.add('is-locked');
    var done = false;
    function finish() {
      if (done) return;
      done = true;
      intro.classList.add('is-done');
      document.body.classList.remove('is-locked');
      document.body.classList.add('is-ready');
      setTimeout(function () { intro.style.display = 'none'; }, 800);
    }
    setTimeout(finish, reduce ? 400 : 2300);
    intro.addEventListener('click', finish);
    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') finish();
    });
  }

  /* ---------- custom cursor ---------- */
  function cursor() {
    if (window.matchMedia('(hover: none)').matches) return;
    var ring = $('#cursor');
    var dot = $('#cursorDot');
    if (!ring || !dot) return;
    var rx = window.innerWidth / 2, ry = window.innerHeight / 2;
    var tx = rx, ty = ry, dx = rx, dy = ry;

    document.addEventListener('mousemove', function (e) {
      tx = e.clientX; ty = e.clientY;
      dot.style.transform = 'translate(' + tx + 'px,' + ty + 'px) translate(-50%,-50%)';
    });

    (function loop() {
      rx += (tx - rx) * 0.16;
      ry += (ty - ry) * 0.16;
      ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px) translate(-50%,-50%)';
      requestAnimationFrame(loop);
    })();

    var hot = 'a, button, .project, .fact, .chip, .service, .portrait-frame, [data-cursor]';
    document.addEventListener('mouseover', function (e) {
      if (e.target.closest(hot)) ring.classList.add('is-hover');
    });
    document.addEventListener('mouseout', function (e) {
      if (e.target.closest(hot)) ring.classList.remove('is-hover');
    });
  }

  /* ---------- nav ---------- */
  function nav() {
    var bar = $('#nav');
    var links = $$('.nav-links a');
    var sections = links.map(function (a) {
      var id = a.getAttribute('href');
      return id && id.charAt(0) === '#' ? $(id) : null;
    });

    function onScroll() {
      var y = window.scrollY;
      if (bar) bar.classList.toggle('is-stuck', y > 40);

      var p = $('#progress');
      if (p) {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        p.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
      }

      var active = -1;
      sections.forEach(function (s, i) {
        if (s && s.getBoundingClientRect().top <= 140) active = i;
      });
      links.forEach(function (a, i) { a.classList.toggle('is-active', i === active); });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    var burger = $('#burger');
    var menu = $('#mobileMenu');
    if (burger && menu) {
      burger.addEventListener('click', function () {
        menu.classList.add('is-open');
        document.body.classList.add('is-locked');
      });
      var close = $('#mobileClose');
      var shut = function () {
        menu.classList.remove('is-open');
        document.body.classList.remove('is-locked');
      };
      if (close) close.addEventListener('click', shut);
      $$('a', menu).forEach(function (a) { a.addEventListener('click', shut); });
    }
  }

  /* ---------- reveal on scroll ---------- */
  function reveal() {
    var items = $$('[data-reveal]');
    if (!('IntersectionObserver' in window) || reduce) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.16, rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- skill bars ---------- */
  function bars() {
    var rows = $$('.bar');
    if (!rows.length) return;
    if (!('IntersectionObserver' in window)) {
      rows.forEach(function (b) { b.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.4 });
    rows.forEach(function (b) { io.observe(b); });
  }

  /* ---------- card glow follows pointer ---------- */
  function glow() {
    if (window.matchMedia('(hover: none)').matches) return;
    $$('.project, .about-card').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---------- hero portrait parallax ---------- */
  function parallax() {
    if (reduce) return;
    var frame = $('.portrait-frame');
    if (!frame) return;
    window.addEventListener('scroll', function () {
      var y = window.scrollY;
      if (y > 900) return;
      frame.style.transform = 'perspective(1000px) translateY(' + (y * 0.045) + 'px) rotateY(-6deg)';
    }, { passive: true });
  }

  /* ---------- hero spotlight over the portrait ---------- */
  function spotlight() {
    var frame = $('.portrait-frame');
    if (!frame) return;
    var bot = $('.portrait-bot', frame);
    var beam = $('.portrait-beam', frame);
    if (!bot) return;
    var canHover = window.matchMedia('(hover: hover)').matches;
    var FACTORS = [0.62, 0.82, 1];
    var rings = $$('.pb', bot).map(function (el, i) {
      return { el: el, imgs: $$('img', el), f: FACTORS[i] || 1, r: 60 };
    });
    if (!rings.length) return;

    var W = 0, H = 0, R = 120;
    var x = 0, y = 0, tx = 0, ty = 0;
    var t = 0, auto = true, lastInput = 0, raf = null, onScreen = false;

    function apply() {
      rings.forEach(function (ring) {
        var r = ring.r;
        ring.el.style.transform = 'translate3d(' + (x - r).toFixed(1) + 'px,' + (y - r).toFixed(1) + 'px,0)';
        ring.imgs.forEach(function (img) {
          img.style.transform = 'translate3d(' + (r - x).toFixed(1) + 'px,' + (r - y).toFixed(1) + 'px,0)';
        });
      });
      if (beam) beam.style.transform = 'translate3d(' + (x - R).toFixed(1) + 'px,' + (y - R).toFixed(1) + 'px,0)';
    }

    function measure() {
      W = frame.clientWidth;
      H = frame.clientHeight;
      if (!W || !H) return;
      R = Math.round(Math.max(68, Math.min(140, W * 0.27)));
      frame.style.setProperty('--spot-r', R + 'px');
      rings.forEach(function (ring) {
        ring.r = Math.round(R * ring.f);
        ring.el.style.width = (ring.r * 2) + 'px';
        ring.el.style.height = (ring.r * 2) + 'px';
        ring.imgs.forEach(function (img) { img.style.width = W + 'px'; img.style.height = H + 'px'; });
      });
      if (!x && !y) { x = tx = W * 0.62; y = ty = H * 0.26; }
      apply();
    }

    function aim(clientX, clientY) {
      var r = frame.getBoundingClientRect();
      var px = clientX - r.left - frame.clientLeft;
      var py = clientY - r.top - frame.clientTop;
      tx = Math.max(-R * 0.35, Math.min(W + R * 0.35, px));
      ty = Math.max(-R * 0.35, Math.min(H + R * 0.35, py));
      auto = false;
      lastInput = performance.now();
    }

    function loop() {
      t += 0.016;
      if (auto) {
        tx = W * (0.64 + 0.18 * Math.sin(t * 0.52));
        ty = H * (0.30 + 0.13 * Math.sin(t * 0.79 + 1.2));
      } else if (!canHover && performance.now() - lastInput > 3200) {
        auto = true;
      }
      var k = auto ? 0.06 : 0.18;
      x += (tx - x) * k;
      y += (ty - y) * k;
      apply();
      raf = requestAnimationFrame(loop);
    }

    function start() { if (!raf) { raf = requestAnimationFrame(loop); } }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = null; } }

    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('orientationchange', measure);

    frame.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'mouse' && !canHover) return;
      aim(e.clientX, e.clientY);
    }, { passive: true });

    frame.addEventListener('touchstart', function (e) {
      if (e.touches && e.touches[0]) aim(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    frame.addEventListener('touchmove', function (e) {
      if (e.touches && e.touches[0]) aim(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    if (reduce) {
      x = tx = W * 0.68; y = ty = H * 0.24;
      apply();
      frame.classList.add('is-spot');
      return;
    }

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          onScreen = en.isIntersecting;
          if (onScreen) { frame.classList.add('is-spot'); start(); }
          else { stop(); }
        });
      }, { threshold: 0.05 });
      io.observe(frame);
    } else {
      frame.classList.add('is-spot');
      start();
    }
  }

  /* ---------- smooth anchor for reduced-motion users ---------- */
  function anchors() {
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (id.length < 2) return;
        var t = $(id);
        if (!t) return;
        e.preventDefault();
        t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      });
    });
  }

  function init() {
    runIntro();
    cursor();
    nav();
    reveal();
    bars();
    glow();
    parallax();
    spotlight();
    anchors();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
