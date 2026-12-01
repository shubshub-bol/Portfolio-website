// Claude Hop: a runner starring the Claude Code mascot (Claude Paglu).
// Jump (Space / Up / tap) over crawling bugs, duck (Down / swipe down) under flying ones, grab sparks.
// Hold jump to go higher. It speeds up, day turns to night, and the score flashes every 100.
const dlg = document.querySelector('.game');
const cv = dlg.querySelector('canvas');
const ctx = cv.getContext('2d');
const scoreEl = dlg.querySelector('.game__score');
const bestEl = dlg.querySelector('.game__best');
const hero = new Image();
hero.src = 'assets/icons/claude-code.svg';

let W = 640, H = 240, GROUND = 200, HX = 70, Z = 1;
function fit() {
  const phone = matchMedia('(max-width: 639px)').matches;
  // phones: a squarer world drawn 1.6x larger, so the mascot and bugs are big enough to see and tap
  if (phone) { Z = 1.6; W = 400; H = 300; GROUND = 250; HX = 46; } else { Z = 1; W = 640; H = 240; GROUND = 200; HX = 70; }
  cv.width = Math.round(W * Z); cv.height = Math.round(H * Z);
}
let best = 0;
try { best = +localStorage.getItem('bughop-best') || 0; } catch {}

let s, raf = 0, last = 0, holding = false, ducking = false;
function reset() {
  s = { y: GROUND, vy: 0, speed: 340, t: 0, score: 0, over: false, started: false, things: [], next: 1.1, sparkNext: 1.5,
        groundX: 0, clouds: [{ x: 120, y: 40 }, { x: 380, y: 70 }, { x: 560, y: 30 }], flash: 0, lastHundred: 0, night: 0 };
  holding = false; ducking = false;
}
const onGround = () => s.y >= GROUND - 0.5;

function press() {
  if (s.over) { if (performance.now() - s.overAt > 400) { reset(); s.started = true; } return; }
  s.started = true; holding = true;
  if (onGround() && !ducking) s.vy = -470;
}
function release() { holding = false; }

// obstacles: crawling bug sizes, clusters, and flying bugs at three heights
function spawnObstacle() {
  const fly = s.score > 80 && Math.random() < 0.35;
  if (fly) {
    const h = [GROUND - 22, GROUND - 46, GROUND - 74][Math.floor(Math.random() * 3)];
    s.things.push({ kind: 'fly', x: W + 20, y: h, w: 26, h: 14 });
    return;
  }
  const big = Math.random() < 0.3, n = s.score > 40 && Math.random() < 0.4 ? 2 + (Math.random() < 0.4 ? 1 : 0) : 1;
  for (let i = 0; i < n; i++) s.things.push({ kind: big ? 'big' : 'bug', x: W + 20 + i * (big ? 30 : 22), y: GROUND, w: big ? 28 : 20, h: big ? 26 : 16 });
}

function update(dt) {
  if (!s.started || s.over) return;
  s.t += dt; s.speed = Math.min(760, s.speed + dt * 9); s.score += dt * s.speed / 30;
  s.groundX = (s.groundX - s.speed * dt) % 24;
  for (const c of s.clouds) { c.x -= s.speed * dt * 0.15; if (c.x < -80) { c.x = W + Math.random() * 120; c.y = 25 + Math.random() * 60; } }
  // variable jump: holding keeps the upward push longer
  const g = holding && s.vy < 0 ? 1100 : 2300;
  s.vy += g * dt; s.y = Math.min(GROUND, s.y + s.vy * dt); if (s.y === GROUND) s.vy = 0;
  if (ducking && !onGround()) s.vy += 2600 * dt; // fast-fall while ducking in the air
  s.next -= dt; if (s.next <= 0) { spawnObstacle(); const gap = Math.max(0.55, 1.4 - s.speed / 900); s.next = gap + Math.random() * gap; }
  s.sparkNext -= dt; if (s.sparkNext <= 0) { s.things.push({ kind: 'spark', x: W + 20, y: GROUND - 60 - Math.random() * 60, w: 18, h: 18 }); s.sparkNext = 1.8 + Math.random() * 2; }
  for (const o of s.things) o.x -= s.speed * dt * (o.kind === 'fly' ? 1.12 : 1);
  s.things = s.things.filter((o) => o.x > -50 && !o.hit);
  // the mascot's box: shorter while ducking
  const hh = ducking && onGround() ? 16 : 26, hy = s.y - hh, hx = HX + 6, hw = 34;
  for (const o of s.things) {
    const oy = o.kind === 'fly' || o.kind === 'spark' ? o.y - o.h / 2 : o.y - o.h;
    const hit = o.x < hx + hw && o.x + o.w > hx && oy < hy + hh && oy + o.h > hy;
    if (!hit) continue;
    if (o.kind === 'spark') { o.hit = true; s.score += 25; } else { s.over = true; s.overAt = performance.now(); }
  }
  const hundred = Math.floor(s.score / 100); if (hundred > s.lastHundred) { s.lastHundred = hundred; s.flash = 1.2; }
  s.flash = Math.max(0, s.flash - dt);
  s.night += ((Math.floor(s.score / 700) % 2 ? 1 : 0) - s.night) * Math.min(1, dt * 0.8);
  if (s.over && Math.floor(s.score) > best) { best = Math.floor(s.score); try { localStorage.setItem('bughop-best', best); } catch {} }
}

const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
function drawBug(o) {
  const x = o.x, y = o.y, big = o.kind === 'big', k = big ? 1.4 : 1;
  ctx.fillStyle = '#c8583a'; ctx.fillRect(x + 3 * k, y - 13 * k, 14 * k, 9 * k); ctx.fillRect(x + 1 * k, y - 9 * k, 18 * k, 5 * k);
  ctx.fillStyle = '#2b2420';
  ctx.fillRect(x + 6 * k, y - 15 * k, 2 * k, 3 * k); ctx.fillRect(x + 12 * k, y - 15 * k, 2 * k, 3 * k);
  const leg = Math.floor(s.t * 12) % 2;
  for (const lx of [2, 9, 16]) ctx.fillRect(x + lx * k, y - 4 * k + leg, 2 * k, 4 * k - leg);
}
function drawFly(o) {
  const x = o.x, y = o.y, flap = Math.floor(s.t * 14) % 2;
  ctx.fillStyle = '#7fb3e6'; ctx.fillRect(x + 4, y - 9 - (flap ? 4 : 0), 8, 6); ctx.fillRect(x + 14, y - 9 - (flap ? 4 : 0), 8, 6);
  ctx.fillStyle = '#8a3a2a'; ctx.fillRect(x + 2, y - 4, 22, 8);
  ctx.fillStyle = '#2b2420'; ctx.fillRect(x, y - 2, 3, 3);
}
function drawSpark(o) {
  ctx.save(); ctx.translate(o.x + 9, o.y); ctx.rotate(s.t * 2); ctx.fillStyle = '#f2a15f';
  ctx.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 4 : 10, a = i * Math.PI / 4; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.restore();
}
function draw() {
  ctx.setTransform(Z, 0, 0, Z, 0, 0);
  const n = s.night;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, mix([191, 220, 239], [34, 40, 66], n)); g.addColorStop(.75, mix([246, 220, 203], [70, 62, 90], n));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (n > 0.3) { ctx.fillStyle = `rgba(255,255,240,${(n - 0.3) * 1.2})`; for (let i = 0; i < 18; i++) ctx.fillRect((i * 97 + 13) % W, (i * 53) % 110 + 8, 2, 2); ctx.beginPath(); ctx.arc(560, 40, 14, 0, 7); ctx.fill(); }
  ctx.fillStyle = `rgba(255,255,255,${0.85 - n * 0.6})`;
  for (const c of s.clouds) { ctx.beginPath(); ctx.ellipse(c.x, c.y, 26, 9, 0, 0, 7); ctx.ellipse(c.x + 18, c.y - 5, 18, 9, 0, 0, 7); ctx.fill(); }
  ctx.fillStyle = mix([148, 196, 141], [60, 90, 70], n); ctx.fillRect(0, GROUND, W, H - GROUND);
  ctx.fillStyle = mix([111, 174, 116], [40, 70, 52], n); ctx.fillRect(0, GROUND, W, 3);
  for (let x = s.groundX; x < W; x += 24) ctx.fillRect(x, GROUND + 10 + ((x / 24 | 0) % 3) * 6, 6, 2);
  for (const o of s.things) o.kind === 'spark' ? drawSpark(o) : o.kind === 'fly' ? drawFly(o) : drawBug(o);
  // the mascot: runs, squashes while ducking, stretches in the air
  const duck = ducking && onGround();
  const bob = s.started && !s.over && onGround() && !duck ? (Math.floor(s.t * 12) % 2) * 2 : 0;
  const w = duck ? 52 : onGround() ? 44 : 40, h = duck ? 17 : onGround() ? 28 : 32;
  if (hero.complete) ctx.drawImage(hero, HX + (44 - w) / 2, s.y - h - bob, w, h);
  ctx.fillStyle = n > 0.5 ? '#fbf4ee' : '#2b2420'; ctx.textAlign = 'center';
  if (!s.started) { ctx.font = '500 15px "Reddit Sans", sans-serif'; ctx.fillText(Z > 1 ? '' : 'Space or tap to jump, hold to jump higher, Down to duck', W / 2, 70); }
  if (s.over) { ctx.font = '400 34px "Instrument Serif", serif'; ctx.fillText('A bug got through', W / 2, 78); ctx.font = '500 15px "Reddit Sans", sans-serif'; ctx.fillText('Tap or press Space to try again', W / 2, 106); }
  const sc = Math.floor(s.score);
  scoreEl.textContent = s.flash > 0 && Math.floor(s.flash * 6) % 2 ? '' : sc;
  bestEl.textContent = Math.max(best, s.over ? 0 : best);
}
function loop(ts) { const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts; update(dt); draw(); raf = requestAnimationFrame(loop); }

function open() { fit(); reset(); dlg.showModal(); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
function close() { cancelAnimationFrame(raf); if (dlg.open) dlg.close(); }

document.querySelector('.clawd').addEventListener('click', (e) => { e.stopPropagation(); open(); });
document.querySelector('.clawd').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
dlg.querySelector('.game__close').addEventListener('click', close);
dlg.addEventListener('close', () => cancelAnimationFrame(raf));
// keyboard
dlg.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); if (!e.repeat) press(); }
  if (e.code === 'ArrowDown') { e.preventDefault(); ducking = true; }
});
dlg.addEventListener('keyup', (e) => {
  if (e.code === 'Space' || e.code === 'ArrowUp') release();
  if (e.code === 'ArrowDown') ducking = false;
});
// touch and mouse: tap or hold to jump, swipe down to duck
let startY = 0;
cv.addEventListener('pointerdown', (e) => { e.preventDefault(); startY = e.clientY; press(); });
cv.addEventListener('pointermove', (e) => { if (e.buttons && e.clientY - startY > 30) { ducking = true; holding = false; } });
addEventListener('pointerup', () => { release(); ducking = false; });
dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
