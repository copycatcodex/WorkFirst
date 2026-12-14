const $ = id => document.getElementById(id);
let s;

function render() {
  const st = lockState(s);
  $('time').hidden = !st.work;
  if (!st.work) {
    $('state').textContent = 'Off hours';
    $('detail').textContent = 'Blocked sites are open outside work hours.';
    return;
  }
  $('time').textContent = fmtLeft(st.minsLeft);
  $('state').textContent = st.locked ? 'Focus time' : 'Break time';
  $('detail').textContent = st.locked ? `Unlocks at ${clockAt(st.minsLeft)}` : `Locks again at ${clockAt(st.minsLeft)}`;
}

(async () => {
  try {
    s = await getSettings();
  } catch (err) {
    $('state').textContent = 'Could not read settings';
    $('detail').textContent = 'Close this popup and open it again.';
    $('state').classList.add('error');
    return;
  }
  $('sound').checked = s.sound;
  render();
  setInterval(render, 1000);
})();

$('sound').onchange = () => chrome.storage.local.set({ sound: $('sound').checked });
$('test').onclick = () => chrome.runtime.sendMessage('test-beep');
$('opts').onclick = () => chrome.runtime.openOptionsPage();
