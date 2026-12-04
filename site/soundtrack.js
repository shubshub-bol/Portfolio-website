// Background music, never a visible video.
// Every device: "Dilruba Dilnasheen" by Rito Riba from the label's official YouTube video, in a hidden player.
// Music is the visitor's choice: it starts only from the record button or its "Tap for music" bubble.
const VIDEO = 'Ddm7VUgw5Vw';
const STATIONS = [
  { name: 'REYFM #LOFI', url: 'https://listen.reyfm.de/lofi_320kbps.mp3' },
  { name: 'I Love Chillhop', url: 'https://ilm.stream12.radiohost.de/ilm_ilovechillhop_mp3-192' },
  { name: 'LITT Live Lo-fi', url: 'https://das-sa39.cdnstream1.com/5582_128' },
];
const VOL = 45;                                   // 0..100

const box = document.querySelector('.soundtrack');
const btn = box.querySelector('.soundtrack__btn');
const slot = box.querySelector('.soundtrack__player');
const gate = document.querySelector('.welcome');
const coarse = matchMedia('(pointer: coarse)').matches;
let on = false, started = false, ducked = false, want = false;   // want: asked to play, waiting for the browser to grant sound

function show() {
  btn.setAttribute('aria-pressed', String(on));
  btn.setAttribute('aria-label', on ? 'Pause the music' : 'Play the music');
  btn.title = on ? 'Pause the music' : 'Play the music';
  box.classList.toggle('is-on', on);
}
function hideGate() { if (!gate || gate.hidden) return; gate.classList.remove('is-on'); setTimeout(() => { gate.hidden = true; }, 700); }

// the two engines share one small interface: start(), stop(), volume(0..1)
const engine = youtubeEngine();   // the same song on every device (radioEngine() kept as a fallback option)

function radioEngine() {
  const audio = new Audio(); audio.preload = 'none'; let at = 0;
  const tune = (i) => { at = i % STATIONS.length; audio.src = STATIONS[at].url; };
  audio.addEventListener('error', () => { if (on && at + 1 < STATIONS.length) { tune(at + 1); audio.play().catch(() => {}); } });
  return {
    start() { if (!audio.src) tune(0); else audio.load(); audio.volume = VOL / 100; return audio.play(); },
    stop() { audio.pause(); },
    volume(v) { audio.volume = Math.max(0, Math.min(1, v)) * VOL / 100; },
  };
}

function youtubeEngine() {
  let player = null, ready = false;
  window.onYouTubeIframeAPIReady = () => {
    player = new YT.Player(slot, {
      width: 240, height: 200, videoId: VIDEO,
      playerVars: { controls: 0, disablekb: 1, loop: 1, playlist: VIDEO, modestbranding: 1, playsinline: 1, rel: 0 },
      events: {
        onReady: () => { ready = true; player.setVolume(VOL); if (on) { player.unMute(); player.playVideo(); } },
        onStateChange: (e) => {
          if (e.data === YT.PlayerState.PLAYING && !player.isMuted() && !on && (want || !started)) { on = true; want = false; started = true; show(); hideGate(); }
          if (e.data === YT.PlayerState.ENDED && on) player.playVideo();
        },
      },
    });
  };
  const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.async = true; document.head.appendChild(s);
  return {
    start() { if (ready) { player.unMute(); player.setVolume(VOL); player.playVideo(); } return Promise.resolve(); },
    stop() { if (ready) player.pauseVideo(); },
    volume(v) { if (ready) player.setVolume(Math.round(Math.max(0, Math.min(1, v)) * VOL)); },
    playing() { return ready && player.getPlayerState() === YT.PlayerState.PLAYING && !player.isMuted(); },
  };
}

function play() {
  // the record shows "playing" only once sound really plays (the player's PLAYING event sets on)
  want = true; Promise.resolve(engine.start()).catch(() => { want = false; });
  // if the browser did not grant sound for this tap, stop the silent attempt so the next tap tries again
  setTimeout(() => { if (want && !on) { want = false; engine.stop(); } }, 1500);
}
function mute() { on = false; want = false; show(); engine.stop(); }

// music is the visitor's choice: only the record button (or its "Tap for music" bubble) starts it, never a tap elsewhere.
// Turning it off is remembered for the next visit.
let userOff = false; try { userOff = localStorage.getItem('music-off') === '1'; } catch (e) {}
const remember = (off) => { try { localStorage.setItem('music-off', off ? '1' : '0'); } catch (e) {} };
btn.addEventListener('click', () => { started = true; hideGate(); if (on) { userOff = true; remember(true); mute(); } else { userOff = false; remember(false); play(); } });

// fade the music down while one of the videos plays, and back up after (used by the video viewer)
let fadeTimer = 0;
function fadeTo(from, to, ms, done) {
  clearInterval(fadeTimer); const steps = 30; let i = 0;
  fadeTimer = setInterval(() => { i++; engine.volume(from + (to - from) * (i / steps)); if (i >= steps) { clearInterval(fadeTimer); done?.(); } }, ms / steps);
}
window.siteMusic = {
  duck() { if (!on) return; ducked = true; fadeTo(1, 0, 1500, () => { if (ducked) engine.stop(); }); },
  restore() { if (!ducked) return; ducked = false; if (!on) return; engine.volume(0); Promise.resolve(engine.start()).catch(() => {}); fadeTo(0, 1, 2000); },
};
// the nudge: a few seconds after landing, if nothing is playing yet, the record pulses with "Tap for music"
const hint = document.createElement('button'); hint.type = 'button'; hint.className = 'soundtrack__hint'; hint.textContent = '♪ Tap for music';
hint.addEventListener('click', () => btn.click());
box.appendChild(hint);
const unNudge = () => box.classList.remove('is-nudge');
setTimeout(() => { if (on || want || userOff) return; box.classList.add('is-nudge'); setTimeout(unNudge, 6000); }, 1500);
btn.addEventListener('click', unNudge); hint.addEventListener('click', unNudge);
show();
