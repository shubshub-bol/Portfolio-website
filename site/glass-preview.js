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
    background: radial-gradient(60% 45% at 8% 12%, rgb(246 178 143 / .28), transparent 70%), radial-gradient(55% 45% at 95% 20%, rgb(156 200 234 / .3), transparent 70%),
      radial-gradient(55% 45% at 15% 95%, rgb(168 216 160 / .26), transparent 70%), radial-gradient(55% 45% at 90% 92%, rgb(243 174 203 / .28), transparent 70%),
      linear-gradient(180deg, #fdfaf7, #fbf7f3) !important;
    box-shadow: inset 0 1.5px 0 rgb(255 255 255 / .85), 0 -14px 40px rgb(60 40 30 / .10) !important; }
  /* inner panels of the project cards: let the glass show through */
  #projects .card .panel, #projects .card .card__body { background: transparent !important; }
  .btn.btn--primary { color: #2b2420 !important; }
  .nav__bar { border-radius: 999px !important; }
  `;
  const st = document.createElement('style'); st.id = 'lg-css'; st.textContent = css; document.head.appendChild(st);
})();
