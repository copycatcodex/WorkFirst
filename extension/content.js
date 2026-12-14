(async () => {
  let s = await getSettings();
  if (!isBlockedHost(s, location.hostname)) return;

  const LOGO = `<svg class="logo" viewBox="0 0 140.293 144.357" aria-hidden="true">
    <path fill="#f5f3f3" d="M125.583 5.108C125.661 3.559 127.259 2.334 129.202 2.334C131.163 2.334 132.752 3.576 132.752 5.109L132.752 139.248C132.752 140.781 131.163 142.023 129.202 142.023C127.259 142.023 125.661 140.798 125.583 139.249C123.478 97.484 73.838 97.962 73.838 72.179C73.838 46.395 123.478 46.873 125.583 5.108Z"/>
    <path fill="#f5f3f3" d="M14.71 5.108C14.632 3.559 13.034 2.334 11.091 2.334C9.13 2.334 7.541 3.576 7.541 5.109L7.541 139.248C7.541 140.781 9.13 142.023 11.091 142.023C13.034 142.023 14.632 140.798 14.71 139.249C16.815 97.484 66.455 97.962 66.455 72.179C66.455 46.395 16.815 46.873 14.71 5.108Z"/>
    <path fill="#bb0000" d="M49.48 22.35C49.48 11.295 58.441 2.334 69.496 2.334C80.55 2.334 89.511 11.295 89.511 22.35C89.511 37.952 80.635 44.58 73.587 54.595C71.595 57.427 67.397 57.427 65.404 54.595C58.357 44.58 49.48 37.952 49.48 22.35Z"/>
  </svg>`;

  const host = document.createElement('div');
  host.setAttribute('style', 'all:initial !important;position:fixed !important;inset:0 !important;z-index:2147483647 !important;display:block !important;');
  const root = host.attachShadow({ mode: 'closed' });
  root.innerHTML = `<style>
    /* Translucent: the page stays visible but blurred too much to read or watch. */
    .wrap {
      position: fixed; inset: 0; overflow: hidden;
      color: #f5f3f3; font: 15px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; text-align: center;
      background:
        radial-gradient(70vmax 50vmax at 100% 100%, rgba(187, 0, 0, .35), transparent 70%),
        rgba(11, 11, 12, .45);
      backdrop-filter: blur(28px) saturate(120%);
    }
    .bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .mark { position: absolute; inset: 0; display: grid; place-items: center; pointer-events: none; }
    .mark .logo { width: 72px; height: 74px; opacity: .9; }
    /* Small dark pills keep text readable over any page or uploaded image (AA even on pure white). */
    .pill {
      position: absolute; left: 50%; transform: translateX(-50%); box-sizing: border-box; max-width: calc(100% - 32px);
      padding: 8px 16px; border-radius: 12px;
      background: rgba(11, 11, 12, .72); border: 1px solid rgba(255, 255, 255, .14);
      backdrop-filter: blur(12px);
    }
    .top { top: 16px; display: flex; align-items: center; gap: 8px; white-space: nowrap; }
    .top .logo { width: 15px; height: 16px; flex: none; }
    .time { font-weight: 700; font-variant-numeric: tabular-nums; }
    .next { color: #c9c2c2; }
    .msg { bottom: 20px; margin: 0; width: max-content; max-width: min(640px, calc(100% - 32px)); white-space: pre-line; overflow-wrap: anywhere; }
    [hidden] { display: none !important; }
  </style>
  <div class="wrap" role="dialog" aria-modal="true" aria-label="WorkFirst lock screen">
    <img class="bg" hidden alt="">
    <div class="mark">${LOGO}</div>
    <div class="pill top">${LOGO}<span class="next">Unlocks in</span><span class="time"></span><span class="next at"></span></div>
    <p class="pill msg"></p>
  </div>`;
  const img = root.querySelector('.bg'), mark = root.querySelector('.mark'), msg = root.querySelector('.msg');
  const time = root.querySelector('.time'), at = root.querySelector('.at');

  const render = () => {
    msg.textContent = s.text;
    msg.hidden = !s.text.trim();
    img.src = s.image;
    img.hidden = !s.image;
    mark.hidden = !!s.image; // the uploaded image replaces the centre logo
  };
  render();
  chrome.storage.onChanged.addListener(async () => { s = await getSettings(); render(); update(); });

  // Block keyboard shortcuts (e.g. YouTube space/k) while the overlay is up.
  const block = e => { if (host.isConnected) { e.stopImmediatePropagation(); e.preventDefault(); } };
  ['keydown', 'keypress', 'keyup'].forEach(t => window.addEventListener(t, block, true));

  function update() {
    const st = lockState(s);
    if (!st.locked) return host.remove();
    if (!host.isConnected) document.documentElement.append(host); // also re-adds if the page removes it
    time.textContent = fmtLeft(st.minsLeft);
    at.textContent = `at ${clockAt(st.minsLeft)}`;
    document.querySelectorAll('video,audio').forEach(m => m.pause());
  }
  update();
  setInterval(update, 1000);
})();
