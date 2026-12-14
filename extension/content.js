(async () => {
  let s = await getSettings();
  if (!isBlockedHost(s, location.hostname)) return;

  const host = document.createElement('div');
  host.setAttribute('style', 'all:initial !important;position:fixed !important;inset:0 !important;z-index:2147483647 !important;display:block !important;');
  const root = host.attachShadow({ mode: 'closed' });
  root.innerHTML = `<style>
    .wrap{position:fixed;inset:0;box-sizing:border-box;padding:24px;background:#0f172a;color:#f8fafc;
      display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;
      font:18px/1.5 system-ui,sans-serif;text-align:center}
    img{max-width:min(480px,80vw);max-height:50vh;border-radius:12px}
    .msg{margin:0;max-width:800px;font-size:28px;font-weight:600;white-space:pre-line}
    .timer{margin:0;opacity:.7;font-size:16px}
  </style><div class="wrap"><img hidden alt=""><p class="msg"></p><p class="timer"></p></div>`;
  const img = root.querySelector('img'), msg = root.querySelector('.msg'), timer = root.querySelector('.timer');

  const render = () => { msg.textContent = s.text; img.src = s.image; img.hidden = !s.image; };
  render();
  chrome.storage.onChanged.addListener(async () => { s = await getSettings(); render(); update(); });

  // Block keyboard shortcuts (e.g. YouTube space/k) while the overlay is up.
  const block = e => { if (host.isConnected) { e.stopImmediatePropagation(); e.preventDefault(); } };
  ['keydown', 'keypress', 'keyup'].forEach(t => window.addEventListener(t, block, true));

  function update() {
    const st = lockState(s);
    if (!st.locked) return host.remove();
    if (!host.isConnected) document.documentElement.append(host); // also re-adds if the page removes it
    timer.textContent = `Terbuka lagi dalam ${Math.ceil(st.minsLeft)} menit`;
    document.querySelectorAll('video,audio').forEach(m => m.pause());
  }
  update();
  setInterval(update, 1000);
})();
