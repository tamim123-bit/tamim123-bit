# tamim123-bit — Game Development Project

For any game-development task, load the `router` skill first and follow the skill it points to.

## GameDev Agent Skills (installed)

This project has [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) installed via the official installer:

```bash
npx skills add gamedev-skills/awesome-gamedev-agent-skills -y
```

- **83 skills** installed in `.agents/skills/` (82 skills + `router`)
- Symlinked for Claude Code in `.claude/skills/`
- Lockfile: `skills-lock.json` (tracks source commit for updates)
- Engines covered: Godot, Unity, Unreal, Bevy, Phaser, three.js, PixiJS, Roblox, Defold, LÖVE, pygame, Ebitengine
- Categories: engines, disciplines (game-feel, audio, AI, UI, etc.), genres (platformer, RPG, FPS, etc.), workflows (game-loop, game-jam, prototype-fast, publishing)

### How to use

Just describe the game in plain words — the `router` skill picks the right engine/skill automatically. Examples:

- "Make me a platformer where I jump between shadows of moving clouds"
- "Add a double jump to my Godot player"
- "Make an inventory for my Unity RPG"
- "Play my browser game on a phone and test restart"

Manual triggers (if the agent doesn't auto-pick):
- Claude Code / Cursor: `/router` or `/game-loop`
- Codex: `$router` or `$game-loop`

### Update skills

```bash
npx skills add gamedev-skills/awesome-gamedev-agent-skills -y
```

### Verify install

```bash
npx skills list
ls .agents/skills/ | wc -l   # should be 83
```

Source: https://github.com/gamedev-skills/awesome-gamedev-agent-skills
Docs: https://gamedev-skills.github.io/awesome-gamedev-agent-skills/
