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
    anchors();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
