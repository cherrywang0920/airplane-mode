(() => {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const $ = id => document.getElementById(id);
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* ---------- Cabin lighting by phase ---------- */
  const phases = document.querySelectorAll('.phase');
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) document.body.dataset.theme = e.target.dataset.theme; });
  }, { rootMargin: '-45% 0px -45% 0px' });
  phases.forEach(s => io.observe(s));

  /* ---------- Boarding: split-flap board + pass ---------- */
  const CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  function flap(el, delay) {
    const final = el.textContent;
    let n = 0;
    setTimeout(function tick() {
      n++;
      el.textContent = final.split('').map((c, i) => (c === ' ' || n > 6 + i) ? c : CH[(Math.random() * CH.length) | 0]).join('');
      if (n < 8 + final.length) setTimeout(tick, 45); else el.textContent = final;
    }, delay);
  }
  const boardIO = new IntersectionObserver(es => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
        document.querySelectorAll('[data-flap]').forEach((el, i) => flap(el, (i % 5) * 60 + Math.floor(i / 5) * 90));
      setTimeout(() => $('pass').classList.add('in'), 500);
      boardIO.disconnect();
    });
  }, { threshold: .35 });
  boardIO.observe($('board'));

  const bc = $('barcode');
  for (let i = 0; i < 26; i++) { const b = document.createElement('i'); b.style.width = (1 + ((rand() * 3) | 0)) + 'px'; bc.appendChild(b); }

  /* ---------- Phone 1: build home + tracks ---------- */
  const pal = ['#ff9f43', '#2f80ed', '#34c759', '#ff453a', '#af52de', '#ffd60a', '#5ac8fa', '#ff6b9a', '#1b2130', '#f2f2f7'];
  const apps = $('apps');
  for (let i = 0; i < 20; i++) { const a = document.createElement('i'); a.style.background = pal[(rand() * pal.length) | 0]; apps.appendChild(a); }
  const tracks = $('tracks');
  const covs = ['#6f8fd8', '#c58fb7', '#f0b68a', '#3a6b5c', '#9b5de5'];
  for (let i = 0; i < 5; i++) {
    const t = document.createElement('div');
    t.className = 'track' + (i === 0 ? ' playing' : '');
    t.innerHTML = `<span class="t-cov" style="background:${covs[i]}"></span><span class="t-lines"><i style="width:${55 + rand() * 35}%"></i><i style="width:${30 + rand() * 25}%"></i></span><span class="dl">↓</span>`;
    tracks.appendChild(t);
  }

  /* ---------- Album thumbnails ---------- */
  function qrSVG() {
    let s = '<svg viewBox="0 0 21 21"><rect width="21" height="21" fill="#fff"/>';
    for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) {
      const finder = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
      if (finder) continue;
      if (rand() > .55) s += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
    }
    [[0, 0], [14, 0], [0, 14]].forEach(([x, y]) => s += `<rect x="${x}" y="${y}" width="7" height="7"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`);
    return s + '</svg>';
  }
  const types = ['qr', 'code', 'email', 'ticket', 'qr', 'black', 'chat', 'email', 'map', 'code', 'qr', 'ticket', 'email', 'black', 'qr', 'code', 'chat', 'ticket', 'email', 'qr', 'map', 'code', 'black', 'qr', 'email', 'ticket', 'qr', 'chat'];
  const keep = new Set([6, 16, 20]); // a few that survive
  const grid = $('alGrid');
  const thumbs = types.map((t, i) => {
    const d = document.createElement('div');
    d.className = 'thumb';
    let inner = '';
    if (t === 'qr') { d.classList.add('th-qr'); inner = qrSVG(); }
    else if (t === 'code') { d.classList.add('th-code'); inner = `Confirmation<b>${Array.from({ length: 6 }, () => CH[(rand() * 36) | 0]).join('')}</b>`; }
    else if (t === 'email') { d.classList.add('th-lines'); inner = '<i class="h"></i><i></i><i></i><i style="width:70%"></i><i></i>'; }
    else if (t === 'ticket') { d.classList.add('th-ticket'); inner = '<i style="width:50%"></i><i></i><i style="width:80%"></i>'; }
    else if (t === 'black') d.classList.add('th-black');
    else if (t === 'chat') { d.classList.add('th-chat'); inner = '<i></i><i class="me"></i><i></i><i class="me"></i>'; }
    else if (t === 'map') d.classList.add('th-map');
    d.innerHTML = inner + '<span class="chk"></span>';
    grid.appendChild(d);
    return { el: d, del: !keep.has(i) };
  });
  const dels = thumbs.filter(t => t.del);

  /* ---------- Window: fields, blocks, clouds ---------- */
  const fields = $('fields'), blocks = $('blocks');
  const fc = ['#a8bd8e', '#8fa877', '#b9c39a', '#c9b98f', '#97b083'];
  for (let i = 0; i < 40; i++) {
    const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    r.setAttribute('x', rand() * 400 - 20); r.setAttribute('y', rand() * 300 - 20);
    r.setAttribute('width', 30 + rand() * 60); r.setAttribute('height', 20 + rand() * 50);
    r.setAttribute('fill', fc[(rand() * fc.length) | 0]); fields.appendChild(r);
  }
  for (let i = 0; i < 160; i++) {
    const x = 120 + rand() * 260, y = 90 + rand() * 170;
    const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    r.setAttribute('x', x); r.setAttribute('y', y);
    r.setAttribute('width', 4 + rand() * 8); r.setAttribute('height', 4 + rand() * 8);
    r.setAttribute('fill', rand() > .5 ? '#d8d4cc' : '#bfbab1'); blocks.appendChild(r);
  }
  const wc = $('wClouds');
  const clouds = [];
  for (let i = 0; i < 9; i++) {
    const c = document.createElement('div');
    c.className = 'cloud';
    const w = 160 + rand() * 180, side = i % 2 ? 1 : -1;
    const x = 20 + rand() * 60, y = 10 + rand() * 80;
    Object.assign(c.style, { width: w + 'px', height: w * .55 + 'px', left: `calc(${x}% - ${w / 2}px)`, top: `calc(${y}% - ${w * .27}px)` });
    wc.appendChild(c);
    clouds.push({ el: c, side, sp: .6 + rand() * .8 });
  }

  /* ---------- Scrub driver ---------- */
  const scrubs = [...document.querySelectorAll('.scrub')];
  const prog = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };
  const state = {};
  const once = (k, v, fn) => { if (state[k] !== v) { state[k] = v; fn(v); } };

  const renderers = {
    airplane(p) {
      const down = ease(seg(p, .06, .22)), up = ease(seg(p, .52, .62));
      $('cc').style.transform = `translateY(${(-1 + down + up * -1) * 100}%)`;
      once('plane', p > .3, on => {
        $('tgPlane').classList.toggle('on', on); $('tgPlane').classList.toggle('pulse', on);
        $('tgCell').classList.toggle('on', !on); $('tgWifi').classList.toggle('on', !on);
        $('phone1').classList.toggle('offline', on);
      });
      once('nc', p > .42, on => $('ccNc').classList.toggle('on', on));
      $('music').style.transform = `translateX(${(1 - ease(seg(p, .62, .78))) * 100}%)`;
      const cap = p < .06 ? 'Swipe down.' : p < .3 ? 'Control Center' : p < .42 ? 'Airplane mode on. Bluetooth stays on for the AirPods.' : p < .62 ? 'Noise cancellation on' : 'Downloaded. No connection needed.';
      once('cap1', cap, c => $('cap1').textContent = c);
    },
    album(p) {
      const selecting = p > .12 && p < .68;
      once('sel', selecting, on => { $('alSelect').textContent = on ? 'Cancel' : 'Select'; $('alBar').classList.toggle('show', on); });
      const n = Math.round(seg(p, .15, .55) * dels.length);
      dels.forEach((t, i) => t.el.classList.toggle('sel', i < n && p < .68));
      once('cnt', n, v => $('alCount').textContent = `${v} selected`);
      const gone = p > .68;
      once('gone', gone, g => {
        clearTimeout(state.goneTimer);
        if (g) {
          dels.forEach((t, i) => setTimeout(() => t.el.classList.add('gone'), i * 20));
          state.goneTimer = setTimeout(() => dels.forEach(t => t.el.style.display = 'none'), dels.length * 20 + 380);
        } else {
          dels.forEach(t => t.el.style.display = '');
          requestAnimationFrame(() => dels.forEach(t => t.el.classList.remove('gone')));
        }
      });
      const cap = p < .12 ? 'Screenshots · most never opened twice' : p < .68 ? 'Nothing else to do at 35,000 ft' : `Deleted ${dels.length} screenshots`;
      once('cap2', cap, c => $('cap2').textContent = c);
    },
    crop(p) {
      const chat = $('chat'), a = $('angry'), crop = $('crop');
      const W = chat.clientWidth, H = chat.clientHeight, pad = 8;
      const from = { l: 6, t: 6, w: W - 12, h: H - 12 };
      const to = { l: a.offsetLeft - pad, t: a.offsetTop - pad, w: a.offsetWidth + pad * 2, h: a.offsetHeight + pad * 2 };
      const k = ease(seg(p, .15, .6));
      const L = (x, y) => x + (y - x) * k;
      Object.assign(crop.style, { left: L(from.l, to.l) + 'px', top: L(from.t, to.t) + 'px', width: L(from.w, to.w) + 'px', height: L(from.h, to.h) + 'px' });
      crop.style.boxShadow = `0 0 0 999px rgba(5,8,16,${.62 * k})`;
      const f = seg(p, .64, .68) - seg(p, .68, .76);
      $('flash').style.opacity = clamp(f) * .9;
      const cap = p < .15 ? 'The whole conversation' : p < .64 ? 'Choosing where to stop' : 'What gets sent';
      once('cap3', cap, c => $('cap3').textContent = c);
    },
    curtain(p) {
      const k = ease(seg(p, .42, .82));
      $('curL').style.transform = `translateX(${-102 + 102 * k}%)`;
      $('curR').style.transform = `translateX(${102 - 102 * k}%)`;
      const cap = p < .42 ? 'Row 2, on the way down the aisle' : p < .82 ? 'Curtain closing' : 'Closed for the rest of the flight';
      once('cap4', cap, c => $('cap4').textContent = c);
    },
    window(p) {
      $('wShade').style.transform = `translateY(${-96 * ease(seg(p, 0, .2))}%)`;
      const part = ease(seg(p, .22, .7));
      clouds.forEach(c => { c.el.style.transform = `translateX(${c.side * part * 160 * c.sp}%)`; c.el.style.opacity = 1 - part * .9; });
      const g = ease(seg(p, .2, 1));
      $('wGround').style.transform = `scale(${.45 + g * 1.4}) translateY(${(1 - g) * 18}%)`;
      $('wSky').style.filter = `brightness(${1 + g * .15})`;
      const cap = p < .2 ? 'Shade up' : p < .7 ? 'Through the clouds' : 'Shanghai';
      once('cap5', cap, c => $('cap5').textContent = c);
    }
  };

  /* ---------- Globe tracker ---------- */
  const YVR = [-123.18, 49.19], PVG = [121.81, 31.14];
  const R_KM = 6371, FLIGHT_MIN = 12 * 60;
  const svg = d3.select('#globe');
  const S = 200;
  const proj = d3.geoOrthographic().scale(92).translate([S / 2, S / 2]).clipAngle(90).precision(.5);
  const path = d3.geoPath(proj);
  const interp = d3.geoInterpolate(YVR, PVG);
  const totalKm = d3.geoDistance(YVR, PVG) * R_KM;
  const routeAll = { type: 'LineString', coordinates: d3.range(0, 1.0001, .01).map(interp) };

  const defs = svg.append('defs');
  const halo = defs.append('radialGradient').attr('id', 'halo');
  halo.append('stop').attr('offset', '82%').attr('stop-color', '#6fb2ff').attr('stop-opacity', .25);
  halo.append('stop').attr('offset', '100%').attr('stop-color', '#6fb2ff').attr('stop-opacity', 0);
  svg.append('circle').attr('class', 'halo').attr('cx', S / 2).attr('cy', S / 2).attr('r', 104);
  const sphere = svg.append('path').attr('class', 'sphere').datum({ type: 'Sphere' });
  const grat = svg.append('path').attr('class', 'grat').datum(d3.geoGraticule10());
  const land = svg.append('path').attr('class', 'land');
  const rAll = svg.append('path').attr('class', 'route-all').datum(routeAll);
  const rDone = svg.append('path').attr('class', 'route-done');
  const cities = [{ n: 'YVR', c: YVR }, { n: 'PVG', c: PVG }];
  const cityG = svg.selectAll('.city').data(cities).enter().append('g').attr('class', 'city');
  cityG.append('circle').attr('r', 2.6);
  cityG.append('text').attr('dx', 5).attr('dy', -4).text(d => d.n);
  const plane = svg.append('path').attr('class', 'plane')
    .attr('d', 'M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z');

  let landGeo = null;
  fetch('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/land-110m.json')
    .then(r => r.json())
    .then(topo => { landGeo = topojson.feature(topo, topo.objects.land); land.datum(landGeo); drawGlobe(); })
    .catch(() => {});

  let rot = [-YVR[0], -YVR[1] * .7, 0];
  let flightT = 0;

  function drawGlobe() {
    proj.rotate(rot);
    sphere.attr('d', path); grat.attr('d', path); rAll.attr('d', path);
    if (landGeo) land.attr('d', path);
    const tt = Math.max(flightT, .0001);
    rDone.datum({ type: 'LineString', coordinates: d3.range(0, tt + 1e-9, Math.max(tt / 40, .0005)).map(interp).concat([interp(tt)]) }).attr('d', path);
    const center = proj.invert([S / 2, S / 2]);
    cityG.attr('display', d => d3.geoDistance(d.c, center) < Math.PI / 2 ? null : 'none')
      .attr('transform', d => { const [x, y] = proj(d.c); return `translate(${x},${y})`; });
    const a = proj(interp(flightT)), b = proj(interp(Math.min(1, flightT + .01)));
    const back = proj(interp(Math.max(0, flightT - .01)));
    const ang = Math.atan2(b[1] - back[1], b[0] - back[0]) * 180 / Math.PI + 90;
    plane.attr('transform', `translate(${a[0]},${a[1]}) rotate(${ang}) scale(.62) translate(-12,-12)`);
  }

  const doors = document.querySelector('[data-phase="doors"]');
  const descent = document.querySelector('[data-phase="descent"]');
  const tracker = $('tracker');
  function flightProgress() {
    const top = doors.getBoundingClientRect().top + scrollY - innerHeight * .5;
    const end = descent.getBoundingClientRect().bottom + scrollY - innerHeight;
    return clamp((scrollY - top) / (end - top));
  }
  function altitude(t) {
    if (t <= 0) return 0;
    if (t < .07) return 35000 * ease(t / .07);
    if (t > .86) return 35000 * (1 - ease(seg(t, .86, 1)));
    return 35000;
  }

  /* ---------- Main loop ---------- */
  let ticking = false;
  function frame() {
    ticking = false;
    scrubs.forEach(s => { const r = renderers[s.dataset.scrub]; if (r) r(prog(s)); });

    flightT = flightProgress();
    tracker.classList.toggle('hidden', scrollY < innerHeight * .55);
    $('trFill').style.width = (flightT * 100) + '%';
    const mins = Math.round(FLIGHT_MIN * (1 - flightT));
    $('trTime').textContent = flightT >= 1 ? 'Arrived' : `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, '0')}m`;
    $('trAlt').textContent = Math.round(altitude(flightT) / 100) * 100 === 0 ? (flightT >= 1 ? 'On ground' : 'At gate') : `${(Math.round(altitude(flightT) / 100) * 100).toLocaleString()} ft`;
    $('trDist').textContent = `${Math.round(totalKm * (1 - flightT)).toLocaleString()} km`;

    // ease globe rotation toward the plane
    const [lon, lat] = interp(flightT);
    const target = [-lon, -lat * .7, 0];
    let d0 = target[0] - rot[0];
    d0 = ((d0 + 540) % 360) - 180;
    rot = [rot[0] + d0 * .15, rot[1] + (target[1] - rot[1]) * .15, 0];
    drawGlobe();
    if (Math.abs(d0) > .05 || Math.abs(target[1] - rot[1]) > .05) request();
  }
  function request() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
  request();
})();
