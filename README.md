# Second Home

A cozy live two-player home and mini-game web app built for couples. Walk around together, send emotes and funny faces, raise chill pets, decorate three connected rooms, answer daily questions, spin date-night wheels, collect keepsakes, and play 12 simple one-thumb mini-games solo or together.

## Live App
- Play together: https://honeycrumb-nook.honeycrumb.workers.dev
- GitHub Pages mirror: https://ryan000319.github.io/honeycrumb-nook/

## What's Inside (v3)
- **Move-In Creator:** Enter your name, pick your partner's name or room code, choose Boy, Girl, or Cozy Mix style silhouettes, pick from 16 categorized hairstyles, 12 resting and funny faces, and starter outfits.
- **Full-Bleed Anti-Rectangle World:** Edge-to-edge overscanned Bakery, Sunlit Garden Patio, and Starlight Attic Loft with painted watercolor textures, floating ceramic controls, kiss-cut stickers, perforated postage tickets, and a collapsible Midori sketchbook on desktop and iPad.
- **Clean Social UX:** Lower-left Expression Stamp fanning out Emotes, Funny Faces, and Couple Duets plus one quiet `"Say something cozy..."` speech-bubble input.
- **12 Cozy Mini-Games (Solo + Co-Op):** Tropical Durian Drop, Bakery 3-Tile Tray, Pantry Shelf Sort, Tea-Table 4x4 Merge, Honest Plushie Claw, Sunlit Pancake Stack, Honeycomb Block Bake, Boba Pearl Pop, Ribbon-Tie Bento Pack, Kaya Toast Flip & Butter, Matcha Pour & Swirl, and Lantern Pond Fishing.
- **Zero-Guilt Meta Loop:** Daily 2x Spotlight Game, 3 Daily Cozy Quests, Rested Morning Bonus, Golden Hour Fever, 36-Star Milestones, and 3-second visual How-To cards inside every game.
- **Couple Quality-of-Life:** Daily Question Jar with asymmetric reveal, Live Mood badges with a "Thinking of You" nudge, Anniversary and Countdown Calendar, Date-Night / "What to Eat" Spinner Wheel, Miso's 4-step guided room tour, permanent `?` Cottage Handbook, and JSON save export/import.

## Local Preview
```bash
python3 -m http.server 8765 --bind 127.0.0.1
```
Open `http://127.0.0.1:8765/?room=MYROOM&role=you` and `http://127.0.0.1:8765/?room=MYROOM&role=her` side by side to test live two-player sync.

## Deploying to Cloudflare Workers
```bash
npx wrangler@latest deploy
```
`wrangler.jsonc` serves the static app alongside the `CoupleRoomDO` Durable Object WebSocket server for cross-device live rooms. `standalone.html` is excluded from deployment via `.assetsignore`.
