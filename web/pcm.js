// The build embeds three stereo PCM buffers. The sleigh track omits exact silence.
const wavs = [
  ['fire', '@@HEARTH@@', 0],
  ['bells', '@@SLEIGH@@', '@@OFFSET@@'],
  ['music', '@@SCORE@@', 0],
];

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
