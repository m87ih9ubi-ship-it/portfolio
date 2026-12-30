/* 404 page — language switch + back button */
(function () {
  'use strict';

  function goBack() {
    if (window.history.length > 1) window.history.back();
    else window.location.href = document.documentElement.lang === 'en' ? '/' : '/ar/';
  }

  var backs = document.querySelectorAll('#goBack, #goBackEn');
  for (var i = 0; i < backs.length; i++) backs[i].addEventListener('click', goBack);

  var sw = document.getElementById('langSwitch');
  var blocks = document.querySelectorAll('[data-lang]');

  function setLang(lang) {
    var ar = lang !== 'en';
    document.documentElement.lang = ar ? 'ar' : 'en';
    document.documentElement.dir = ar ? 'rtl' : 'ltr';
    for (var j = 0; j < blocks.length; j++) {
      var on = blocks[j].getAttribute('data-lang') === (ar ? 'ar' : 'en');
      if (on) blocks[j].removeAttribute('hidden');
      else blocks[j].setAttribute('hidden', '');
    }
    if (sw) {
      sw.textContent = ar ? 'EN' : 'ع';
      sw.setAttribute('aria-label', ar ? 'Switch to English' : 'التبديل إلى العربية');
    }
    try { localStorage.setItem('nf.lang', ar ? 'ar' : 'en'); } catch (e) {}
  }

  var saved = null;
  try { saved = localStorage.getItem('nf.lang'); } catch (e) {}
  if (saved === 'en') setLang('en');

  if (sw) {
    sw.addEventListener('click', function () {
      setLang(document.documentElement.lang === 'en' ? 'ar' : 'en');
    });
  }
})();
