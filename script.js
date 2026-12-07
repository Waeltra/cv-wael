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
    // Sur mobile, garde le lien actif visible dans la barre défilante.
    nav.scrollLeft = found ? found.offsetLeft - nav.offsetLeft - 20 : 0;
  }
  function queue() { if (!pending) { pending = true; requestAnimationFrame(update); } }
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  update();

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
