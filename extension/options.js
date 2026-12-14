const $ = id => document.getElementById(id);
let s, unlocked = false;

async function hash(pw) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('fokus-kerja:' + pw));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function showImg() { $('preview').src = s.image; $('preview').hidden = !s.image; }

function setLocked(locked) {
  unlocked = !locked;
  $('fs').disabled = locked;
  $('login').hidden = !locked;
}

(async () => {
  s = await getSettings();
  $('domains').value = s.domains.join('\n');
  $('text').value = s.text;
  $('workStart').value = s.workStart;
  $('workEnd').value = s.workEnd;
  document.querySelectorAll('[name=day]').forEach(c => c.checked = s.days.includes(+c.value));
  $('lockMin').value = s.lockMin;
  $('unlockMin').value = s.unlockMin;
  $('sound').checked = s.sound;
  $('newPwLabel').textContent = s.pwHash ? 'Ganti password (kosongkan jika tetap)' : 'Buat password admin (wajib)';
  showImg();
  setLocked(!!s.pwHash);
})();

$('sound').onchange = () => chrome.storage.local.set({ sound: $('sound').checked });

$('loginBtn').onclick = async () => {
  if (await hash($('pw').value) === s.pwHash) { setLocked(false); $('loginMsg').textContent = ''; }
  else $('loginMsg').textContent = 'Password salah';
};

$('image').onchange = () => {
  const f = $('image').files[0];
  if (!f) return;
  if (f.size > 3e6) return alert('Maksimal 3 MB');
  const r = new FileReader();
  r.onload = () => { s.image = r.result; showImg(); };
  r.readAsDataURL(f);
};
$('clearImg').onclick = () => { s.image = ''; showImg(); };

$('admin').onsubmit = async e => {
  e.preventDefault();
  if (!unlocked) return;
  const newPw = $('newPw').value;
  if (!s.pwHash && !newPw) return $('msg').textContent = 'Buat password admin dulu.';
  if ($('workStart').value >= $('workEnd').value) return $('msg').textContent = 'Jam mulai harus sebelum jam selesai.';
  const data = {
    domains: $('domains').value.split(/\s+/)
      .map(d => d.toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, ''))
      .filter(Boolean),
    text: $('text').value,
    image: s.image,
    workStart: $('workStart').value,
    workEnd: $('workEnd').value,
    days: [...document.querySelectorAll('[name=day]:checked')].map(c => +c.value),
    lockMin: +$('lockMin').value,
    unlockMin: +$('unlockMin').value
  };
  if (newPw) data.pwHash = s.pwHash = await hash(newPw);
  await chrome.storage.local.set(data);
  $('newPw').value = '';
  $('newPwLabel').textContent = 'Ganti password (kosongkan jika tetap)';
  $('msg').textContent = 'Tersimpan. Tab yang sudah terbuka ikut berubah; ubahan daftar situs berlaku setelah tab di-reload.';
};
