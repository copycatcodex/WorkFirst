<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="extension/logo-light.svg">
    <img src="logo.svg" alt="WorkFirst logo" width="72">
  </picture>
</p>

<h1 align="center">WorkFirst</h1>

<p align="center"><b>Social media can wait for the break.</b><br>
A Chrome extension that covers distracting sites during work hours and opens them again on a schedule you set.</p>

<p align="center">
  <img src="docs/lock-screen.png" alt="WorkFirst lock screen over a blurred page, with a countdown at the top and the message at the bottom" width="760">
</p>

---

## Why WorkFirst

Blocking social media outright tends to backfire: people reach for their phone instead. WorkFirst keeps the door open on a timer. Sites stay covered while people focus, open up for a scheduled break, and a short chime lets everyone know when the break starts.

## What it does

- **Covers the sites you list.** Facebook, Instagram, YouTube (including Shorts), X/Twitter and Threads by default, subdomains included. Add or remove domains any time.
- **Can't be clicked through.** The lock screen sits above the page, takes every click, blocks keyboard shortcuts (no space-to-play on YouTube), pauses any video or audio, and puts itself back if the page removes it.
- **See-through lock screen.** The page stays visible behind a heavy blur, so it's clear where you are, but nothing can be read or watched.
- **Your own image or GIF.** Upload one and it fills the whole lock screen. Your message sits in a small bar at the bottom, the countdown in a small bar at the top.
- **Work hours and workdays.** Outside them, everything is open.
- **Focus and break cycle.** For example: lock for 105 minutes, then a 15 minute break, repeating from the start of the work day. The settings page lists the resulting break times before you save.
- **Break chime.** A short sound when a break starts. Anyone can switch it on or off.
- **Admin password.** Every other setting is behind a password. Only a SHA-256 hash is stored, on the PC itself.
- **No accounts, no server, no tracking.** Everything stays in Chrome's local storage on each PC.

<table>
  <tr>
    <td width="50%"><img src="docs/lock-screen-image.png" alt="Lock screen with an uploaded image filling the screen"><br><sub>With an uploaded image (a test image shown here)</sub></td>
    <td width="50%" align="center"><img src="docs/popup.png" alt="Toolbar popup showing focus time countdown, chime switch and admin settings button" width="300"><br><sub>Toolbar popup</sub></td>
  </tr>
</table>

---

## Quick start (try it on your own PC)

1. Open `chrome://extensions` and switch on **Developer mode** (top right).
2. Click **Load unpacked** and pick the **`extension`** folder (not the repo root, it has no `manifest.json`).
3. Click the WorkFirst icon, open **Admin settings**, create a password, and save.
4. Open facebook.com during work hours. The lock screen should appear.

Remove this test copy before you roll it out with the steps below.

## Rolling it out to a team

A normally installed extension can be removed by anyone from `chrome://extensions`. To make it stick, publish it once to the Chrome Web Store as **Unlisted**, then force-install it with Chrome policy on every PC.

### 1. Publish to the Chrome Web Store (once)

1. Go to the [Chrome Web Store developer console](https://chrome.google.com/webstore/devconsole) and sign in with the company Google account.
2. Pay the one-time developer registration fee (USD 5).
3. Open the `extension` folder, select everything inside it (Ctrl+A), right-click, **Compress to ZIP file**.
   `manifest.json` must be at the top level of the zip, not inside an `extension` folder.
4. Click **New item** and upload the zip.
5. **Store listing**: description, icon (`extension/icon128.png`), at least one screenshot (the images in `docs/` work).
6. **Privacy**:
   - Single purpose: "Covers social media sites during work hours."
   - Permission reasons: `storage` saves settings, `alarms` checks the schedule, `offscreen` plays the break chime, and site access shows the lock screen on blocked sites.
   - Data usage: no data collected.
7. **Distribution**: set Visibility to **Unlisted**, so it does not show up in search.
8. **Submit for review.** Expect a few days, since the extension runs on all sites.
9. Once approved, copy the **extension ID** (32 letters, shown in the dashboard and in the item URL).

Tip: open both files in `it/` with Notepad and replace `ISI_ID_EKSTENSI_DI_SINI` with that ID, so IT never has to type it.

### 2. Install on each employee PC

1. Copy `it/pasang-workfirst.cmd` to the PC (USB drive or network share).
2. Double-click it and click **Yes** on the administrator prompt.
3. Close every Chrome window and open Chrome again.
4. Check `chrome://policy`: `ExtensionInstallForcelist` should show status OK.
5. WorkFirst installs itself within a minute or two. In `chrome://extensions` it shows as managed by your organization, with no Remove button.

What the script locks down:

| Policy | Effect |
|---|---|
| `ExtensionInstallForcelist` | Force-installs WorkFirst. It can't be removed or disabled. |
| `IncognitoModeAvailability = 1` | Turns off Incognito, where extensions don't run. |
| `DeveloperToolsAvailability = 2` | Turns off DevTools (F12), so the lock screen and password can't be bypassed from the console. |
| `BrowserAddPersonEnabled = 0` | No new Chrome profiles, which would start with empty settings. |
| `BrowserGuestModeEnabled = 0` | Turns off Guest mode, where extensions don't run. |

The script is safe to run twice and leaves other force-installed extensions alone. Its on-screen messages are in Indonesian.

### 3. Set up each PC

Settings live **per PC, per Chrome profile**. On each PC:

1. Click the puzzle icon in the toolbar, choose **WorkFirst**, then **Admin settings**.
2. Adjust the settings, fill in **Create an admin password**, and click **Save settings**.

<p align="center">
  <img src="docs/settings.png" alt="Admin settings page with blocked sites, lock screen, schedule and password sections" width="520">
</p>

| Setting | Notes |
|---|---|
| **Blocked sites** | One domain per line. `facebook.com` also covers `m.facebook.com`. Reload open tabs to apply list changes. |
| **Lock screen** | Message (bottom bar) and an optional image or GIF up to 3 MB (fills the screen). |
| **Schedule** | Work hours and workdays. |
| **Focus and break cycle** | Lock X minutes, break Y minutes, repeating from the start of work. Defaults (08:00, 105, 15) give breaks at 09:45-10:00, 11:45-12:00, 13:45-14:00 and 15:45-16:00. A break of 0 keeps sites covered all day. |
| **Break chime** | Free for anyone to switch, also from the toolbar popup. |

Once a password exists, the page opens behind **Admin sign-in**. Forgot it? Run `copot-workfirst.cmd`, then `pasang-workfirst.cmd` again. Settings start from scratch.

## Updating

1. Bump `"version"` in `extension/manifest.json` (for example `1.0.0` to `1.0.1`).
2. Zip the contents of `extension/` again, upload it in the developer console (**Package**, **Upload new package**) and submit.
3. PCs update on their own within a few hours. Settings and passwords are kept.

## Removing it from a PC

Double-click `it/copot-workfirst.cmd`, then restart Chrome. The extension, its settings and password, and every policy listed above are removed.

## Known limits

- **Chrome only.** Other browsers on the same PC (Edge, Firefox) are not covered. Remove them or block their installation.
- **Windows admin accounts can undo the policies** in the registry. Give employees standard Windows accounts.
- **No overnight shifts yet.** Work hours must start and end on the same day.
- **The chime can be up to 30 seconds late.** The schedule is checked every 30 seconds.
- **The image is cropped to fill the screen.** Pick a landscape image with the subject near the middle.

## Project layout

| Path | What it is |
|---|---|
| `extension/` | The extension itself (load this folder in Chrome) |
| `it/pasang-workfirst.cmd` | Install script for IT: force-install and lock down Chrome |
| `it/copot-workfirst.cmd` | Removes everything from one PC |
| `logo.svg` | Source logo. The PNG icons and `extension/logo-light.svg` (light ink for dark backgrounds) are made from it |
| `docs/` | Screenshots used in this README |
| `test.js` | Schedule logic checks: `node test.js` |
