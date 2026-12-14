// Shared by content script, background, popup and options.
const DEFAULTS = {
  domains: ['facebook.com', 'instagram.com', 'youtube.com', 'x.com', 'twitter.com', 'threads.net', 'threads.com'],
  text: 'Fokus kerja dulu ya 💪\nSosmed dibuka lagi saat jam istirahat.',
  image: '',          // data URL (gambar / GIF)
  workStart: '08:00',
  workEnd: '17:00',
  days: [1, 2, 3, 4, 5], // 0 = Minggu
  lockMin: 105,       // lama terkunci per siklus
  unlockMin: 15,      // lama jeda (bebas) per siklus
  sound: true,
  pwHash: ''
};

function getSettings() { return chrome.storage.local.get(DEFAULTS); }

function toMin(hm) { const [h, m] = hm.split(':').map(Number); return h * 60 + m; }

// Stateless: computed from the clock, so closing/reopening the browser can't reset a cycle.
// shortcut: workStart must be before workEnd (no overnight shift), add wrap-around if needed.
function lockState(s, now = new Date()) {
  const t = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  const start = toMin(s.workStart), end = toMin(s.workEnd);
  if (!s.days.includes(now.getDay()) || t < start || t >= end) return { locked: false, work: false };
  const pos = (t - start) % (s.lockMin + s.unlockMin);
  if (pos < s.lockMin) return { locked: true, work: true, minsLeft: Math.min(s.lockMin - pos, end - t) };
  return { locked: false, work: true, minsLeft: Math.min(s.lockMin + s.unlockMin - pos, end - t) };
}

function isBlockedHost(s, host) {
  return s.domains.some(d => host === d || host.endsWith('.' + d));
}

if (typeof module === 'object') module.exports = { lockState, isBlockedHost, DEFAULTS };
