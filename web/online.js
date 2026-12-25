// Only the background is needed to start the animation.
const wavs = [
  ['fire', 'hearth.mp3'],
  ['bells', 'sleigh.mp3'],
  ['music', 'score.mp3'],
];
paint.addEventListener('load', () => document.body.classList.add('ready'));
paint.addEventListener('error', () => {
  get('opening').textContent = 'The scene could not load. Tap to retry.';
  get('opening').disabled = false;
});

function loadAudio() {
  const AudioClass = window.AudioContext || window.webkitAudioContext;
  const ctx = new AudioClass({ latencyHint: 'interactive' });
  const t = pos();
  audio = ctx;
  main = ctx.createGain();
  main.gain.value = 0;
  main.connect(ctx.destination);
  sync = t - ctx.currentTime;
  ctx.resume().catch(() => {});
  if (paused) ctx.suspend();
  // Build gains in the click handler so the mixer works even on a slow connection.
  branches = wavs.map(([id, url]) => {
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    gain.gain.value = +get(id).value / 100;
    source.connect(gain);
    gain.connect(main);
    return { id, url, source, gain };
  });
  const hint = get('sound').querySelector('span');
  hint.textContent = 'Loading sound…';
  rack.classList.add('loading');
  Promise.all(branches.map(async ({ url, source }) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(url);
    const buf = await ctx.decodeAudioData(await response.arrayBuffer());
    if (Math.abs(buf.duration - 36) > 0.1) throw new Error(url);
    source.buffer = buf;
    source.loop = true;
    // Some decoders leave the encoder delay in an otherwise gapless MP3.
    source.loopStart = buf.duration > 36.04 ? 1105 / 48000 : 0;
    source.loopEnd = source.loopStart + 36;
  })).then(() => {
    // Join the moving snow at its current phase, even after a long download.
    const start = ctx.currentTime + 0.08;
    for (const { source } of branches) {
      source.start(start, source.loopStart + phase(start + sync));
    }
    hint.textContent = 'Enable sound';
    rack.classList.remove('loading');
    show();
  }).catch(() => {
    playhead = pos();
    wall = performance.now();
    ctx.close().catch(() => {});
    audio = main = null;
    branches = [];
    on = false;
    rack.classList.remove('loading', 'on');
    hint.textContent = 'Retry sound';
    get('sound').setAttribute('aria-label', hint.textContent);
    get('sound').setAttribute('aria-pressed', 'false');
    show();
  });
}
