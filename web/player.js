const get = (id) => document.getElementById(id),
  scene = get('view'),
  paint = new Image(),
  rack = get('rack'),
  mixPanel = get('mix');
// The build embeds three stereo PCM buffers. The sleigh track omits exact silence.
const wavs = [
  ['fire', '@@HEARTH@@', 0],
  ['bells', '@@SLEIGH@@', '@@OFFSET@@'],
  ['music', '@@SCORE@@', 0],
];
let audio = null,
  main = null,
  branches = [],
  on = false,
  paused = false,
  playhead = 0,
  wall = performance.now(),
  sync = 0,
  hideTime,
  lastFrame = -1;
const phase = (t) => ((t % 36) + 36) % 36;
// The audio clock becomes the reference after the first user gesture.
function pos() {
  if (paused) return playhead;
  if (audio && main) return phase(audio.currentTime + sync);
  return phase(playhead + (performance.now() - wall) / 1000);
}
function drawClock() {
  const n = Math.floor(pos() * 30);
  if (n !== lastFrame) {
    lastFrame = n;
    render(n / 30);
  }
  requestAnimationFrame(drawClock);
}
let render;
paint.onload = () => {
  render = window.winterScene(scene, paint);
  wall = performance.now();
  drawClock();
};
function show(ms = 3100) {
  rack.classList.remove('hide');
  clearTimeout(hideTime);
  if (mixPanel.hidden && on && !paused)
    hideTime = setTimeout(() => {
      if (!rack.matches(':hover')) rack.classList.add('hide');
    }, ms);
}
function setPanel(open) {
  mixPanel.hidden = !open;
  get('mixer').setAttribute('aria-expanded', String(open));
  show();
}
// Schedule the three loops together. Never restart the sound at a visual frame boundary.
function loadAudio() {
  const AudioClass = window.AudioContext || window.webkitAudioContext;
  audio = new AudioClass({ latencyHint: 'interactive' });
  audio.resume().catch(() => {});
  const master = audio.createGain();
  master.gain.value = 0;
  master.connect(audio.destination);
  for (const entry of wavs) {
    const [id, encoded, offset] = entry;
    const s = atob(encoded),
      buf = audio.createBuffer(2, 1728000, 48000);
    const l = buf.getChannelData(0),
      r = buf.getChannelData(1);
    for (let i = 0, j = offset; i < s.length; i += 4, j++) {
      l[j] = (((s.charCodeAt(i) | (s.charCodeAt(i + 1) << 8)) << 16) >> 16) / 32768;
      r[j] = (((s.charCodeAt(i + 2) | (s.charCodeAt(i + 3) << 8)) << 16) >> 16) / 32768;
    }
    const source = audio.createBufferSource(),
      gain = audio.createGain();
    source.buffer = buf;
    source.loop = true;
    source.loopStart = 0;
    source.loopEnd = 36;
    gain.gain.value = +get(id).value / 100;
    source.connect(gain);
    gain.connect(master);
    branches.push({ id, source, gain });
    entry[1] = '';
  }
  const t = pos(),
    start = audio.currentTime + 0.06;
  sync = t + 0.06 - start;
  main = master;
  for (const x of branches) x.source.start(start, phase(t + 0.06));
  if (paused) audio.suspend();
}
function audioToggle() {
  if (!audio) loadAudio();
  if (!paused && audio.state !== 'running') audio.resume().catch(() => {});
  on = !on;
  main.gain.setTargetAtTime(on ? 1 : 0, audio.currentTime, 0.026);
  rack.classList.toggle('on', on);
  get('sound').setAttribute('aria-pressed', String(on));
  get('sound').setAttribute('aria-label', on ? 'Mute' : 'Enable sound');
  show();
}
function pauseToggle() {
  if (!paused) {
    playhead = pos();
    paused = true;
    if (audio) audio.suspend();
  } else {
    wall = performance.now();
    paused = false;
    if (audio) audio.resume();
  }
  show();
}
function full() {
  if (document.fullscreenElement) document.exitFullscreen();
  else if (document.body.requestFullscreen) document.body.requestFullscreen().catch(() => {});
  else if (document.body.webkitRequestFullscreen) document.body.webkitRequestFullscreen();
  show(1400);
}
for (const [id] of wavs)
  get(id).addEventListener('input', (e) => {
    const n = Number(e.target.value);
    e.target.nextElementSibling.textContent = n + '%';
    if (!on) audioToggle();
    branches.find((x) => x.id === id).gain.gain.setTargetAtTime(n / 100, audio.currentTime, 0.017);
  });
get('sound').addEventListener('click', audioToggle);
get('mixer').addEventListener('click', () => setPanel(mixPanel.hidden));
get('full').addEventListener('click', full);
document.addEventListener('pointermove', () => show());
rack.addEventListener('pointerleave', () => show(1350));
scene.addEventListener('click', () => {
  if (!mixPanel.hidden) setPanel(false);
  else if (!audio) audioToggle();
  else show();
});
scene.addEventListener('dblclick', full);
document.addEventListener('focusin', () => show());
document.addEventListener('keydown', (e) => {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.code === 'Escape') setPanel(false);
  if (e.code === 'KeyF' || (e.code === 'Enter' && e.target === document.body)) full();
  if (e.code === 'KeyM') audioToggle();
  if (e.code === 'Space') {
    e.preventDefault();
    pauseToggle();
  }
});
paint.src = 'data:image/png;base64,@@IMAGE@@';
