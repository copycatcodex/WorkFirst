const $ = id => document.getElementById(id);
(async () => {
  const s = await getSettings(), st = lockState(s);
  $('status').textContent = !st.work ? 'Di luar jam kerja: bebas.'
    : st.locked ? `Terkunci. Jeda dalam ${Math.ceil(st.minsLeft)} menit.`
    : `Jeda istirahat. Sisa ${Math.ceil(st.minsLeft)} menit.`;
  $('sound').checked = s.sound;
})();
$('sound').onchange = () => chrome.storage.local.set({ sound: $('sound').checked });
$('test').onclick = () => chrome.runtime.sendMessage('test-beep');
$('opts').onclick = () => chrome.runtime.openOptionsPage();
