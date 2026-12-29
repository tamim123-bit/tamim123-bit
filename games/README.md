# Games

Demo games built with the installed [gamedev agent skills](../AGENTS.md).

| Game | Folder | How to play |
|------|--------|-------------|
| ☁️ Shadow Jumper | [`shadow-jumper/`](shadow-jumper/index.html) | Open `index.html` in a browser, or run `python3 -m http.server 8000` in this repo and visit `/games/shadow-jumper/` |

## Shadow Jumper

A single-file browser platformer — jump between the shadows of moving clouds.
Built by following the router: empty folder + platformer request → no heavy engine,
single HTML file (see `router` skill: *"A small browser game often needs no engine"*).

- **Controls:** ←/→ or A/D to move, Space/↑ to jump (double jump), R to restart, touch supported
- **Skills used:** `router` → `platformer` (gravity, platforms, double jump) · `game-feel` (coyote time, jump buffer, squash & stretch, landing dust, screen shake) · `input-systems` (keyboard + touch) · `game-ui-ux` (HUD, restart)

Want a different game? Just tell your agent, e.g. *"Make me a downhill racer"* — the `router` skill will pick the engine and skills.
