// Earth in Motion.
// The scenes of a landscape form a tree: dated observations in a row, then three illustrative futures
// that branch from the last one. Moving along the tree blends two still images through a "map" that
// says when each pixel changes. Images, labels and positions come from _data/<edition>/motion.yml.
(function () {
  const root = document.querySelector('.motion');
  if (!root) return;
  const $ = (s, r = root) => r.querySelector(s), $$ = (s, r = root) => [...r.querySelectorAll(s)];
  const site = root.closest('.site'), narrow = () => site.clientWidth <= 760;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const scene = $('.scene'), canvas = $('canvas'), ctx = canvas.getContext('2d');
  const mask = document.createElement('canvas'), maskCtx = mask.getContext('2d');
  const tabs = $$('.tabs button'), pictures = $$('.scene img[data-image]'), status = $('[role=status]');

  // Sharpness of the change front at full strength, by landscape (smaller is sharper).
  const SHARPEST = { glacier: 0.18, delta: 0.12, fields: 0.22 };
  const maps = {};

  let id, group;              // current landscape and its timeline
  let nodes, images, last;    // stops of the timeline, their images, index of the last observation
  let at = 0, goal = 0;       // stop shown now, and stop we are travelling to
  let edge = null, t = 0;     // step under way {b: far stop, dir: 1 or -1} and its progress, 0 to 1
  let playing = false, ended = false, hold = 0, pace = 1.3;
  let raf = 0, prev = 0, ready = false, near = false, size = '';

  const parent = (i) => (i > last ? last : i - 1);
  const isFuture = (i) => i > last;
  const file = (name) => `${root.dataset.folder}${narrow() ? 'm' : 'w'}-${name}.webp`;

  function load() {
    if (!near) return;                        // nothing is downloaded until the section is close
    images.forEach((im) => { const u = file(im.dataset.image); if (im.getAttribute('src') !== u) im.src = u; });
    for (let i = 1; i < nodes.length; i++) mapFor(i);
  }

  // Map of the step that ends at stop i. Top half: when a pixel changes. Bottom half: how sharply.
  function mapFor(i) {
    const url = file(nodes[i].dataset.map).replace(/([^/]+)$/, 'maps/$1');
    if (maps[url]) return maps[url];
    const m = (maps[url] = { ok: false }), im = new Image(), sharpest = SHARPEST[id] || 0.2;
    im.onload = () => {
      const c = document.createElement('canvas'), w = (c.width = im.width), h = (c.height = im.height) / 2, x = c.getContext('2d');
      x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, w, h * 2).data, n = w * h;
      Object.assign(m, { w, h, when: new Float32Array(n), span: new Float32Array(n), px: new ImageData(w, h) });
      for (let p = 0; p < n; p++) {
        m.when[p] = d[p * 4] / 255;
        m.span[p] = 3 - (3 - sharpest) * Math.min(1, d[(p + n) * 4] / 250);
      }
      m.ok = true;
    };
    im.onerror = () => {                      // fall back to a plain cross-fade
      Object.assign(m, { w: 1, h: 1, when: new Float32Array(1), span: new Float32Array([1]), px: new ImageData(1, 1), ok: true });
    };
    im.src = url;
    return m;
  }

  // Next step from `at` towards `goal`.
  function step() {
    if (at === goal) return null;
    if (isFuture(at)) return { b: at, dir: -1 };
    if (isFuture(goal)) return at === last ? { b: goal, dir: 1 } : { b: at + 1, dir: 1 };
    return goal > at ? { b: at + 1, dir: 1 } : { b: at, dir: -1 };
  }
  const distance = (a, b) => (a === b ? 0 : isFuture(a) + isFuture(b) + Math.abs(Math.min(a, last) - Math.min(b, last)));

  function reveal(i) {
    pictures.forEach((im) => {
      const on = im === images[i];
      im.classList.toggle('on', on);
      im.setAttribute('aria-hidden', String(!on));
    });
  }
  function branch(i) { $$('svg', $('.time', group)).forEach((s) => $$('.f', s).forEach((p, k) => p.classList.toggle('on', k === i - last - 1))); }
  function label(title, source) {
    const y = $('.yr');
    y.textContent = title;
    y.classList.toggle('long', title.length > 7);
    $('.src').textContent = source;
  }
  function announce(i) {                      // for screen readers; silent during playback
    if (playing) return;
    status.textContent = (isFuture(i) ? $('.sim').textContent + '. ' : '') + nodes[i].dataset.label + '. ' + nodes[i].dataset.source;
  }

  function show(i) {                          // arrive at a stop
    at = i; edge = null;
    reveal(i);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    group.classList.remove('moving'); scene.classList.remove('mid');
    nodes.forEach((n, k) => n.classList.toggle('on', k === i));
    branch(i);
    scene.classList.toggle('future', isFuture(i));
    label(nodes[i].dataset.label, nodes[i].dataset.source);
  }

  function leave() {                          // start one step
    edge = step(); if (!edge) return;
    const { b, dir } = edge, a = parent(b);
    t = dir > 0 ? 0 : 1;
    scene.classList.remove('swap'); scene.classList.add('mid'); group.classList.add('moving');
    reveal(a);
    nodes.forEach((n) => n.classList.remove('on'));
    branch(b);
    scene.classList.toggle('future', isFuture(b));
    if (isFuture(b)) label(nodes[b].dataset.label, nodes[b].dataset.source);
    else label(nodes[dir > 0 ? a : b].dataset.label, 'Between observations');
    draw();
  }

  function draw() {
    const from = images[parent(edge.b)], to = images[edge.b], m = mapFor(edge.b);
    ready = m.ok && from.complete && to.complete;
    if (ready && to.naturalWidth) {
      const s = to.naturalWidth + 'x' + to.naturalHeight;
      if (size !== s) { canvas.width = to.naturalWidth; canvas.height = to.naturalHeight; size = s; }
      if (mask.width !== m.w || mask.height !== m.h) { mask.width = m.w; mask.height = m.h; }
      const d = m.px.data;
      for (let p = 0, n = m.when.length; p < n; p++) {
        const w = m.span[p], a = Math.min(1, Math.max(0, (t * (1 + w) - m.when[p]) / w));
        d[p * 4 + 3] = 255 * a * a * (3 - 2 * a);
      }
      maskCtx.putImageData(m.px, 0, 0);
      ctx.globalCompositeOperation = 'copy'; ctx.drawImage(mask, 0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = 'source-in'; ctx.drawImage(to, 0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = 'source-over';
    }
    marker();
  }

  function marker() {                         // the ring that travels along the timeline
    const time = $('.time', group);
    let x, y;
    if (isFuture(edge.b)) {
      const svg = $$('svg.h,svg.v', time).find((s) => getComputedStyle(s).display !== 'none');
      const path = $$('.f', svg)[edge.b - last - 1], q = path.getPointAtLength(path.getTotalLength() * t), box = svg.viewBox.baseVal;
      x = (q.x / box.width) * time.clientWidth; y = (q.y / box.height) * time.clientHeight;
    } else {
      const o = time.getBoundingClientRect(), spot = (n) => { const r = $('i', n).getBoundingClientRect(); return [r.left + r.width / 2 - o.left, r.top + r.height / 2 - o.top]; };
      const a = spot(nodes[parent(edge.b)]), b = spot(nodes[edge.b]);
      x = a[0] + (b[0] - a[0]) * t; y = b[1];
    }
    $('.hd', group).style.transform = `translate(${x}px,${y}px)`;
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - prev) / 1000);
    prev = now; raf = 0;
    if (edge) {
      if (ready) t += (edge.dir * dt) / pace;
      if (ready && (t >= 1 || t <= 0)) {
        show(edge.dir > 0 ? edge.b : parent(edge.b));
        if (at === goal) { hold = 0; announce(at); } else leave();
      } else draw();
    } else if (at !== goal) leave();
    else if (playing) {
      hold += dt;
      if (hold > (isFuture(at) ? 1.8 : 1)) { if (at === last && ended) return stop(); next(); }
    }
    if (!raf && (edge || at !== goal || playing)) raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf) { prev = performance.now(); raf = requestAnimationFrame(frame); } }

  function go(i) {
    goal = i;
    nodes.forEach((n, k) => n.setAttribute('aria-pressed', String(k === goal)));
    if (calm.matches) { show(i); announce(i); return wake(); }
    const speed = (n) => Math.max(0.35, Math.min(1.3, 2.4 / n));   // long journeys go faster
    if (edge) {                               // change direction from where we are
      const a = parent(edge.b), back = distance(a, i), on = distance(edge.b, i);
      edge.dir = on <= back ? 1 : -1;
      pace = speed(Math.min(back, on) + 1);
      if (!isFuture(edge.b)) label(nodes[edge.dir > 0 ? a : edge.b].dataset.label, 'Between observations');
    } else pace = speed(Math.max(1, distance(at, i)));
    wake();
  }
  function next() {                           // playback visits every stop, then returns to the last observation
    hold = 0;
    if (at === nodes.length - 1) { ended = true; go(last); } else go(at + 1);
  }

  function setPlaying(on) {
    playing = on;
    $$('.sc').forEach((s) => {
      const here = on && s === group;
      s.classList.toggle('playing', here);
      $('.pp', s).setAttribute('aria-label', here ? 'Pause the sequence' : 'Play the sequence');
    });
  }
  const freeze = () => { cancelAnimationFrame(raf); raf = 0; };
  const stop = () => setPlaying(false);
  function play() {
    if (playing) { stop(); return freeze(); } // pausing keeps the scene exactly where it is
    setPlaying(true); hold = 0;
    if (!edge && at === last) { ended = false; go(0); }
    else { if (at < last) ended = false; wake(); }
  }

  function pick(tab, stopAt) {                // choose a landscape
    stop(); freeze();
    if (group) group.classList.remove('moving');
    id = tab.dataset.landscape;
    tabs.forEach((b) => b.setAttribute('aria-pressed', String(b === tab)));
    $$('.sc').forEach((s) => s.classList.toggle('on', s.dataset.landscape === id));
    group = $('.sc.on');
    nodes = $$('.ob,.fu', group);
    images = pictures.filter((im) => im.dataset.landscape === id);
    last = $$('.ob', group).length - 1;
    $('.said b').textContent = tab.dataset.place;
    $('.said span').textContent = tab.dataset.text;
    $('.origin').textContent = tab.dataset.origin;
    $('.north').style.setProperty('--north', tab.dataset.north + 'deg');
    goal = stopAt === undefined ? last : stopAt;
    ended = false;
    load();
    scene.classList.add('swap');
    show(goal);
    nodes.forEach((n, k) => n.setAttribute('aria-pressed', String(k === goal)));
  }

  $$('.ob,.fu').forEach((b) => b.addEventListener('click', () => { stop(); go(nodes.indexOf(b)); }));
  $$('.pp').forEach((b) => b.addEventListener('click', play));
  $$('.time').forEach((e) => e.addEventListener('keydown', (k) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[k.key], i = nodes.indexOf(k.target.closest('button'));
    if (!d || i < 0) return;
    k.preventDefault();
    if (nodes[i + d]) { nodes[i + d].focus(); stop(); go(i + d); }
  }));
  tabs.forEach((b) => b.addEventListener('click', () => { pick(b); announce(at); }));

  // Crossing the mobile breakpoint swaps the image set and keeps the selected stop.
  let small = narrow();
  new ResizeObserver(() => {
    if (narrow() !== small) { small = narrow(); pick(tabs.find((b) => b.getAttribute('aria-pressed') === 'true'), goal); }
    else if (edge) draw();
  }).observe(scene);

  pick(tabs[0]);
  new IntersectionObserver((seen, watcher) => {
    if (seen.some((s) => s.isIntersecting)) { watcher.disconnect(); near = true; load(); }
  }, { rootMargin: '600px' }).observe(root);
})();
