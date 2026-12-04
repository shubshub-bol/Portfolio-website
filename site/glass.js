// Liquid Glass theme: the painted backdrop, glass cards and sheets, and the Menu-only glass bar.
// Liquid Glass preview: injected into the page to show the look; not linked from index.html.
(function () {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.style.position = 'absolute';
  // the lens: low-frequency noise displaces what is behind the glass, so edges and shapes bend like thick glass
  svg.innerHTML = `<filter id="lg-lens" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.008 0.012" numOctaves="2" seed="7" result="n"/>
      <feGaussianBlur in="n" stdDeviation="2" result="nb"/>
      <feDisplacementMap in="SourceGraphic" in2="nb" scale="38" xChannelSelector="R" yChannelSelector="G"/>
    </filter>`;
  document.body.appendChild(svg);
  const css = `
  /* a painted backdrop behind the whole page, so every pane of glass has colour to bend */
  body { background: #f3ede6 !important; }
  body::before { content: ""; position: fixed; inset: -10vmax; z-index: -1; pointer-events: none;
    background:
      radial-gradient(38vmax 32vmax at 12% 18%, #f6b28f 0, transparent 70%),
      radial-gradient(40vmax 34vmax at 88% 22%, #9cc8ea 0, transparent 70%),
      radial-gradient(36vmax 30vmax at 22% 82%, #a8d8a0 0, transparent 70%),
      radial-gradient(40vmax 34vmax at 82% 86%, #f3aecb 0, transparent 70%),
      radial-gradient(30vmax 26vmax at 50% 50%, #f7e3a6 0, transparent 70%);
  }
  /* the glass recipe: clear, lensed, rim-lit */
  :root { --lg-fill: rgb(255 255 255 / .16); --lg-rim: rgb(255 255 255 / .75);
    --lg-shadow: inset 0 1.5px 0 rgb(255 255 255 / .9), inset 0 -1.5px 0 rgb(255 255 255 / .25), inset 1.5px 0 0 rgb(255 255 255 / .35), inset -1px 0 0 rgb(255 255 255 / .15), 0 1px 2px rgb(60 40 30 / .08), 0 18px 48px rgb(60 40 30 / .14); }
  /* light glass: the backdrop is already soft colour, so cards need no live blur; a translucent fill, rim light and sheen
     read as glass and cost nothing per frame (the live lens + blur on every card dropped 85 of 133 frames) */
  .btn, .pcard, #projects .card, .tools-row > .frame, #work .ui, .life__tile, .soundtrack__btn, footer .socials-row a {
    background: linear-gradient(160deg, rgb(255 255 255 / .55), rgb(255 255 255 / .28)) !important; border: 1px solid var(--lg-rim) !important; box-shadow: var(--lg-shadow) !important; }
  .game, .viewer { background: rgb(255 255 255 / .6) !important; border: 1px solid var(--lg-rim) !important; box-shadow: var(--lg-shadow) !important;
    -webkit-backdrop-filter: blur(20px) saturate(185%); backdrop-filter: blur(20px) saturate(185%); }
  /* the specular sheen sweeping across each pane */
  .pcard, #projects .card, .tools-row > .frame, .life__tile, #work .ui { position: relative; isolation: isolate; }
  .pcard::after, #projects .card::after, .tools-row > .frame::after, .life__tile::after, #work .ui::after {
    content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; z-index: 5;
    background: linear-gradient(125deg, rgb(255 255 255 / .55) 0%, rgb(255 255 255 / .12) 22%, transparent 45%, transparent 70%, rgb(255 255 255 / .2) 100%); mix-blend-mode: soft-light; }
  /* sections become frosted sheets that still roll up over each other */
  /* sheets: frosted white that hides the section below, with the backdrop's colour glows painted into the sheet itself
     (looks like frosted glass over colour, without a live blur) */
  main > section.section, footer.closing { border: 1px solid rgb(255 255 255 / .7); border-bottom: 0;
    background: radial-gradient(60% 40% at 8% 10%, rgb(246 178 143 / .16), transparent 70%), radial-gradient(55% 40% at 95% 16%, rgb(156 200 234 / .18), transparent 70%),
      radial-gradient(55% 35% at 15% 98%, rgb(168 216 160 / .1), transparent 70%), radial-gradient(55% 35% at 90% 98%, rgb(243 174 203 / .1), transparent 70%),
      linear-gradient(180deg, #fdfaf7, #fbf7f3) !important;
    box-shadow: inset 0 1.5px 0 rgb(255 255 255 / .85), 0 -14px 40px rgb(60 40 30 / .10) !important; }
  /* inner panels of the project cards: let the glass show through */
  #projects .card .panel, #projects .card .card__body { background: transparent !important; }
  .btn.btn--primary { color: #2b2420 !important; }
  .nav__bar { border-radius: 999px !important; }
  `;
  const st = document.createElement('style'); st.id = 'lg-css'; st.textContent = css; document.head.appendChild(st);
})();

// Liquid Glass preview extras (proto-glass.html only): the Menu-only glass bar with its sheet, and a switcher for the roll-up fit.
(function () {
  const css = `
  header.nav { display: none !important; }
  .g { background: rgb(255 255 255 / .18); border: 1px solid rgb(255 255 255 / .75); border-radius: 999px;
    box-shadow: inset 0 1.5px 0 rgb(255 255 255 / .95), inset 0 -1px 0 rgb(255 255 255 / .3), 0 8px 30px rgb(60 40 30 / .16);
    -webkit-backdrop-filter: url(#lg-lens) blur(10px) saturate(190%) brightness(1.06); backdrop-filter: url(#lg-lens) blur(10px) saturate(190%) brightness(1.06); }
  .mbtn { position: fixed; z-index: 60; top: 14px; right: 24px; min-height: 44px; padding: 12px 20px; display: flex; gap: 10px; align-items: center; cursor: pointer; user-select: none;
    font: 500 15px/1 "Reddit Sans", sans-serif; color: #2b2420; white-space: nowrap; transition: transform .2s; appearance: none; }
  .mbtn:active { transform: scale(.96); }
  .msheet { position: fixed; z-index: 59; top: 66px; right: 24px; width: min(340px, calc(100vw - 32px)); padding: 10px; border-radius: 28px !important; display: grid; gap: 2px;
    transform-origin: top right; opacity: 0; scale: .92; translate: 0 -8px; pointer-events: none;
    transition: opacity .25s, scale .35s cubic-bezier(.2,1.3,.4,1), translate .35s cubic-bezier(.2,1.3,.4,1);
    background: rgb(253 250 247 / .9) !important; box-shadow: inset 0 1.5px 0 rgb(255 255 255 / .95), 0 20px 50px rgb(40 30 25 / .22) !important;
    -webkit-backdrop-filter: blur(20px) saturate(180%); backdrop-filter: blur(20px) saturate(180%); }
  .msheet.open { opacity: 1; scale: 1; translate: 0 0; pointer-events: auto; }
  .msheet a { display: flex; justify-content: space-between; align-items: center; padding: 14px 16px; border-radius: 18px; font: 400 28px/1 "Instrument Serif", serif; text-transform: uppercase; color: #2b2420; text-decoration: none; }
  .msheet a small { font: 500 13px/1 "Reddit Sans", sans-serif; text-transform: none; color: #6e6158; }
  .msheet a:hover { background: rgb(255 255 255 / .5); }
  .msheet .cv { margin-top: 6px; justify-content: center; font: 500 16px/1 "Reddit Sans", sans-serif; text-transform: none; background: #2b2420; color: #fbf4ee; }
  .msheet .cv:hover { background: #3a302a; }
  /* a scrim behind the open menu sheet, so the page does not bleed through */
  .mscrim { position: fixed; inset: 0; z-index: 58; background: rgb(20 16 14 / .25); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); opacity: 0; pointer-events: none; transition: opacity .25s; }
  .mscrim.open { opacity: 1; pointer-events: auto; }
  /* wide screens: an inline glass bar with the main links; the Menu pill is for narrow screens */
  .gbar { position: fixed; z-index: 60; top: 14px; left: 50%; translate: -50% 0; display: none; align-items: center; gap: 2px; padding: 5px;
    font: 500 15px/1 "Reddit Sans", sans-serif; }
  .gbar { transition: translate .35s cubic-bezier(.2,.8,.2,1), opacity .25s; }
  .gbar.is-away { translate: -50% calc(-100% - 24px); opacity: 0; pointer-events: none; }
  .gbar a { color: #2b2420; text-decoration: none; padding: 12px 16px; border-radius: 999px; min-height: 44px; display: flex; align-items: center; }
  .gbar a:hover { background: rgb(255 255 255 / .55); }
  .gbar a.cv { background: #2b2420; color: #fbf4ee; margin-left: 4px; }
  .gbar a.cv:hover { background: #3a302a; }
  @media (min-width: 900px) { .gbar { display: flex; } .mbtn, .msheet, .mscrim { display: none !important; } }
  /* the record button: smaller, and it fades back when the visitor is not using it */
  .soundtrack .soundtrack__btn { width: 40px !important; height: 40px !important; padding: 3px !important; transition: opacity .4s, transform .15s !important; }
  .soundtrack.is-idle:not(.is-nudge) .soundtrack__btn { opacity: .35; }
  .soundtrack:hover .soundtrack__btn, .soundtrack:focus-within .soundtrack__btn { opacity: 1 !important; }
  .soundtrack__hint { left: 52px !important; }
  .soundtrack.is-nudge .soundtrack__hint { pointer-events: auto; cursor: pointer; border: 0; }
  /* footer icons: dark glyphs on the glass, so all four read */
  footer .socials-row a { color: #2b2420 !important; }
  footer .socials-row a img { filter: none; }
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const rv = document.createElement('style'); document.head.appendChild(rv);
  const FITS = {
    0: '',
    1: 'main > section.section, footer.closing { border-radius: 0 !important; border-left: 0 !important; border-right: 0 !important; }',
    2: 'main > section.section, footer.closing { margin: 0 24px !important; border-radius: 32px 32px 0 0 !important; }',
    3: 'main > section.section > .wrap, footer.closing > .wrap { max-width: 1240px !important; padding-inline: 24px !important; width: 100% !important; margin-inline: auto !important; }',
  };
  const L = [['Agents', 'In production'], ['Work', 'Chintan GPT'], ['Projects', '4 builds'], ['Journey', '2018 to now'], ['Tools', '20 I use'], ['Life', 'Beyond code'], ['Contact', 'Email me']];
  document.body.insertAdjacentHTML('beforeend', `
    <div class="mscrim" aria-hidden="true"></div>
    <nav class="gbar g" aria-label="Main"><a href="#agents">Work</a><a href="#projects">Projects</a><a href="#journey">Journey</a><a href="#contact">Contact</a><a class="cv" href="resume.pdf">Get my CV</a></nav>
    <button class="mbtn g" type="button" aria-expanded="false" aria-label="Menu"><span>Menu</span><svg width="16" height="16" viewBox="0 0 16 16"><path d="M2 5h12M2 11h12" stroke="#2b2420" stroke-width="1.6"/></svg></button>
    <div class="msheet g" role="menu">${L.map(([l, s]) => `<a href="#${l === 'Contact' ? 'contact' : l.toLowerCase()}">${l}<small>${s}</small></a>`).join('')}<a class="cv" href="resume.pdf">Get my CV</a></div>`);
  const btn = document.querySelector('.mbtn'), sheet = document.querySelector('.msheet'), label = btn.querySelector('span'), icon = btn.querySelector('path');
  const scrim = document.querySelector('.mscrim');
  const set = (o) => { sheet.classList.toggle('open', o); scrim.classList.toggle('open', o); btn.setAttribute('aria-expanded', String(o)); label.textContent = o ? 'Close' : 'Menu'; icon.setAttribute('d', o ? 'M3 3l10 10M13 3L3 13' : 'M2 5h12M2 11h12'); };
  btn.addEventListener('click', (e) => { e.stopPropagation(); set(!sheet.classList.contains('open')); });
  sheet.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => set(false)));
  document.addEventListener('click', (e) => { if (!sheet.contains(e.target) && !btn.contains(e.target)) set(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
  // the record button fades back after 3 s without use, and comes back on hover or focus
  const music = document.querySelector('.soundtrack');
  if (music) { let t = 0; const idle = () => { music.classList.remove('is-idle'); clearTimeout(t); t = setTimeout(() => music.classList.add('is-idle'), 3000); };
    idle(); music.addEventListener('pointerenter', idle); music.addEventListener('focusin', idle); music.addEventListener('click', idle); }
  // the top bar steps aside while reading: it slides away on scroll down and returns on scroll up or near the top
  const bar = document.querySelector('.gbar');
  if (bar) { let lastY = scrollY, tick = 0;
    addEventListener('scroll', () => { if (tick) return; tick = requestAnimationFrame(() => { tick = 0; const y = scrollY, d = y - lastY;
      if (y < 120 || d < -6) bar.classList.remove('is-away'); else if (d > 6) bar.classList.add('is-away');
      if (Math.abs(d) > 6) lastY = y; }); }, { passive: true });
    bar.addEventListener('focusin', () => bar.classList.remove('is-away')); }
  rv.textContent = FITS[3];   // the sheets' content runs wider, close to the screen edges
})();
