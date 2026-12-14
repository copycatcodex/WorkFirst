chrome.runtime.onMessage.addListener(msg => {
  if (msg !== 'beep') return;
  const ctx = new AudioContext();
  [660, 880, 1100].forEach((freq, i) => {
    const t = ctx.currentTime + i * 0.25, o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.3, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    o.connect(g).connect(ctx.destination);
    o.start(t); o.stop(t + 0.22);
  });
});
