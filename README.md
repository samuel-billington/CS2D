# CS2D — Top-Down 2D Counter-Strike 2 Simulation

A fast, instant-play top-down 2D tactical shooter built with pure HTML5 Canvas, CSS, and JavaScript — no build step required.

## Play Online
Enable **GitHub Pages** (`Settings → Pages → main / (root)`) to play directly at:
`https://samuel-billington.github.io/CS2D/`

## Features
- **16 Playable Maps (4×4 grid)**: Dust II, Mirage, Anubis, Inferno, Nuke, Overpass, Ancient, Vertigo, Train, Office, Italy, Cache, Cobblestone, **🌳 Jungle**, **🏠 House**, and **🌉 Skybridges** (3× larger multi-level map with 7 bridges, solid side guardrails, and true over/under visibility culling).
- **6 Game Modes**:
  - **5v5 Competitive** (C4 bomb plant/defuse, economy, halftime swap, first to 7)
  - **3v3 Rush** (Central Tower king-of-the-hill, respawns, overtime, last holder wins)
  - **2v2 Wingman** (2v2 bomb defusal, first to 6)
  - **1v1 Duel** (Pure aim duel, no bomb, first to 7)
  - **Deathmatch** (Fast respawns, killstreak warmup, first to 30)
  - **Practice** (10 continuously moving passive bots that never shoot, unlimited time, instant respawn)
- **Arsenal & Reloading**: 23 firearms with authentic CS2 magazine & reserve capacities, mandatory reloading (`R` or auto-reload), live Buy Menu (`B`) hover previews with equipped skins, sniper `1X`/`2X` scopes (`RMB`), grenades with bounce trajectory preview, and **Zeus x27** (slot 6, 1-shot close-range zap, 20s recharge).
- **Skins & Knives**: 23 weapon skins (unlock curve doubling from 5 to 640 kills, then 1,000 → +500 up to 7,500) + 9 knives including **★ Sovereign | Celestial** (5,000 kills).
- **Per-Mode Rankings (41 MVP Ranks)**: Separate ranks & leaderboards for `5v5`, `3v3 Rush`, `2v2`, `1v1`, and `DM` — climbing from **Bronze 1 (`★1`)** through **Unreal 5 (`★475`)** to **👑 Master (`★500`)**, saved locally in `localStorage`.

## Controls
- **Move**: `WASD` / `ZQSD` (`Shift` to walk)
- **Aim / Fire / Throw**: Mouse + `LMB`
- **Scope / Lob Grenade**: `RMB`
- **Reload**: `R`
- **Switch Weapons**: **Mouse Scroll Wheel**, `1–6` (`& é " ' ( -` on AZERTY), Numpad, or click HUD slot chips
- **Buy Menu**: `B`
- **Plant / Defuse C4**: Hold `E`
- **Scoreboard**: Hold `Tab`
