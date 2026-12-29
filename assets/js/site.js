// Mobile menu and speaker selection.
(function () {
  const head = document.querySelector('.head'), menu = head.querySelector('.menu');
  function setMenu(open) {
    head.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? 'Close' : 'Menu';
  }
  menu.addEventListener('click', () => setMenu(!head.classList.contains('open')));
  head.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && head.classList.contains('open')) { setMenu(false); menu.focus(); }
  });

  // Speakers: one biography at a time. Without JavaScript all of them stay visible.
  const tabs = [...document.querySelectorAll('.strip [role=tab]')];
  if (!tabs.length) return;
  const panel = (tab) => document.getElementById(tab.getAttribute('aria-controls'));
  function select(tab, focus) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      panel(t).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      const n = tabs.length;
      const next = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key];
      if (next !== undefined) { e.preventDefault(); select(tabs[next], true); }
    });
  });
  // Links such as /speakers/#speaker-3 open that speaker.
  function fromAddress(scroll) {
    const tab = tabs.find((t) => '#' + t.getAttribute('aria-controls') === location.hash);
    if (tab) { select(tab); if (scroll) panel(tab).scrollIntoView(); }
    return Boolean(tab);
  }
  if (!fromAddress(true)) select(tabs[0]);
  window.addEventListener('hashchange', () => fromAddress(true));
})();
