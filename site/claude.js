// Claude Paglu: the mascot above the name. Only the mascot moves: no text, no other objects.
// Every few seconds it picks a move: walk, moonwalk, look around, jump, nap, punch, shadowbox, dance, sprint, squat.
const c = document.querySelector('.clawd');
const wrap = document.querySelector('.namewrap');
if (c && wrap && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let x = 0, face = 1;
  const maxX = () => wrap.clientWidth - c.clientWidth;
  const set = () => { c.style.translate = `${x}px 0`; c.style.setProperty('--face', face); };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const mode = (m) => { c.dataset.mode = m; };
  async function move(to, ms, m) {
    face = to >= x ? 1 : -1; set();
    c.style.transition = `translate ${ms}ms ${m === 'sprint' ? 'cubic-bezier(.5,0,.6,1)' : 'linear'}`; mode(m);
    x = to; set(); await wait(ms); c.style.transition = ''; mode('idle');
  }
  const walk = () => { const to = Math.round(Math.random() * maxX()); return move(to, Math.max(600, Math.abs(to - x) * 9), 'walk'); };
  const sprint = () => move(x < maxX() / 2 ? maxX() : 0, 700, 'sprint');
  async function moonwalk() {
    const to = x < maxX() / 2 ? Math.round(maxX() * (.7 + Math.random() * .3)) : Math.round(maxX() * Math.random() * .3);
    face = to >= x ? -1 : 1; set();                         // face away from where it glides
    const ms = Math.max(1400, Math.abs(to - x) * 14);
    c.style.transition = `translate ${ms}ms linear`; mode('moon');
    x = to; set(); await wait(ms); c.style.transition = ''; mode('idle');
  }
  async function look() { mode('idle'); for (let i = 0; i < 3; i++) { face = -face; set(); await wait(500 + Math.random() * 400); } }
  async function act(m, ms) { mode(m); await wait(ms); mode('idle'); }
  const ACTS = [walk, walk, walk, look, sprint, moonwalk, moonwalk,
    () => act('jump', 1300), () => act('sleep', 3500), () => act('punch', 1000), () => act('box', 1800),
    () => act('dance', 1800), () => act('lift', 2400)];
  (async function life() { while (true) { await ACTS[Math.floor(Math.random() * ACTS.length)](); await wait(700 + Math.random() * 1500); } })();
  // turn to face the pointer while it moves over the hero
  document.querySelector('.dive')?.addEventListener('pointermove', (e) => {
    if (c.dataset.mode !== 'idle') return;
    const r = c.getBoundingClientRect(); const f = e.clientX < r.left + r.width / 2 ? -1 : 1;
    if (f !== face) { face = f; set(); }
  });
  c.addEventListener('pointerenter', () => { if (c.dataset.mode === 'sleep') mode('idle'); });
  x = Math.round(maxX() * 0.1); set(); mode('idle');
}
