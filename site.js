// Fill these in when the first public build is out; until then the page says there is none.
const RELEASES = [
  { name: 'macOS', kind: 'Apple silicon, .dmg', url: '' },
  { name: 'Linux', kind: 'x86-64, AppImage or .tar.gz', url: '' },
];

const $ = (id) => document.getElementById(id);
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/** Source as lines of HTML; `lit` marks the lines that matter. */
function source(text, lit = []) {
  return text.split('\n').map((line, i) => {
    const html = esc(line)
      .replace(/("[^"]*")|\b(public|final|class|int|void|return|if|new|String|boolean|static|interface)\b(?!-)|(\.(?:end )?method|\.registers|\b(?:const\/16|sub-int|if-\w+|invoke-\w+|iget-\w+|move-result(?:-object)?|return(?:-void|-object)?|goto)\b)|\b(0x[0-9a-f]+|\d+)\b/g,
        (m, s, k, op, n) => (s ? `<span class="s">${s}</span>` : k || op ? `<span class="k">${m}</span>` : `<span class="n">${n}</span>`));
    return `<span class="l${lit.includes(i) ? ' lit' : ''}">${html || ' '}</span>`;
  }).join('');
}
/** Marks one button of a group as the chosen one. */
const choose = (buttons, chosen) => buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === chosen)));

// Downloads.
{
  $('downloads').innerHTML = RELEASES.map(({ name, kind, url }) => {
    const inner = `<span><b>${name}</b> <span>${kind}</span></span><span>${url ? 'Download' : 'Coming soon'}</span>`;
    return `<li>${url ? `<a href="${url}">${inner}</a>` : `<div>${inner}</div>`}</li>`;
  }).join('');
  if (RELEASES.some((r) => r.url)) $('get-say').textContent = 'Everything Atlas needs comes with it. There is no Java or Android SDK to install.';
}

/** Planets: one lit ball per colour and kind, its star on the left. Drawn once, then only placed. */
const balls = {};
function planet(c, kind) {
  return balls[c + kind] ??= (() => {
    const S = 256, b = Object.assign(document.createElement('canvas'), { width: S, height: S }), q = b.getContext('2d'), R = S / 2 - 4, m = S / 2;
    const n = (i) => Math.abs(Math.sin(i * 91.7 + kind * 17) * 43758.5) % 1;
    q.beginPath(); q.arc(m, m, R, 0, 7); q.clip();
    q.fillStyle = c; q.fillRect(0, 0, S, S);
    q.translate(m, m); q.rotate(0.5 + kind); q.translate(-m, -m);
    if (kind < 2) for (let i = 0; i < 15; i++) { // clouds in bands
      const y = n(i) * S, w = 3 + 16 * n(i + 40);
      q.strokeStyle = i % 2 ? `rgba(255,255,255,${0.06 + 0.16 * n(i + 80)})` : `rgba(0,8,24,${0.08 + 0.22 * n(i + 80)})`; q.lineWidth = w;
      q.beginPath(); for (let x = -40; x <= S + 40; x += 12) q.lineTo(x, y + Math.sin(x * 0.03 + i) * 4); q.stroke();
    } else for (let i = 0; i < 34; i++) { // craters
      const x = n(i) * S, y = n(i + 50) * S, r = 3 + 15 * n(i + 90) ** 2;
      q.fillStyle = 'rgba(0,8,24,.24)'; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill();
      q.strokeStyle = 'rgba(255,255,255,.16)'; q.lineWidth = 1.5; q.beginPath(); q.arc(x + 1.5, y + 1.5, r, 0, 7); q.stroke();
    }
    q.setTransform(1, 0, 0, 1, 0, 0);
    const f = q.createRadialGradient(m - R * 0.75, m, R * 0.1, m - R * 0.55, m, R * 1.65);
    f.addColorStop(0, 'rgba(255,250,235,.5)'); f.addColorStop(0.25, 'rgba(255,250,235,.05)'); f.addColorStop(0.55, 'rgba(3,6,14,.6)'); f.addColorStop(0.85, 'rgba(3,6,14,.96)');
    q.fillStyle = f; q.fillRect(0, 0, S, S);
    return b;
  })();
}
/** Runs `draw(ms)` about 30 times a second while the element is on screen; once if motion is unwanted. */
function film(el, draw) {
  let seen = false, frame = 0, last = 0;
  const tick = (t) => { frame = 0; if (!seen || calm.matches) return; if (t - last > 30) { draw(Math.min(100, t - last)); last = t; } frame = requestAnimationFrame(tick); };
  const go = () => { if (!frame && seen && !calm.matches) frame = requestAnimationFrame(tick); };
  const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }); eye.observe(el);
  calm.addEventListener('change', () => { draw(0); go(); });
}
addEventListener('scroll', () => document.querySelector('.top').classList.toggle('on', scrollY > innerHeight * 0.6), { passive: true });

// The Atlas window.
{
  const icons = {
    Map: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    Screens: '<rect x="3" y="4" width="8" height="14" rx="1.8"/><rect x="13" y="6" width="8" height="14" rx="1.8"/>',
    Exposure: '<path d="M12 3 3 7.5l9 4.5 9-4.5zM3 12l9 4.5 9-4.5M3 16.5 12 21l9-4.5"/>',
    Specs: '<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6M9 16h6"/>',
    Patches: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
    Jobs: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
    Devices: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
    Claude: '<path d="M4 5h16v11H9l-5 4z"/><path d="m8 9 2 1.5L8 12M12 12h4"/>',
    Board: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16"/>',
  };
  $('a-nav').innerHTML = Object.entries(icons).map(([n, p]) => `<li${n === 'Map' ? ' class="on"' : ''}><svg viewBox="0 0 24 24">${p}</svg>${n}</li>`).join('');

  // x, y and r are parts of the free space between the panels. `rings` holds how many classes circle on each orbit.
  const areas = [
    { name: 'Stock', c: '#cda686', x: 0.47, y: 0.5, r: 0.37, rings: [9, 16, 24, 31], cls: 'StockCount', apk: 'c.a.f', by: 'Kotlin metadata',
      about: 'Works out how many items are free and asks for a refill when too few are left.',
      facts: ['Reserved items are subtracted first', 'Below the minimum, a refill is ordered', '?Who sets the minimum'],
      near: [['Scanner', 'c.a.d'], ['Refills', 'c.a.h']], lit: [2, 6],
      java: 'public final void a(b.c cVar, int i, int i2) {\n    int i3 = i - i2;\n    if (i3 < this.b.a()) {\n        this.c.a(cVar);\n    }\n}',
      smali: '.method public final a(Lb/c;II)V\n    .registers 6\n    sub-int v0, p2, p3\n    iget-object v1, p0, Lc/a/f;->b:Lc/a/k;\n    invoke-virtual {v1}, Lc/a/k;->a()I\n    move-result v1\n    if-ge v0, v1, :cond_e\n    iget-object v1, p0, Lc/a/f;->c:Lc/a/h;\n    invoke-virtual {v1, p1}, Lc/a/h;->a(Lb/c;)V\n    :cond_e\n    return-void\n.end method' },
    { name: 'Server', c: '#88aba7', x: 0.13, y: 0.3, r: 0.19, rings: [7, 13, 18], cls: 'StockApi', apk: 'c.d.b', by: 'String constants',
      about: 'Sends counted stock to the warehouse server and fetches the minimum for each item.',
      facts: ['Counts go out in one request', 'The minimum comes back as a number', '?How the server picks the minimum'],
      near: [['StockCount', 'c.a.f'], ['SyncJob', 'c.d.e']], lit: [1, 4],
      java: 'public final int a(String str) {\n    f fVar = this.a.a("/v2/minimum", str);\n    return fVar.c("minimum");\n}',
      smali: '.method public final a(Ljava/lang/String;)I\n    .registers 4\n    iget-object v0, p0, Lc/d/b;->a:Lc/d/a;\n    const-string v1, "/v2/minimum"\n    invoke-virtual {v0, v1, p1}, Lc/d/a;->a(Ljava/lang/String;Ljava/lang/String;)Lc/d/f;\n    move-result-object v0\n    const-string v1, "minimum"\n    invoke-virtual {v0, v1}, Lc/d/f;->c(Ljava/lang/String;)I\n    move-result v0\n    return v0\n.end method' },
    { name: 'Storage', c: '#a097ba', x: 0.85, y: 0.25, r: 0.17, rings: [6, 11, 16], cls: 'StockTable', apk: 'c.e.a', by: 'Room table',
      about: 'Keeps counts on the device, so scanning goes on without a connection.',
      facts: ['Unsent counts are kept in their own column', '?Nothing found that deletes old counts'],
      near: [['StockCount', 'c.a.f'], ['SyncJob', 'c.d.e']], lit: [1, 3],
      java: 'public final void a(String str, int i) {\n    this.a.a("UPDATE stock SET counted = ?, sent = 0 WHERE item = ?", i, str);\n}',
      smali: '.method public final a(Ljava/lang/String;I)V\n    .registers 5\n    iget-object v1, p0, Lc/e/a;->a:Lc/e/c;\n    const-string v0, "UPDATE stock SET counted = ?, sent = 0 WHERE item = ?"\n    invoke-virtual {v1, v0, p2, p1}, Lc/e/c;->a(Ljava/lang/String;ILjava/lang/String;)V\n    return-void\n.end method' },
    { name: 'Reader', c: '#86a5bd', x: 0.84, y: 0.77, r: 0.18, rings: [7, 12, 17], cls: 'Scanner', apk: 'c.a.d', by: 'Layout binding',
      about: 'Turns the signal of the handheld reader into an item and a count.',
      facts: ['The same item within a second is counted once', '?What the reader sends on a failed scan'],
      near: [['StockCount', 'c.a.f'], ['Deliveries', 'c.b.a']], lit: [1, 9],
      java: 'public final void a(b.c cVar, int i) {\n    if (cVar.equals(this.d) && this.e.a() < 1000) {\n        return;\n    }\n    this.f.a(cVar, i, this.g.b(cVar));\n}',
      smali: '.method public final a(Lb/c;I)V\n    .registers 6\n    iget-object v0, p0, Lc/a/d;->d:Lb/c;\n    invoke-virtual {p1, v0}, Lb/c;->equals(Ljava/lang/Object;)Z\n    move-result v0\n    if-eqz v0, :cond_13\n    iget-object v0, p0, Lc/a/d;->e:Lc/a/e;\n    invoke-virtual {v0}, Lc/a/e;->a()I\n    move-result v0\n    const/16 v1, 0x3e8\n    if-ge v0, v1, :cond_13\n    return-void\n    :cond_13\n    iget-object v0, p0, Lc/a/d;->g:Lc/a/g;\n    invoke-virtual {v0, p1}, Lc/a/g;->b(Lb/c;)I\n    move-result v0\n    iget-object v1, p0, Lc/a/d;->f:Lc/a/f;\n    invoke-virtual {v1, p1, p2, v0}, Lc/a/f;->a(Lb/c;II)V\n    return-void\n.end method' },
  ];
  const clouds = [['OkHttp', 0.12, 0.8, 0.13], ['Room', 0.66, 0.93, 0.075], ['Kotlin', 0.67, 0.09, 0.075]];
  // Names that can be read on the planets of the first area while the camera is close.
  const names = { 200: 'StockCount c.a.f', 201: 'Returns c.a.q', 202: 'Shelf c.a.t', 203: 'Item c.a.b', 204: 'Labels c.a.n', 206: 'Count c.a.c', 220: 'Unit c.a.w', 222: 'Refills c.a.h', 223: 'Order c.a.j', 100: 'Barcode c.a.e', 114: 'Limits c.a.k', 115: 'Deliveries c.b.a', 113: 'Batch c.a.m', 1: 'StockRules c.a.p', 2: 'Lock c.a.r', 300: 'Printer c.a.u', 301: 'Scale c.a.y', 328: 'Export c.a.x' };
  const canvas = $('space'), g = canvas.getContext('2d'), buttons = [], app = $('app'), hero = $('hero');
  let now = areas[0], lang = 'java', W = 0, H = 0, box = [0, 0, 0, 0], turn = 0, over = null, pull = 0, intro = calm.matches ? 1 : 0, queued = 0;
  const rnd = (i) => Math.abs(Math.sin(i * 91.7 + 3) * 43758.5) % 1;
  const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), part = (a, b) => Math.min(1, Math.max(0, (pull - a) / (b - a)));

  function code() {
    $('code-name').textContent = `${now.cls} ${now.apk}`;
    $('code').innerHTML = source(now[lang], [now.lit[lang === 'java' ? 0 : 1]]);
    const pre = $('code').parentElement, lit = pre.querySelector('.lit');
    pre.scrollTop = Math.max(0, lit.offsetTop - $('code').offsetTop - pre.clientHeight / 2);
  }
  function open(area) {
    now = area;
    choose(buttons, buttons[areas.indexOf(area)]);
    $('dossier').innerHTML = `<small>Dossier</small><strong>${area.cls}</strong><p>${area.apk}, named by ${area.by}</p><p>${area.about}</p>
      <small>What research established</small><ul>${area.facts.map((f) => (f[0] === '?' ? `<li class="open">${f.slice(1)}</li>` : `<li>${f}</li>`)).join('')}</ul>
      <small>Works with</small>${area.near.map(([n, a]) => `<p class="row">${n}<span>${a}</span></p>`).join('')}`;
    code(); shoot();
  }

  // Where things sit in the window, and how the camera sees them from closer by.
  const home = (a) => [box[0] + a.x * box[2], box[1] + a.y * box[3], a.r * Math.min(box[2] * 0.57, box[3])];
  let cam = { k: 1, x: 0, y: 0, fx: 0, fy: 0 };
  function aim() {
    const [fx, fy, r] = home(areas[0]), small = W < 820, e = ease(part(0, 0.8));
    const near = ((small ? 1.05 * W : 0.5 * W) / r) * (1.35 - 0.35 * (1 - (1 - intro) ** 3));
    const x = W * (small ? 0.98 : 1.02), y = H * (small ? 0.2 : 0.4);
    cam = { k: near ** (1 - e), x: x + (fx - x) * e, y: y + (fy - y) * e, fx, fy };
  }
  const spot = (a) => { const [x, y, r] = home(a); return [cam.x + (x - cam.fx) * cam.k, cam.y + (y - cam.fy) * cam.k, r * cam.k]; };
  const glow = (x, y, r, rgba) => { if (x + r < 0 || x - r > W || y + r < 0 || y - r > H) return; const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, rgba); f.addColorStop(1, 'transparent'); g.fillStyle = f; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
  const label = (t, x, y, weight, colour, size = 13) => {
    g.font = `${weight} ${size}px -apple-system, 'Segoe UI', Archivo, sans-serif`;
    g.textAlign = 'center'; g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = '#04060c'; g.strokeText(t, x, y); g.fillStyle = colour; g.fillText(t, x, y);
  };
  function shoot() {
    if (!W) return;
    aim();
    const d = canvas.width / W, close = Math.min(1, Math.max(0, (cam.k - 2) / 2)), wide = Math.min(1, Math.max(0, 2 - cam.k));
    g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = '#04060c'; g.fillRect(0, 0, W, H);
    // Far stars move less than the map does.
    const far = 1 + Math.log(cam.k) * 0.16;
    for (let i = 0; i < 420; i++) { const s = rnd(i) ** 4; g.fillStyle = `rgba(200,215,255,${0.14 + 0.6 * s})`; g.fillRect(W / 2 + (rnd(i + 500) - 0.5) * W * 1.5 * far, H / 2 + (rnd(i + 900) - 0.5) * H * 1.5 * far, 1 + s, 1 + s); }
    glow(W * 0.35, H * 0.15, W * 0.5, 'rgba(60,80,112,.14)');
    clouds.forEach(([name, x, y, r], n) => {
      const [cx, cy, cr] = spot({ x, y, r });
      if (cx + cr * 2 < 0 || cx - cr * 2 > W || cy + cr * 2 < 0 || cy - cr * 2 > H) return;
      for (let i = 0; i < 7; i++) glow(cx + (rnd(i + n * 9) - 0.5) * cr * 1.3, cy + (rnd(i + n * 9 + 50) - 0.5) * cr, cr * (0.6 + 0.6 * rnd(i + n)), 'rgba(96,124,176,.17)');
      for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(159,179,200,.5)'; g.fillRect(cx + (rnd(i + n * 40) - 0.5) * cr * 1.7, cy + (rnd(i + n * 40 + 90) - 0.5) * cr * 1.3, 1.8, 1.8); }
      if (W > 560 && wide) { g.globalAlpha = wide; label(name, cx, cy + 4, 500, '#9fb0c8'); g.globalAlpha = 1; }
    });
    const from = spot(areas[0]);
    for (const a of areas.slice(1)) {
      const [x, y] = spot(a);
      g.strokeStyle = 'rgba(150,185,240,.28)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(from[0], from[1]);
      g.quadraticCurveTo((from[0] + x) / 2, (from[1] + y) / 2 - 24 * cam.k, x, y); g.stroke();
    }
    let pin = null;
    areas.forEach((a, n) => {
      const [x, y, r] = spot(a), on = a === now, outer = r * 1.1;
      if (x + outer * 1.4 < 0 || x - outer * 1.4 > W || y + outer * 1.4 < 0 || y - outer * 1.4 > H) return;
      g.fillStyle = `rgba(4,6,12,${1 - close})`; g.beginPath(); g.arc(x, y, outer, 0, 7); g.fill();
      glow(x, y, r * 1.35, a.c + '2b');
      glow(x, y, r * 0.42, 'rgba(236,220,190,.4)');
      if (close) { g.globalAlpha = close; glow(x, y, r * 0.95, 'rgba(214,190,156,.24)'); glow(x, y, r * 0.2, 'rgba(255,248,225,.95)'); g.globalAlpha = 1; }
      g.fillStyle = '#f6eddc'; g.beginPath(); g.arc(x, y, Math.max(3, r * 0.055), 0, 7); g.fill();
      a.rings.forEach((count, k) => {
        const o = r * (0.3 + 0.7 * (k + 1) / a.rings.length), way = k % 2 ? -1 : 1;
        g.strokeStyle = `rgba(150,185,240,${0.16 + 0.12 * close})`; g.lineWidth = 1; g.beginPath(); g.arc(x, y, o, 0, 7); g.stroke();
        for (let i = 0; i < count; i++) {
          const id = n * 1000 + k * 100 + i, t = (i / count) * Math.PI * 2 + rnd(k + n) * 6 + (way * turn) / (k + 2);
          const main = k === 2 && !i, s = Math.max(1.7, r * 0.031 * (0.75 + 0.75 * rnd(id)) * (main && !n ? 1 + 0.9 * close : 1));
          const px = x + Math.cos(t) * o, py = y + Math.sin(t) * o;
          if (on && main) pin = [px, py, s];
          if (px + s < 0 || px - s > W || py + s < 0 || py - s > H) continue;
          const dim = !main && rnd(id + 5) > 0.84;
          g.save(); g.translate(px, py); g.rotate(t); g.drawImage(planet(dim ? '#5a6675' : a.c, id % 4), -s, -s, 2 * s, 2 * s); g.restore();
          if (close && !n && names[id] && !(on && main) && py + s > 78) {
            const [name, apk] = names[id].split(' ');
            g.globalAlpha = close; label(name, px, py + s + 21, 600, '#eef4fd', 15); label(apk, px, py + s + 38, 400, '#93a3bb', 12.5); g.globalAlpha = 1;
          }
        }
      });
      g.globalAlpha = wide;
      if (on || a === over) { g.strokeStyle = on ? '#8fafcd' : 'rgba(143,175,205,.5)'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, outer, 0, 7); g.stroke(); }
      if (W > 560) label(a.name, x, y + outer + 17, on ? 700 : 500, '#e6eefb');
      g.globalAlpha = 1;
    });
    if (pin) {
      g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(pin[0], pin[1], pin[2] + 5 + 5 * close, 0, 7); g.stroke();
      if (close > 0.5 && now === areas[0]) { label(now.cls, pin[0], pin[1] + pin[2] + 40, 700, '#fff', 20); label(now.apk, pin[0], pin[1] + pin[2] + 60, 400, '#a9bbd4', 14); }
      else label(now.cls, pin[0], pin[1] - pin[2] - 12, 700, '#fff');
    }
  }
  function size() {
    const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height; canvas.width = W * d; canvas.height = H * d;
    // The window may be scaled while it comes in, so its layout box is measured, not what is seen.
    const body = app.querySelector('.a-body'), at = (q) => { const e = app.querySelector(q); return { l: app.offsetLeft + e.offsetLeft, t: app.offsetTop + body.offsetTop + e.offsetTop, r: app.offsetLeft + e.offsetLeft + e.offsetWidth, b: app.offsetTop + body.offsetTop + e.offsetTop + e.offsetHeight }; };
    const big = app.querySelector('.a-code').offsetWidth > 0, code = big && at('.a-code'), top = at('.a-areas').b, low = big ? code.t : at('.a-side').t;
    const x0 = big ? code.l : app.offsetLeft, x1 = big ? code.r : app.offsetLeft + app.offsetWidth;
    box = [x0, top + 6, x1 - x0, low - top - 24];
    scrolled();
  }
  function scrolled() {
    const r = hero.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
    pull = calm.matches ? (p > 0.35 ? 1 : 0) : p;
    const text = 1 - part(0.04, 0.3), win = ease(part(0.5, 0.86));
    hero.style.setProperty('--text', text); hero.style.setProperty('--win', win);
    app.classList.toggle('on', win > 0.9); app.inert = win < 0.5;
    $('title').inert = text < 0.3; $('title').style.pointerEvents = text < 0.3 ? 'none' : '';
    if (!queued) queued = requestAnimationFrame(() => { queued = 0; shoot(); });
  }
  const under = (e) => { if (pull < 0.86) return null; const r = canvas.getBoundingClientRect(); return areas.find((a) => { const [x, y, q] = spot(a); return Math.hypot(e.clientX - r.left - x, e.clientY - r.top - y) < q * 1.15; }) || null; };

  areas.forEach((a) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: a.name });
    b.style.setProperty('--c', a.c); b.addEventListener('click', () => open(a)); buttons.push(b); $('areas').append(b);
  });
  canvas.addEventListener('pointermove', (e) => { over = under(e); canvas.style.cursor = over ? 'pointer' : ''; if (calm.matches) shoot(); });
  canvas.addEventListener('pointerleave', () => { over = null; });
  canvas.addEventListener('click', (e) => { const a = under(e); if (a) open(a); });
  const langs = [...document.querySelectorAll('[data-lang]')];
  langs.forEach((b) => b.addEventListener('click', () => { lang = b.dataset.lang; choose(langs, b); code(); }));
  open(now);

  // Search in the window: by area, class, short name or words from the source.
  const find = $('find-in'), list = $('find-list'); let hits = [], at = 0;
  if (!/Mac|iPhone|iPad/.test(navigator.platform)) $('find-key').textContent = 'Ctrl K';
  const mark = () => [...list.children].forEach((li, i) => { li.setAttribute('aria-selected', String(i === at)); if (i === at) find.setAttribute('aria-activedescendant', li.id); });
  const close = () => { list.hidden = true; find.setAttribute('aria-expanded', 'false'); find.removeAttribute('aria-activedescendant'); };
  function search() {
    const q = find.value.trim().toLowerCase(), has = (...texts) => texts.some((t) => t.toLowerCase().includes(q));
    const near = areas.filter((a) => has(a.name, a.cls, a.apk)), rest = q.length > 2 ? areas.filter((a) => !near.includes(a) && has(a.about, ...a.facts, a.java, a.smali)) : [];
    hits = [...near, ...rest]; at = 0;
    list.innerHTML = hits.map((a, i) => `<li role="option" id="hit-${i}" style="--c:${a.c}">${a.cls} in ${a.name}<small>${near.includes(a) ? a.apk : !has(a.java, a.smali) ? 'in dossier' : 'in source'}</small></li>`).join('') || '<li role="presentation">Nothing found</li>';
    list.hidden = false; find.setAttribute('aria-expanded', 'true'); find.removeAttribute('aria-activedescendant'); if (hits.length) mark();
  }
  const take = (a) => { if (!a) return; open(a); find.value = ''; find.blur(); };
  find.addEventListener('focus', search); find.addEventListener('input', search); find.addEventListener('blur', close);
  find.addEventListener('keydown', (e) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step && hits.length) { e.preventDefault(); at = (at + step + hits.length) % hits.length; mark(); }
    if (e.key === 'Enter') take(hits[at]);
    if (e.key === 'Escape') { find.value = ''; find.blur(); }
  });
  // The list keeps the focus in the field until the click has landed.
  list.addEventListener('pointerdown', (e) => e.preventDefault()); list.addEventListener('mousedown', (e) => e.preventDefault());
  list.addEventListener('click', (e) => { const li = e.target.closest('[role=option]'); if (li) take(hits[[...list.children].indexOf(li)]); });
  $('find').addEventListener('click', (e) => { if (!list.contains(e.target)) find.focus(); });
  // The shortcut works only while the window is in view, so the browser keeps its own the rest of the time.
  addEventListener('keydown', (e) => {
    if (!(e.metaKey || e.ctrlKey) || e.shiftKey || e.altKey || e.code !== 'KeyK') return;
    const r = app.getBoundingClientRect();
    if (find.offsetParent && app.classList.contains('on') && r.top < innerHeight / 2 && r.bottom > innerHeight / 2) { e.preventDefault(); find.focus(); find.select(); }
  });
  const resized = new ResizeObserver(size); resized.observe(canvas); resized.observe($('dossier'));
  addEventListener('scroll', scrolled, { passive: true });
  film(canvas, (ms) => { turn += ms * 0.00004; intro = Math.min(1, intro + ms / 3500); shoot(); });
}

// What the work looks like: tabs over one window.
{
  const tabs = [...document.querySelectorAll('#tabs [role=tab]')];
  const show = (tab) => tabs.forEach((t) => {
    const view = $(t.getAttribute('aria-controls')), on = t === tab;
    t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; view.hidden = !on;
  });
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t));
    t.addEventListener('keydown', (e) => {
      const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (next === undefined) return;
      e.preventDefault(); const to = tabs[(next + tabs.length) % tabs.length]; show(to); to.focus();
    });
  });
  show(tabs[0]);

  const java = 'public final boolean a(String str) {\n    int i = this.b.getInt("tries", 0);\n    if (i >= 5) {\n        this.d.a(600000L);\n        return false;\n    }\n    boolean z = c.a(str).equals(this.b.getString("pin", null));\n    this.b.edit().putInt("tries", z ? 0 : i + 1).apply();\n    return z;\n}';
  const facts = [...document.querySelectorAll('#facts button')];
  const pick = (b) => {
    const lines = b.dataset.lines ? b.dataset.lines.split(',').map(Number) : [];
    choose(facts, b); $('pin').innerHTML = source(java, lines);
    $('pin-say').textContent = lines.length ? 'The marked lines are what this finding rests on.' : 'No line in the app answers this, so it stays open.';
  };
  facts.forEach((b) => b.addEventListener('click', () => pick(b)));
  pick(facts[0]);

  $('runs').innerHTML = [0, 100, 500, 1000, 5000, 20000].map((n) => { const d = Math.min(30, Math.floor(n / 100) * 2); return `<li${d === 30 ? ' class="cap"' : ''}><span>${n.toLocaleString('en')}</span><i style="width:${d / 0.3}%"></i><span>${d} %</span></li>`; }).join('');
  $('recipe').innerHTML = source('{ "target": "c.b.e#d()Z",\n  "change": { "kind": "force-return",\n              "type": "boolean", "value": true } }');

  // One area up close: the restored name, and under it the name in the APK.
  const canvas = $('system'), g = canvas.getContext('2d');
  const orbits = [
    [['DiarySync', 'b.c.a', 200], ['Entry', 'b.a.d', 330], ['Mood', 'b.a.e', 80]],
    [['EntryTable', 'b.e.b', 148], ['DiaryApi', 'b.c.f', 262], ['Reminder', 'b.d.a', 20], ['NewEntry', 'b.b.c', 95]],
    [['Settings', 'b.b.h', 228], ['PhotoPicker', 'b.b.f', 318], ['', 'b.f.a', 52], ['CrashLog', 'b.g.a', 122], ['LockScreen', 'b.b.k', 183]],
  ];
  const draw = () => {
    const { width: W, height: H } = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    if (!W) return;
    canvas.width = W * d; canvas.height = H * d; g.scale(d, d);
    g.fillStyle = '#04060c'; g.fillRect(0, 0, W, H);
    const small = W < 480 || H < 480, x = W / 2, y = H / 2 - 8, rx = W / 2 - (small ? 48 : 90), ry = H / 2 - (small ? 48 : 78);
    for (let i = 0; i < 170; i++) { const n = (k) => Math.abs(Math.sin(i * 91.7 + k) * 43758.5) % 1; g.fillStyle = `rgba(200,215,255,${0.1 + 0.4 * n(1) ** 3})`; g.fillRect(n(2) * W, n(3) * H, 1.2, 1.2); }
    const glow = (r, c) => { const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, c); f.addColorStop(1, 'transparent'); g.fillStyle = f; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
    glow(Math.min(rx, ry) * 1.3, 'rgba(140,170,175,.10)'); glow(small ? 70 : 190, 'rgba(236,220,190,.42)');
    g.fillStyle = '#f4ead8'; g.beginPath(); g.arc(x, y, small ? 12 : 26, 0, 7); g.fill();
    g.textAlign = 'center'; g.lineJoin = 'round';
    const text = (t, tx, ty, font, colour) => { g.font = font; g.lineWidth = 4; g.strokeStyle = '#04060c'; g.strokeText(t, tx, ty); g.fillStyle = colour; g.fillText(t, tx, ty); };
    orbits.forEach((_, k) => { const p = [0.42, 0.72, 1][k]; g.strokeStyle = 'rgba(150,185,240,.2)'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, rx * p, ry * p, 0, 0, 7); g.stroke(); });
    orbits.forEach((classes, k) => classes.forEach(([name, apk, deg], i) => {
      const p = [0.42, 0.72, 1][k], t = deg * Math.PI / 180, px = x + Math.cos(t) * rx * p, py = y + Math.sin(t) * ry * p, on = !k && !i, r = small ? (on ? 13 : 9) : (on ? 44 : 17 + (deg % 5) * 3);
      g.save(); g.translate(px, py); g.rotate(Math.atan2(py - y, px - x)); g.drawImage(planet(name ? '#88aba7' : '#5a6675', (k * 3 + i) % 4), -r, -r, 2 * r, 2 * r); g.restore();
      if (on) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(px, py, r + 5, 0, 7); g.stroke(); }
      text(name || 'Unknown', px, py + r + (on ? (small ? 20 : 32) : small ? 16 : 22), `${on ? 700 : 550} ${small ? 12.5 : on ? 21 : 16}px -apple-system, 'Segoe UI', Archivo, sans-serif`, name ? '#fff' : '#a9b8c9');
      if (!small || on) text(apk, px, py + r + (on ? (small ? 35 : 52) : 40), "400 13px 'JetBrains Mono', monospace", '#93a3bb');
    }));
  };
  const fit = new ResizeObserver(draw); fit.observe(canvas);
  document.fonts?.ready.then(draw);
}

// Screens: what lies behind each part of the drawn screen.
{
  const parts = {
    book: ['Book a visit', 'Button #book', 'BookingFlow.start', 'Book a visit', 'Nothing yet, the visit is sent on the next screen'],
    visit: ['Dr. Winter', 'List row #visit', 'VisitList.open', 'Visit details', 'The number of the visit'],
    results: ['Your blood test is ready', 'Banner #results', 'ResultsLink.open', 'Test results', 'The number of the test'],
  };
  const spots = [...document.querySelectorAll('[data-pick]')];
  const show = (b) => {
    const [name, id, starts, leads, sends] = parts[b.dataset.pick];
    choose(spots, b);
    $('behind').innerHTML = `<strong>${name}</strong><code>${id}</code><dl><dt>Starts</dt><dd>${starts}</dd><dt>Leads to</dt><dd>${leads}</dd><dt>Passes on</dt><dd>${sends}</dd></dl>`;
  };
  spots.forEach((b) => b.addEventListener('click', () => show(b)));
  show(spots.find((b) => b.dataset.pick === 'book'));
}

// Exposure: lines from the ways in, through the app, to its servers.
{
  const box = $('flow'), svg = $('flow-lines');
  const lines = [['share', 'entry'], ['link', 'entry'], ['alarm', 'entry'], ['crash', 'third'], ['entry', 'sync', 'down'], ['sync', 'own', 'gold']];
  const draw = () => {
    const at = (n) => { const e = box.querySelector(`[data-n=${n}]`), l = e.offsetLeft, t = e.offsetTop; return { l, r: l + e.offsetWidth, t, b: t + e.offsetHeight, x: l + e.offsetWidth / 2, y: t + e.offsetHeight / 2 }; };
    svg.innerHTML = lines.map(([a, b, how]) => {
      const p = at(a), q = at(b), m = (p.r + q.l) / 2;
      return how === 'down' ? `<path class="gold" d="M${p.x} ${p.b}V${q.t}"/>` : `<path class="${how || ''}" d="M${p.r} ${p.y}C${m} ${p.y} ${m} ${q.y} ${q.l} ${q.y}"/>`;
    }).join('');
  };
  const sized = new ResizeObserver(draw); sized.observe(box);
}

// The night sea: moonlight on the water and a ship with its lantern lit.
{
  const canvas = $('sea'), g = canvas.getContext('2d');
  let W = 0, H = 0, time = 0, sky = null;
  const n = (i) => Math.abs(Math.sin(i * 127.1 + 11) * 43758.5) % 1;
  const place = () => (W < 820 ? { mx: W * 0.66, h: H * 0.72, s: 0.62 } : { mx: W * 0.82, h: H * 0.66, s: Math.min(1.5, W / 1100) });
  function paint() { // everything that stands still
    const d = Math.min(devicePixelRatio || 1, 2), { mx, h, s } = place();
    sky = Object.assign(document.createElement('canvas'), { width: W * d, height: H * d });
    const q = sky.getContext('2d'); q.scale(d, d);
    const up = q.createLinearGradient(0, 0, 0, h); up.addColorStop(0, '#04060c'); up.addColorStop(0.6, '#0e1828'); up.addColorStop(1, '#2f4259'); q.fillStyle = up; q.fillRect(0, 0, W, h + 1);
    const down = q.createLinearGradient(0, h, 0, H); down.addColorStop(0, '#1c2d42'); down.addColorStop(0.3, '#0b1523'); down.addColorStop(1, '#04060c'); q.fillStyle = down; q.fillRect(0, h, W, H - h);
    for (let i = 0; i < 220; i++) { q.fillStyle = `rgba(215,228,255,${0.1 + 0.6 * n(i) ** 4})`; q.fillRect(n(i + 300) * W, n(i + 600) * h * 0.85, 1.3, 1.3); }
    const my = h - 250 * s, light = q.createRadialGradient(mx, my, 0, mx, my, 520 * s); light.addColorStop(0, 'rgba(240,228,206,.42)'); light.addColorStop(0.25, 'rgba(180,200,235,.16)'); light.addColorStop(1, 'transparent'); q.fillStyle = light; q.fillRect(0, 0, W, h);
    q.fillStyle = '#efe6d4'; q.beginPath(); q.arc(mx, my, 46 * s, 0, 7); q.fill();
    q.fillStyle = 'rgba(205,190,160,.35)'; [[-14, -10, 11], [12, 6, 14], [-6, 18, 7], [18, -18, 6]].forEach(([x, y, r]) => { q.beginPath(); q.arc(mx + x * s, my + y * s, r * s, 0, 7); q.fill(); });
  }
  function ship(x, y, s) {
    g.save(); g.translate(x, y); g.rotate(Math.sin(time * 0.0006) * 0.022); g.scale(s, s);
    g.fillStyle = '#030811'; g.strokeStyle = '#030811'; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-118, -30); g.quadraticCurveTo(-100, 8, -76, 12); g.lineTo(82, 12); g.quadraticCurveTo(112, 0, 132, -36); g.quadraticCurveTo(60, -14, -52, -18); g.lineTo(-56, -34); g.closePath(); g.fill();
    g.lineWidth = 4; for (const [mx, top] of [[-62, -150], [4, -196], [68, -168]]) { g.beginPath(); g.moveTo(mx, -12); g.lineTo(mx, top); g.stroke(); }
    g.lineWidth = 3.5; g.beginPath(); g.moveTo(120, -30); g.lineTo(182, -62); g.stroke();
    // Square sails, fuller towards the wind.
    g.fillStyle = '#121c2b';
    for (const [mx, top, w] of [[-62, -144, 46], [4, -188, 60], [68, -160, 50]]) {
      const tall = (-34 - top) / 3;
      for (let i = 0; i < 3; i++) { const y0 = top + i * tall, a = w * (0.5 + 0.22 * i) , b = w * (0.62 + 0.22 * i); g.beginPath(); g.moveTo(mx - a, y0); g.lineTo(mx + a, y0); g.quadraticCurveTo(mx + b + 9, y0 + tall * 0.6, mx + b, y0 + tall - 5); g.quadraticCurveTo(mx, y0 + tall - 15, mx - b, y0 + tall - 5); g.quadraticCurveTo(mx - a + 9, y0 + tall * 0.5, mx - a, y0); g.fill(); }
    }
    g.beginPath(); g.moveTo(76, -150); g.lineTo(176, -60); g.quadraticCurveTo(118, -62, 84, -44); g.closePath(); g.fill();
    g.lineWidth = 1; g.strokeStyle = 'rgba(3,8,17,.8)'; g.beginPath(); g.moveTo(-62, -150); g.lineTo(-114, -32); g.moveTo(4, -196); g.lineTo(-62, -150); g.moveTo(4, -196); g.lineTo(68, -168); g.lineTo(180, -62); g.stroke();
    const lamp = 0.85 + 0.15 * Math.sin(time * 0.005), f = g.createRadialGradient(-108, -44, 0, -108, -44, 52); f.addColorStop(0, `rgba(232,200,152,${lamp})`); f.addColorStop(0.12, `rgba(226,186,132,${0.7 * lamp})`); f.addColorStop(1, 'transparent');
    g.fillStyle = f; g.fillRect(-160, -96, 104, 104);
    g.restore();
  }
  function draw(ms) {
    if (!W) return;
    time += ms;
    const { mx, h, s } = place();
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(sky, 0, 0);
    g.setTransform(canvas.width / W, 0, 0, canvas.width / W, 0, 0);
    // Glints widen and spread towards the viewer.
    for (let i = 0; i < 760; i++) {
      const z = n(i) ** 1.7, y = h + 3 + z * (H - h), spread = (30 + z * 330) * s, off = (n(i + 900) + n(i + 1800) - 1) * spread * 1.7;
      const shine = 0.5 + 0.5 * Math.sin(time * 0.0016 + n(i + 2700) * 40), len = (5 + 46 * z) * s * (0.5 + shine);
      g.fillStyle = `rgba(255,232,188,${0.55 * shine * Math.max(0.05, 1 - Math.abs(off) / spread) * (1 - 0.6 * z)})`;
      g.fillRect(mx + off - len / 2, y, len, 1 + 2.2 * z);
    }
    for (let i = 0; i < 260; i++) { const z = n(i + 50) ** 1.5, y = h + 4 + z * (H - h), len = (20 + 130 * z) * s; g.fillStyle = `rgba(120,165,225,${0.05 + 0.09 * n(i + 70)})`; g.fillRect((n(i + 400) * (W + 200) + time * 0.006 * (0.3 + z)) % (W + 200) - 100, y, len, 1 + z); }
    ship(mx - (W < 820 ? 70 : 95) * s, h + 4 + Math.sin(time * 0.0009) * 2, s * 0.95);
  }
  const sized = new ResizeObserver(() => { const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; if (!W) return; canvas.width = W * d; canvas.height = H * d; paint(); draw(0); });
  sized.observe(canvas);
  film(canvas, draw);
}
