const $ = id => document.getElementById(id);
let s, unlocked = false;

async function hash(pw) {
  // Salt kept from v1 so passwords set before the rename still work.
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('fokus-kerja:' + pw));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function say(el, text, isError) {
  el.textContent = text;
  el.classList.toggle('error', !!isError);
}

function showImg() {
  $('preview').src = s.image;
  $('preview').hidden = $('clearImg').hidden = !s.image;
}

function setLocked(locked) {
  unlocked = !locked;
  $('fs').disabled = locked;
  $('login').hidden = !locked;
  if (locked) $('pw').focus();
}

const hm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

function showBreaks() {
  const lock = +$('lockMin').value, brk = +$('unlockMin').value;
  const start = $('workStart').value, end = $('workEnd').value;
  if (!start || !end || start >= end || lock < 1) return say($('breaks'), '');
  if (!brk) return say($('breaks'), 'No breaks: blocked sites stay covered for the whole work day.');
  const out = [];
  for (let t = toMin(start) + lock; t < toMin(end); t += lock + brk) out.push(`${hm(t)}-${hm(Math.min(t + brk, toMin(end)))}`);
  say($('breaks'), out.length ? `Breaks each workday: ${out.join(', ')}` : 'The work day ends before the first break.');
}
['lockMin', 'unlockMin', 'workStart', 'workEnd'].forEach(id => $(id).addEventListener('input', showBreaks));

(async () => {
  try {
    s = await getSettings();
  } catch (err) {
    return say($('msg'), `Could not read settings: ${err.message}. Reload this page.`, true);
  }
  $('domains').value = s.domains.join('\n');
  $('text').value = s.text;
  $('workStart').value = s.workStart;
  $('workEnd').value = s.workEnd;
  document.querySelectorAll('[name=day]').forEach(c => c.checked = s.days.includes(+c.value));
  $('lockMin').value = s.lockMin;
  $('unlockMin').value = s.unlockMin;
  $('sound').checked = s.sound;
  $('newPwLabel').textContent = s.pwHash ? 'Change password (leave empty to keep it)' : 'Create an admin password (required)';
  showImg();
  showBreaks();
  setLocked(!!s.pwHash);
})();

$('sound').onchange = () => chrome.storage.local.set({ sound: $('sound').checked });

async function login() {
  if (await hash($('pw').value) === s.pwHash) { setLocked(false); say($('loginMsg'), ''); $('pw').value = ''; }
  else say($('loginMsg'), 'Wrong password. Try again.', true);
}
$('loginBtn').onclick = login;
$('pw').onkeydown = e => { if (e.key === 'Enter') login(); };

$('image').onchange = () => {
  const f = $('image').files[0];
  if (!f) return;
  if (f.size > 3e6) { $('image').value = ''; return say($('msg'), 'That image is over 3 MB. Pick a smaller one.', true); }
  const r = new FileReader();
  r.onload = () => { s.image = r.result; showImg(); say($('msg'), 'Image ready. Save settings to apply it.'); };
  r.onerror = () => say($('msg'), 'Could not read that file. Try another image.', true);
  r.readAsDataURL(f);
};
$('clearImg').onclick = () => { s.image = ''; $('image').value = ''; showImg(); say($('msg'), 'Image removed. Save settings to apply it.'); };

$('admin').onsubmit = async e => {
  e.preventDefault();
  if (!unlocked) return;
  const msg = $('msg'), newPw = $('newPw').value;
  const lockMin = +$('lockMin').value, unlockMin = +$('unlockMin').value;
  const days = [...document.querySelectorAll('[name=day]:checked')].map(c => +c.value);

  if (!s.pwHash && !newPw) { $('newPw').focus(); return say(msg, 'Create an admin password first.', true); }
  if (!$('workStart').value || $('workStart').value >= $('workEnd').value) return say(msg, 'Work must start before it ends.', true);
  if (!days.length) return say(msg, 'Pick at least one workday.', true);
  if (!(lockMin >= 1) || !(unlockMin >= 0)) return say(msg, 'Lock time must be at least 1 minute, break time 0 or more.', true);

  const data = {
    domains: $('domains').value.split(/\s+/)
      .map(d => d.toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, ''))
      .filter(Boolean),
    text: $('text').value,
    image: s.image,
    workStart: $('workStart').value,
    workEnd: $('workEnd').value,
    days, lockMin, unlockMin
  };
  if (newPw) data.pwHash = await hash(newPw);
  try {
    await chrome.storage.local.set(data);
  } catch (err) {
    return say(msg, `Not saved: ${err.message}`, true);
  }
  if (data.pwHash) s.pwHash = data.pwHash;
  $('newPw').value = '';
  $('newPwLabel').textContent = 'Change password (leave empty to keep it)';
  say(msg, 'Saved. Open tabs pick up the new message and schedule now. Reload tabs to apply site list changes.');
};
