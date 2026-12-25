/* كوماندو — scroll motion. transform/opacity only, rAF-throttled, off for reduced-motion. */
(function () {
  var d = document, root = d.documentElement;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.classList.add('motion-on');

  var docMax = 1, raf = null, prevY = -1;
  function measure() {
    docMax = Math.max(1, (root.scrollHeight || 0) - (window.innerHeight || 800));
  }
  function frame() {
    raf = null;
    var y = window.scrollY || window.pageYOffset || 0;
    if (y === prevY) return;
    prevY = y;
    var vh = window.innerHeight || 800;
    var hero = d.querySelector('.hero-v3') || d.querySelector('.hero');
    var span = hero ? Math.max(320, hero.offsetHeight * 0.85) : vh;
    var p = y / span; p = p < 0 ? 0 : (p > 1 ? 1 : p);
    var q = y / docMax; q = q < 0 ? 0 : (q > 1 ? 1 : q);
    root.style.setProperty('--sp', p.toFixed(4));
    root.style.setProperty('--doc', q.toFixed(4));
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', function () { measure(); kick(); }, { passive: true });
  measure(); frame();

  if (!('IntersectionObserver' in window)) return;
  var SEL = '.sect,.catalog-card,.catalog-section,.catalog-hero,.widefig,.deliv,.catalog-callout,.sect-fig,.visit-card,.contact-card';
  var list = [].slice.call(d.querySelectorAll(SEL));
  if (!list.length) return;
  var vh = window.innerHeight || 800, seen = [];
  list.forEach(function (el) {
    if (el.getBoundingClientRect().top < vh * 0.92) return;   // already on screen: never hide it
    var par = el.parentNode, n = 0;
    for (var k = 0; k < seen.length; k++) { if (seen[k].p === par) { n = seen[k].n + 1; seen[k].n = n; break; } }
    if (k === seen.length) seen.push({ p: par, n: 0 });
    if (n) el.style.setProperty('--i', Math.min(6, n));
    el.classList.add('rv');
  });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  [].slice.call(d.querySelectorAll('.rv')).forEach(function (el) { io.observe(el); });
})();
