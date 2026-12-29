# tamim123-bit

Game development project with AI agent skills installed.

## GameDev Skills Setup ✅

Installed from [gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) — the repo shown in the video (77→82 skills, 12 engines).

**Install command used:**
```bash
npx skills add gamedev-skills/awesome-gamedev-agent-skills -y
```

**What was installed:**
- 83 skills in `.agents/skills/` (82 + `router`)
- Symlinks in `.claude/skills/` for Claude Code
- `skills-lock.json` for version tracking
- `AGENTS.md` with the router line so the agent auto-picks the right skill

**Engines:** Godot, Unity, Unreal, Bevy, Phaser, three.js, PixiJS, Roblox, Defold, LÖVE, pygame, Ebitengine

**Try it:** Open this folder in your AI coding agent (Claude Code, Cursor, Codex, Copilot, Gemini CLI, etc.) and say:

> Make me a game, surprise me

The `router` skill will detect the engine and load the right skills. Or type `/router` (Claude Code/Cursor) or `$router` (Codex) to trigger manually.

**Update later:**
```bash
npx skills add gamedev-skills/awesome-gamedev-agent-skills -y
```

See [AGENTS.md](AGENTS.md) for full details.
