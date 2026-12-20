/* ---- phone x-ray: hovering (or tapping) the phone in the hero portrait ---- */
(function () {
  function init() {
    var frame = document.querySelector('.portrait-frame');
    var hot = document.querySelector('.phone-hot');
    var xray = document.querySelector('.portrait-xray');
    if (!frame || !hot || !xray) return;

    function set(state) {
      frame.classList.toggle('is-xray', state);
      hot.setAttribute('aria-pressed', state ? 'true' : 'false');
    }
    function on() { set(true); }
    function off() { set(false); }
    function toggle() { set(!frame.classList.contains('is-xray')); }

    hot.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'touch') toggle(); else on();
    });
    hot.addEventListener('pointerleave', function (e) {
      if (e.pointerType !== 'touch') off();
    });
    hot.addEventListener('focus', on);
    hot.addEventListener('blur', off);
    hot.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
    // tapping anywhere else on the portrait puts the phone back together
    frame.addEventListener('pointerdown', function (e) {
      if (!hot.contains(e.target) && e.pointerType === 'touch') off();
    });
    // preload so the first hover never waits on the network
    var pre = new Image(); pre.src = xray.getAttribute('src');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
