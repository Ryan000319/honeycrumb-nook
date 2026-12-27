# Honeycrumb Nook

Honeycrumb Nook is a 2-player cottage bakery web app built for couples. Both partners share a warm illustrated cottage with free-walking avatars, overhead speech bubbles, couple emotes and hugs, adoptable pets, three connected rooms, 192 background combinations per room, a music-box jukebox, a love coupon capsule machine, and six simple 60fps mini-games.

## Key Features

- **Live 2-Player Co-Op Presence:** Walk around together using `WASD`, Arrow keys, or tap-to-walk. Chat with live overhead speech bubbles, trigger 8 quick emotes (`1` through `8`), and perform 5 proximity couple duets (`Hug`, `Nose Boop`, `High-Five`, `Happy Dance`, `Share Tea`).
- **Invite & Co-Op Mini-Games:** Send a live game invite ticket to your partner and play 6 gentle mini-games solo or together with a 2x Co-Op Harmony coin bonus:
  1. **Tropical Durian Drop:** Physics fruit-stacking merge game inspired by Shopee Fruity, climbing 10 tiers from Calamansi to Musang King Durian.
  2. **Bakery 3-Tile Tray:** Relaxing pastry matching tray with no timer and a forgiving spare slot.
  3. **Pantry Shelf Sort:** Calm jar-sorting puzzle with unlimited undo.
  4. **Tea-Table 4x4 Merge:** Slide tea treats together to serve partner and pet cravings.
  5. **Honest Plushie Claw:** True-grip plushie crane where every won plushie displays on your Attic Loft shelf.
  6. **Sunlit Pancake Stack:** Gentle 1-tap pancake tower stacking.
- **5 Cozy Pets (Zero Guilt):** Adopt Miso the Calico Cat, Pudding the Call Duck, Brioche the Corgi Pup, Mochi the Lop Bunny, and Yuzu the Baby Capybara. Pets nap and wander happily with no hunger decay, and petting one together triggers Double Petting Bliss.
- **3 Connected Rooms & 192 Background Combos:** Unlock the **Bakery Nook**, **Sunlit Garden Patio**, and **Starlight Attic Loft**, each with 4-tier upgradeable furniture, 8 wallpapers, 6 floors, and 4 animated sky views.
- **Meaningful Coin Sinks:** Spend shared Honey Coins on twin outfits and hats, 5 procedural music-box jukebox tracks, real-life Love Coupons on a shared fridge board, and gift-wrapped counter surprises.
- **Tri-Format Responsive Layout:** Built from one codebase for **iPhone (iOS PWA)**, **iPad Split-Stage Cozy Folio**, and **MacBook / Desktop PC Widescreen Studio**, complete with an instant `Auto | Mac/PC | iPad | iPhone` format switcher.

## Run Locally

No build step is required for local preview:

```bash
python3 -m http.server 8765
```

Open `http://127.0.0.1:8765/` in two tabs (or click **Split Tab** inside the top Co-Op pill) to test live 2-player movement, chat, emotes, and mini-game invites immediately.

## Deploy Live Multiplayer Server (Cloudflare Workers + Durable Objects)

`worker.js` and `wrangler.jsonc` host both the static web app and the real-time `CoupleRoomDO` SQLite Durable Object WebSocket server on one HTTPS URL (free tier eligible):

```bash
npx wrangler@latest login
npx wrangler@latest deploy
```

Once deployed, open your `https://honeycrumb-nook.<your-subdomain>.workers.dev` URL, tap **Invite Partner**, and send the room link (`?room=CODE&role=her`) to your partner on her iPhone, iPad, or laptop.

> **Heads up:** live sync between two different devices needs the Cloudflare Worker above. A plain static host like GitHub Pages can only sync tabs inside the same browser, so use the `workers.dev` link when you play together.

## Automatic GitHub Pages & Workers CI

Pushing to `main` triggers `.github/workflows/deploy.yml`:
1. **GitHub Pages** deploys automatically once Pages is set to **GitHub Actions** in your repository settings.
2. **Cloudflare Workers** deploys automatically on every push if you set repository variable `ENABLE_CLOUDFLARE_DEPLOY=true` and add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` to GitHub repository secrets.
