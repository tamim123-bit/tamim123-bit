# 💎 Gem Rush 3D — Roblox Obby Game

Ek complete 3D Roblox obby game — map code se khud banta hai, sirf Play dabao!

## 📱 Mobile par khelo (Web Version) — BILKUL FREE!

Roblox Studio sirf laptop/computer par chalta hai, isliye wahi game **mobile browser me chalne wala** bhi banaya hai (`web/` folder me). Sirf phone ka browser kholo aur khelo — koi download nahi, koi paisa nahi!

```bash
cd web
python3 -m http.server 8000
# Phir browser me kholo: http://localhost:8000
```

- 🕹️ Joystick = chalno · ⬆ JUMP button = kudna (2 baar = double jump)
- 👆 Screen par ungli ghumao = camera · 🏃 Sprint button = tez bhagna
- 🛒 Shop button se Speed/Jump/Magnet khareedo
- 💾 Progress (coins, gems, stage) browser me auto-save ho jata hai

## 🎮 Gameplay

| Feature | Detail |
|---------|--------|
| Obby Course | 30 random colorful platforms (har baar same seed, balanced difficulty) |
| Coins 🪙 | +10 coins, 5 sec me respawn |
| Gems 💎 | +50 coins + 1 gem, 10 sec me respawn |
| Checkpoints 🚩 | 5 checkpoints (har 6 platforms par), stage auto-save |
| Lava 🌋 | Girne par death — checkpoint se respawn |
| Finish 🏁 | +100 coins + 5 gems bonus, phir spawn par wapas |
| Moving Platforms | 2 moving platforms (extra coins ke liye shortcut) |
| Decoration | Trees, clouds, spawn signs, shop pads |

## 🛒 Shop

| Item | Price | Effect |
|------|-------|--------|
| ⚡ Speed Coil | 100 / 250 / 500 (3 levels) | Har level +4 WalkSpeed |
| 🦘 Jump Coil | 100 / 250 / 500 (3 levels) | Har level +15 JumpPower |
| 🧲 Coin Magnet | 750 (one-time) | 14 studs ke andar ke coins auto-collect |

Shop spawn ke paas pads par khade hone se khulega, ya neeche-right **Shop button** se bhi khul sakta hai. Coins aur progress **DataStore** me auto-save hote hain (har checkpoint / purchase / finish par).

## ⌨️ Controls

- **WASD** — Move
- **Shift** — Sprint (1.5x speed) · Mobile par Sprint button
- **Space x2** — Double Jump

## 🚀 Roblox Studio me kaise chalaye (Bina Rojo ke)

1. Roblox Studio kholo → **New Baseplate** template select karo
2. **ServerScriptService** me 2 Script banao:
   - `BuildMap` (src/server/BuildMap.server.lua ka code paste karo)
   - `GameServer` (src/server/GameServer.server.lua ka code paste karo)
3. **StarterPlayer → StarterPlayerScripts** me 2 LocalScript banao:
   - `HUD` (src/client/HUD.client.lua)
   - `SprintJump` (src/client/SprintJump.client.lua)
4. **Play** dabao — poora 3D map khud ban jayega! 🎉

> ⚠️ DataStore sirf published game me kaam karta hai (Studio me API access ON karna padega: Game Settings → Security → Enable Studio Access to API Services). Bina iske bhi game chalega, sirf save nahi hoga.

## 🔧 Rojo ke saath (Advanced)

Agar [Rojo](https://rojo.space/) installed hai:

```bash
rojo serve
```

Phir Roblox Studio me Rojo plugin se **Connect** karo — scripts auto-sync ho jayenge.

## 📁 Project Structure

```
GemRush3D/
├── default.project.json        # Rojo project file
├── web/                        # 📱 Mobile web version (Three.js) — phone par khelo!
│   ├── index.html              #   Screen, joystick, buttons, shop UI
│   ├── game.js                 #   Pura 3D game (player, physics, coins, shop)
│   └── three.min.js            #   Three.js engine (vendored)
├── src/
│   ├── server/
│   │   ├── BuildMap.server.lua   # 3D map builder (platforms, coins, trees...)
│   │   └── GameServer.server.lua # Leaderstats, DataStore, shop, collect logic
│   └── client/
│       ├── HUD.client.lua        # Coins/Gems/Stage HUD + Shop UI
│       └── SprintJump.client.lua # Shift sprint + double jump + mobile button
```

## 🛠️ Customize karna hai?

- **Map bada/chhota**: `BuildMap.server.lua` me `for i = 1, 30` loop change karo
- **Prices**: `GameServer.server.lua` me `SHOP` table edit karo
- **Colors**: `BuildMap.server.lua` me `palette` table badlo
- **Difficulty**: Platform gap/height ke numbers (`rng:NextNumber` wali lines)
