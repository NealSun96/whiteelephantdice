# Sunnie's Christmas

The Christmas scene uses locally bundled CC0 illustrations from Kitbitz / Kits Library, with decorated trees, a wreath, holly, candy canes, a snowman, and snow. See [ASSET-CREDITS.md](ASSET-CREDITS.md) for sources and licensing. Animated snowfall and ornaments respect reduced-motion settings; all decorative layers ignore taps.

## Phone performance

The page uses six small WebP delivery copies (215 KB total, versus 4.57 MB of original JPEGs). Originals remain in `SunniePhoto/`; rebuild delivery copies with `python scripts/optimize-photos.py` using Pillow. Photos load on demand, while offline installation is deferred until after page load. The worker caches a complete version and serves its known files directly from cache; bump its version whenever any cached file changes.

Snowfall animates a composited transform rather than repainting background positions. The dice canvas matches its displayed size, caps resolution at 2x, caches text layout and lighting gradients, and has no per-frame CSS blur. The render-cost test at 320 CSS pixels and 3x device density reduced the backing bitmap from 1,285,200 to 331,520 pixels. These are workload measurements, not a measured phone frame-rate guarantee.

A Christmas-themed, phone-friendly white elephant gift exchange die. A small "Sunnie's Christmas" title sits above the tappable die. Each completed roll shows its action alongside a randomly selected Sunnie photo in the bottom panel. Photo choices are independent of the dice action; repeats are allowed. All 12 actions remain equally likely.

## Run locally

Requires Node.js 18 or newer. No dependencies or installation needed.

```sh
npm start
```

Open http://localhost:4173. To preview on a phone connected to the same Wi-Fi, open `http://YOUR-COMPUTER-LAN-IP:4173` while the server is running (the firewall must allow the connection). Use HTTPS hosting for offline support.

```sh
npm test
```

## Publish with GitHub Pages

1. Push these project files to the `main` branch of `NealSun96/whiteelephantdice`.
2. For GitHub Free, the repository must be public. A qualifying paid plan can use Pages from a private repository.
3. In the repository, open **Settings → Pages**.
4. Choose **Deploy from a branch**, select **main** and **/ (root)**, then save.
5. After deployment, visit https://nealsun96.github.io/whiteelephantdice/.

All paths are relative so the project works at the GitHub Pages repository URL. No build service, API key, backend, external font, or library is required.

On iPhone, open the site in Safari, then use **Share → Add to Home Screen**. On Android, use your browser menu’s **Add to Home screen** or install option. After a successful online visit and service worker installation, the core app is cached for offline use. Browser storage eviction or private browsing can remove this cache.

## Playing

Everyone starts with a gift. Agree on rounds and stealing limits, then take turns rolling. Follow the displayed action. If an action cannot be performed, roll again. The die provides actions; the group manages gifts and turns.

The 12 exact action strings live in `dice.js`. The 3D geometry is a mathematical dodecahedron rendered on a 2D canvas; the selected face settles toward the viewer and matches the result card. Screen readers receive the result, keyboard users can activate the die button, and reduced-motion preferences replace the spin with a brief result transition. Vibration is used only where supported.

## Files

- `index.html`, `styles.css`: responsive interface
- `dice.js`: actions, unbiased random selection, geometry
- `app.js`: rendering and interaction
- `photos.js`, `SunniePhoto/`: six original photos, independent random selection, and per-photo display framing
- `manifest.webmanifest`, `icon.svg`, `sw.js`: home-screen metadata and offline cache
- `scripts/serve.js`: dependency-free development server
- `tests/`: randomness boundaries, geometric correctness, and all 12 complete roll interactions using a simulated DOM/canvas

## Connect this local checkout

The initial environment allowed `git init` but blocked writes to `.git/config` and outbound Git connections. Files were saved to GitHub through its API instead. To connect this still-uncommitted local checkout, run these commands in a normal terminal in `D:\whiteelephantdice`:

```sh
git remote add origin https://github.com/NealSun96/whiteelephantdice.git
git fetch origin
git reset --mixed origin/main
git branch --set-upstream-to=origin/main main
```

The mixed reset aligns the index and branch with GitHub without overwriting the working files. Use these initial setup commands only before making local commits; afterward use your usual Git workflow.

When changing cached assets, increment the cache version in `sw.js`. Close existing app tabs and reopen to activate an updated worker.
