importScripts('schedule.js');

chrome.alarms.create('tick', { periodInMinutes: 0.5 });

chrome.alarms.onAlarm.addListener(async () => {
  const s = await getSettings();
  const { locked } = lockState(s);
  const { wasLocked } = await chrome.storage.session.get('wasLocked');
  await chrome.storage.session.set({ wasLocked: locked });
  if (wasLocked && !locked && s.sound) beep();
});

chrome.runtime.onMessage.addListener(msg => { if (msg === 'test-beep') beep(); });

async function beep() {
  if (!(await chrome.offscreen.hasDocument())) {
    await chrome.offscreen.createDocument({
      url: 'offscreen.html', reasons: ['AUDIO_PLAYBACK'], justification: 'Chime when a scheduled break starts'
    });
  }
  chrome.runtime.sendMessage('beep');
}
