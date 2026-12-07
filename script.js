(function () {
  var root = document.documentElement;

  // Thème : suit le système, sauf si le visiteur choisit l'autre avec le bouton.
  var button = document.querySelector('.theme');
  var system = matchMedia('(prefers-color-scheme: dark)');
  function current() { return root.dataset.theme || (system.matches ? 'dark' : 'light'); }
  function label() {
    button.setAttribute('aria-label', current() === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre');
  }
  button.addEventListener('click', function () {
    var next = current() === 'dark' ? 'light' : 'dark';
    var auto = next === (system.matches ? 'dark' : 'light');
    if (auto) delete root.dataset.theme; else root.dataset.theme = next;
    try {
      if (auto) localStorage.removeItem('theme'); else localStorage.setItem('theme', next);
    } catch (e) {}
    label();
  });
  if (system.addEventListener) system.addEventListener('change', label);
  label();

  // Barre de navigation : apparence au défilement et lien actif.
  var bar = document.querySelector('.topbar');
  var nav = bar.querySelector('nav');
  var links = Array.from(nav.querySelectorAll('a'));
  var sections = links.map(function (a) { return document.querySelector(a.hash); });
  var active = null, pending = false;
  function update() {
    pending = false;
    bar.classList.toggle('scrolled', scrollY > 8);
    var found = null;
    sections.forEach(function (s, i) {
      if (s.getBoundingClientRect().top <= innerHeight * .35) found = links[i];
    });
    if (scrollY > 8 && innerHeight + scrollY >= root.scrollHeight - 2) found = links[links.length - 1];
    if (found === active) return;
    if (active) active.removeAttribute('aria-current');
    if (found) found.setAttribute('aria-current', 'location');
    active = found;
  }
  function queue() { if (!pending) { pending = true; requestAnimationFrame(update); } }
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  update();

  // Menu plein écran (mobile).
  var burger = document.querySelector('.burger');
  var behind = document.querySelectorAll('main, .fab, footer');
  function menu(open) {
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    behind.forEach(function (el) { el.inert = open; });
  }
  function isOpen() { return root.classList.contains('menu-open'); }
  burger.addEventListener('click', function () {
    menu(!isOpen());
    if (isOpen()) links[0].focus({ preventScroll: true });
  });
  bar.addEventListener('click', function (e) { if (isOpen() && e.target.closest('a')) menu(false); });
  addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen()) { menu(false); burger.focus(); }
  });
  var wide = matchMedia('(min-width: 861px)');
  if (wide.addEventListener) wide.addEventListener('change', function () { menu(false); });

  // Intro : retire le rideau une fois levé.
  var intro = document.querySelector('.intro');
  intro.addEventListener('animationend', function (e) { if (e.target === intro) intro.remove(); });

  // Vidéo : l'iframe YouTube n'est créée qu'au clic sur la façade.
  document.querySelectorAll('[data-video]').forEach(function (play) {
    play.addEventListener('click', function () {
      var frame = document.createElement('iframe');
      frame.title = play.dataset.titre;
      frame.loading = 'lazy';
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.src = 'https://www.youtube-nocookie.com/embed/' + play.dataset.video + '?autoplay=1';
      play.replaceWith(frame);
      frame.focus({ preventScroll: true });
    });
  });

  // Ma vie : chaque photo reçoit une étape (la piste de défilement) et un cadre.
  // Les effets sont dans style.css, pilotés par --in (dévoilement), --out (départ) et --p (zoom).
  var steps = Array.from(document.querySelectorAll('.vie-photo')).map(function (photo) {
    var step = document.createElement('div'), frame = document.createElement('div');
    step.className = 'vie-etape';
    frame.className = 'vie-cadre';
    photo.replaceWith(step);
    frame.append(photo.querySelector('img'));
    photo.prepend(frame);
    step.append(photo);
    return step;
  });
  // Repli pour les navigateurs sans animations CSS pilotées par le défilement.
  if (steps.length && 'IntersectionObserver' in window && !CSS.supports('animation-timeline: view()')) {
    var near = new Set(), waiting = false;
    var clamp = function (n) { return Math.min(1, Math.max(0, n)); };
    var draw = function () {
      waiting = false;
      var vh = innerHeight, r = vh * .8; // même durée que --r dans style.css
      near.forEach(function (step) {
        var box = step.getBoundingClientRect(), pinned = box.height - vh;
        var set = function (name, n) { step.style.setProperty(name, clamp(n).toFixed(4)); };
        set('--in', step === steps[0] ? 1 - box.top / vh : -box.top / r);
        set('--out', step === steps[steps.length - 1] ? 0 : (-box.top - pinned + r) / r);
        set('--p', -box.top / pinned);
      });
    };
    var ask = function () { if (!waiting && near.size) { waiting = true; requestAnimationFrame(draw); } };
    var watcher = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) near.add(e.target); else near.delete(e.target); });
      ask();
    }, { rootMargin: '50% 0px' });
    steps.forEach(function (step) { watcher.observe(step); });
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
  }

  // Apparition des sections au défilement.
  if (!('IntersectionObserver' in window)) return;
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
      e.target.classList.add('seen');
      observer.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.row > h2, .row > .entry, .row > div:not(.grid), .row > .grid > *').forEach(function (el) {
    if (el.parentElement.matches('.grid')) {
      el.style.setProperty('--delay', Array.from(el.parentElement.children).indexOf(el) * .09 + 's');
    }
    el.classList.add('reveal');
    observer.observe(el);
  });
})();
