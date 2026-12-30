# 🎮 Game Collection

Is repo mein **2 complete games** hain — dono browser mein khelo, koi install nahi!

| Game | Folder | Type |
|---|---|---|
| 🌳 **Pixel Grove Quest** | [`index.html`](index.html) | 2.5D isometric pixel-art |
| ⚔️ **Blade of the Grove** | [`sword-quest-3d/`](sword-quest-3d/index.html) | Real 3D sword-fighting |

---

## 🌳 Pixel Grove Quest — 2.5D Pixel Art Game

Screenshot-style 2.5D isometric adventure: 12 golden crystals collect karo,
depth-sorting se asli 2.5D feel, minimap, slimes, butterflies, retro sounds.
Pure HTML/CSS/JS — file double-click karke bhi chal jata hai.

**Controls:** WASD/Arrows = move • SHIFT = run • P = pause • M = mute • 📱 touch joystick

---

## ⚔️ Blade of the Grove — Real 3D Sword Quest

**Real 3D engine (Three.js WebGL)** ke saath bana hua full 3D action game:

### 🧍 3D Human Character
- Full 3D body — head, torso, arms, legs, sword (sab 3D meshes)
- Procedural animation: walk cycle, run, jump pose, idle breathing
- **3-hit sword combo** — horizontal slash → overhead chop → spin slash
- Sword trail effect, hit flinch, death fall animation

### ⚙️ Real Physics
- Gravity + jumping, acceleration/friction movement
- Circle collision (trees, rocks, pond), world bounds
- Knockback on hits, enemy separation, attack lunge
- Stamina system (sprint + attacks)

### 🌍 3D World
- 3D trees (blob + pine), rocks, glowing crystals, pond
- Grass tufts, flowers, drifting clouds, distant mountains, fog
- Dynamic shadows, ACES tone mapping, soft lighting

### 👹 Enemies & Waves
- Goblins + Brutes with AI (wander → chase → windup → strike)
- Health bars, damage numbers, particle bursts
- Endless waves, heart pickups (+25 HP), score & timer

### 📱 Mobile + 🖥️ PC
- **PC:** mouse drag = camera, click = attack, WASD + SPACE + SHIFT
- **Mobile:** virtual joystick (left), ⚔️ attack + ⬆️ jump buttons, right-side drag = camera, full joystick = run

### ▶️ Run Karna

```bash
python3 -m http.server 8000
# phir browser mein kholo:
# http://localhost:8000/sword-quest-3d/   (3D game)
# http://localhost:8000/                   (2.5D game)
```

> ⚠️ 3D game ES modules use karta hai, isliye file ko double-click karne par
> Chrome block kar sakta hai — local server chalana best hai (upar wala command).
> Three.js engine (`three.module.js`) repo mein hi vendored hai, internet ki zaroorat nahi. 🎉
