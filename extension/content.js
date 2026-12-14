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
    .wrap {
      position: fixed; inset: 0; box-sizing: border-box; padding: 24px; overflow: auto;
      display: grid; place-items: center;
      color: #f5f3f3; font: 16px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; text-align: center;
      background:
        radial-gradient(70vmax 50vmax at 100% 100%, rgba(187, 0, 0, .45), transparent 70%),
        radial-gradient(50vmax 35vmax at 0% 0%, rgba(187, 0, 0, .18), transparent 70%),
        #0b0b0c;
    }
    .card {
      box-sizing: border-box; width: min(560px, 100%); padding: 40px 32px;
      background: rgba(255, 255, 255, .06); border: 1px solid rgba(255, 255, 255, .14); border-radius: 24px;
      backdrop-filter: blur(18px) saturate(140%);
      box-shadow: 0 24px 60px rgba(0, 0, 0, .45), inset 0 1px 0 rgba(255, 255, 255, .08);
    }
    .logo { display: block; width: 46px; height: 48px; margin: 0 auto 28px; }
    img { display: block; max-width: 100%; max-height: 40vh; margin: 0 auto 28px; border-radius: 14px; }
    h1 { margin: 0 0 32px; font-size: clamp(22px, 4vw, 30px); font-weight: 650; line-height: 1.3; white-space: pre-line; overflow-wrap: anywhere; }
    .time { margin: 0; font-size: clamp(48px, 11vw, 76px); font-weight: 700; line-height: 1; letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
    .next { margin: 12px 0 0; color: #c9c2c2; }
    .brand { margin: 28px 0 0; color: #c9c2c2; font-size: 13px; }
    @media (max-width: 480px) { .card { padding: 32px 20px; } }
  </style>
  <div class="wrap" role="dialog" aria-modal="true" aria-label="WorkFirst lock screen">
    <div class="card">
      ${LOGO}
      <img hidden alt="">
      <h1></h1>
      <p class="time"></p>
      <p class="next"></p>
      <p class="brand">WorkFirst</p>
    </div>
  </div>`;
  const img = root.querySelector('img'), msg = root.querySelector('h1');
  const time = root.querySelector('.time'), next = root.querySelector('.next');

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
    time.textContent = fmtLeft(st.minsLeft);
    next.textContent = `Unlocks at ${clockAt(st.minsLeft)}`;
    document.querySelectorAll('video,audio').forEach(m => m.pause());
  }
  update();
  setInterval(update, 1000);
})();
