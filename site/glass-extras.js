// Liquid Glass preview extras (proto-glass.html only): the Menu-only glass bar with its sheet, and a switcher for the roll-up fit.
(function () {
  const css = `
  header.nav { display: none !important; }
  .g { background: rgb(255 255 255 / .18); border: 1px solid rgb(255 255 255 / .75); border-radius: 999px;
    box-shadow: inset 0 1.5px 0 rgb(255 255 255 / .95), inset 0 -1px 0 rgb(255 255 255 / .3), 0 8px 30px rgb(60 40 30 / .16);
    -webkit-backdrop-filter: url(#lg-lens) blur(10px) saturate(190%) brightness(1.06); backdrop-filter: url(#lg-lens) blur(10px) saturate(190%) brightness(1.06); }
  .mbtn { position: fixed; z-index: 60; top: 14px; right: 24px; padding: 12px 20px; display: flex; gap: 10px; align-items: center; cursor: pointer; user-select: none;
    font: 500 15px/1 "Reddit Sans", sans-serif; color: #2b2420; white-space: nowrap; transition: transform .2s; }
  .mbtn:active { transform: scale(.96); }
  .msheet { position: fixed; z-index: 59; top: 66px; right: 24px; width: min(340px, calc(100vw - 32px)); padding: 10px; border-radius: 28px !important; display: grid; gap: 2px;
    transform-origin: top right; opacity: 0; scale: .92; translate: 0 -8px; pointer-events: none;
    transition: opacity .25s, scale .35s cubic-bezier(.2,1.3,.4,1), translate .35s cubic-bezier(.2,1.3,.4,1);
    background: rgb(255 255 255 / .58) !important; -webkit-backdrop-filter: url(#lg-lens) blur(26px) saturate(190%); backdrop-filter: url(#lg-lens) blur(26px) saturate(190%); }
  .msheet.open { opacity: 1; scale: 1; translate: 0 0; pointer-events: auto; }
  .msheet a { display: flex; justify-content: space-between; align-items: center; padding: 14px 16px; border-radius: 18px; font: 400 28px/1 "Instrument Serif", serif; text-transform: uppercase; color: #2b2420; text-decoration: none; }
  .msheet a small { font: 500 13px/1 "Reddit Sans", sans-serif; text-transform: none; color: #6e6158; }
  .msheet a:hover { background: rgb(255 255 255 / .5); }
  .msheet .cv { margin-top: 6px; justify-content: center; font: 500 16px/1 "Reddit Sans", sans-serif; text-transform: none; background: #2b2420; color: #fbf4ee; }
  .msheet .cv:hover { background: #3a302a; }
  #rvsw { position: fixed; left: 50%; bottom: 18px; translate: -50% 0; z-index: 80; display: flex; gap: 6px; padding: 6px; border-radius: 999px; background: rgb(43 36 32 / .85); font: 600 14px "Reddit Sans", sans-serif; }
  #rvsw button { border: 0; border-radius: 999px; padding: 10px 16px; cursor: pointer; background: transparent; color: #fbf4ee; font: inherit; }
  #rvsw button.on { background: #fbf4ee; color: #2b2420; }
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const rv = document.createElement('style'); document.head.appendChild(rv);
  const FITS = {
    0: '',
    1: 'main > section.section, footer.closing { border-radius: 0 !important; border-left: 0 !important; border-right: 0 !important; }',
    2: 'main > section.section, footer.closing { margin: 0 24px !important; border-radius: 32px 32px 0 0 !important; }',
    3: 'main > section.section > .wrap, footer.closing > .wrap { max-width: none !important; padding-inline: 24px !important; width: 100% !important; }',
  };
  const L = [['Work', 'Chintan GPT'], ['Projects', '4 builds'], ['Journey', '2018 to now'], ['Life', 'Beyond code'], ['Tools', '20 I use'], ['Goals', 'Next 3 years']];
  document.body.insertAdjacentHTML('beforeend', `
    <div class="mbtn g" role="button" tabindex="0" aria-expanded="false"><span>Menu</span><svg width="16" height="16" viewBox="0 0 16 16"><path d="M2 5h12M2 11h12" stroke="#2b2420" stroke-width="1.6"/></svg></div>
    <div class="msheet g" role="menu">${L.map(([l, s]) => `<a href="#${l.toLowerCase()}">${l}<small>${s}</small></a>`).join('')}<a class="cv" href="resume.pdf">Get my CV</a></div>
    <div id="rvsw">${[['0', 'NOW'], ['1', '1 Flat'], ['2', '2 Inset'], ['3', '3 Wider']].map(([k, l]) => `<button data-k="${k}" class="${k === '3' ? 'on' : ''}">${l}</button>`).join('')}</div>`);
  const btn = document.querySelector('.mbtn'), sheet = document.querySelector('.msheet'), label = btn.querySelector('span'), icon = btn.querySelector('path');
  const set = (o) => { sheet.classList.toggle('open', o); btn.setAttribute('aria-expanded', String(o)); label.textContent = o ? 'Close' : 'Menu'; icon.setAttribute('d', o ? 'M3 3l10 10M13 3L3 13' : 'M2 5h12M2 11h12'); };
  btn.addEventListener('click', (e) => { e.stopPropagation(); set(!sheet.classList.contains('open')); });
  btn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(!sheet.classList.contains('open')); } });
  sheet.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => set(false)));
  document.addEventListener('click', (e) => { if (!sheet.contains(e.target) && !btn.contains(e.target)) set(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
  rv.textContent = FITS[3];   // chosen fit: content stretched wider
  const sw = document.getElementById('rvsw');
  sw.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; rv.textContent = FITS[b.dataset.k]; sw.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); });
})();
