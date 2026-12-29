--[[
	GemRush 3D — Map Builder (Server Script)
	================================================
	ServerScriptService me daalo. Play karte hi poora 3D map khud ban jayega!
	- Obby platforms, coins, gems, checkpoints, lava, finish, shop pads, trees, clouds
]]

local Workspace = game:GetService("Workspace")
local CollectionService = game:GetService("CollectionService")
local RunService = game:GetService("RunService")
local Lighting = game:GetService("Lighting")

-- Purana map saaf karo (dobara chalane par duplicate nahi banega)
local old = Workspace:FindFirstChild("GemRushMap")
if old then old:Destroy() end

local MAP = Instance.new("Folder")
MAP.Name = "GemRushMap"
MAP.Parent = Workspace

local rng = Random.new(20241229)

local function part(name, size, pos, color, material, parent)
	local p = Instance.new("Part")
	p.Name = name
	p.Size = size
	p.Position = pos
	p.Color = color
	p.Material = material or Enum.Material.SmoothPlastic
	p.Anchored = true
	p.Parent = parent or MAP
	return p
end

-- ============ Lighting / Sky ============
Lighting.ClockTime = 14
Lighting.Brightness = 2
Lighting.OutdoorAmbient = Color3.fromRGB(120, 140, 170)
local atmosphere = Instance.new("Atmosphere")
atmosphere.Density = 0.35
atmosphere.Haze = 1.5
atmosphere.Parent = Lighting

-- ============ Baseplate ============
part("Baseplate", Vector3.new(140, 1, 220), Vector3.new(0, -0.5, -50), Color3.fromRGB(92, 180, 80), Enum.Material.Grass)

-- ============ Spawn ============
local spawn = Instance.new("SpawnLocation")
spawn.Name = "Spawn"
spawn.Size = Vector3.new(8, 1, 8)
spawn.Position = Vector3.new(0, 0.5, 34)
spawn.Color = Color3.fromRGB(160, 160, 160)
spawn.Material = Enum.Material.SmoothPlastic
spawn.Neutral = true
spawn.AllowTeamChangeOnTouch = false
spawn.Parent = MAP

-- Welcome sign (Billboard — hamesha player ki taraf dikhega)
local pole = part("SignPole", Vector3.new(1, 6, 1), Vector3.new(0, 3, 26), Color3.fromRGB(100, 70, 40), Enum.Material.Wood)
local signGui = Instance.new("BillboardGui")
signGui.Size = UDim2.fromOffset(260, 70)
signGui.StudsOffset = Vector3.new(0, 4, 0)
signGui.Parent = pole
local signLabel = Instance.new("TextLabel")
signLabel.Size = UDim2.fromScale(1, 1)
signLabel.BackgroundColor3 = Color3.fromRGB(30, 30, 50)
signLabel.BackgroundTransparency = 0.15
signLabel.Text = "💎 GEM RUSH 3D 💎"
signLabel.Font = Enum.Font.GothamBlack
signLabel.TextScaled = true
signLabel.TextColor3 = Color3.fromRGB(255, 215, 0)
signLabel.Parent = signGui
local signCorner = Instance.new("UICorner")
signCorner.CornerRadius = UDim.new(0, 12)
signCorner.Parent = signLabel

-- ============ Coins / Gems / Checkpoints / Lava ============
local coins = {}

local function makeCoin(pos)
	local c = Instance.new("Part")
	c.Name = "Coin"
	c.Shape = Enum.PartType.Cylinder
	c.Size = Vector3.new(0.5, 2.5, 2.5)
	c.CFrame = CFrame.new(pos) * CFrame.Angles(math.rad(90), 0, 0)
	c.Color = Color3.fromRGB(255, 200, 40)
	c.Material = Enum.Material.Neon
	c.Anchored = true
	c.CanCollide = false
	c.Parent = MAP
	CollectionService:AddTag(c, "Coin")
	table.insert(coins, { part = c, base = pos, phase = rng:NextNumber(0, math.pi * 2) })
	return c
end

local function makeGem(pos)
	local g = Instance.new("Part")
	g.Name = "Gem"
	g.Shape = Enum.PartType.Ball
	g.Size = Vector3.new(2.2, 2.2, 2.2)
	g.Position = pos
	g.Color = Color3.fromRGB(190, 90, 255)
	g.Material = Enum.Material.Neon
	g.Anchored = true
	g.CanCollide = false
	g.Parent = MAP
	CollectionService:AddTag(g, "Gem")
	return g
end

local function makeCheckpoint(pos, stage)
	local cp = part("Checkpoint" .. stage, Vector3.new(7, 0.5, 7), pos + Vector3.new(0, 0.75, 0), Color3.fromRGB(60, 220, 90), Enum.Material.Neon)
	CollectionService:AddTag(cp, "Checkpoint")
	local v = Instance.new("IntValue")
	v.Name = "Stage"
	v.Value = stage
	v.Parent = cp
	return cp
end

local function makeLava(pos, size)
	local l = part("Lava", size, pos, Color3.fromRGB(255, 60, 20), Enum.Material.Neon)
	CollectionService:AddTag(l, "KillBrick")
	return l
end

-- ============ Obby Course (30 platforms) ============
local palette = {
	Color3.fromRGB(255, 170, 60),
	Color3.fromRGB(90, 200, 255),
	Color3.fromRGB(255, 110, 180),
	Color3.fromRGB(170, 120, 255),
	Color3.fromRGB(120, 230, 140),
}

local pos = Vector3.new(0, 2, 14)
local prevPos = pos
for i = 1, 30 do
	pos += Vector3.new(rng:NextNumber(-5, 5), rng:NextNumber(1.2, 2.8), -rng:NextNumber(8, 12))
	part("Platform" .. i, Vector3.new(8, 1, 8), pos, palette[(i - 1) % #palette + 1])

	if rng:NextNumber() < 0.65 then
		makeCoin(pos + Vector3.new(0, 3, 0))
	end
	if rng:NextNumber() < 0.18 then
		makeGem(pos + Vector3.new(0, 3, 0))
	end
	if i % 6 == 0 then
		makeCheckpoint(pos, i / 6)
	end
	-- Gap ke neeche lava patch (girne par death)
	local mid = (pos + prevPos) / 2
	makeLava(Vector3.new(mid.X, 0.3, mid.Z), Vector3.new(10, 0.6, 5))
	prevPos = pos
end

-- ============ Moving Platforms (shortcut coins ke liye) ============
local moving = {}
local mp1 = part("MovingPlatform", Vector3.new(8, 1, 8), Vector3.new(-14, 12, -60), Color3.fromRGB(255, 220, 80))
table.insert(moving, { part = mp1, base = mp1.Position, range = 10, speed = 0.8 })
local mp2 = part("MovingPlatform", Vector3.new(8, 1, 8), Vector3.new(14, 16, -110), Color3.fromRGB(255, 220, 80))
table.insert(moving, { part = mp2, base = mp2.Position, range = 10, speed = 1.1 })
makeCoin(mp1.Position + Vector3.new(0, 3, 0))
makeCoin(mp2.Position + Vector3.new(0, 3, 0))

-- ============ Finish Pad ============
local finishPos = pos + Vector3.new(0, 2, -10)
part("FinishPlatform", Vector3.new(14, 1, 14), finishPos - Vector3.new(0, 1, 0), Color3.fromRGB(240, 240, 240))
local finish = part("Finish", Vector3.new(10, 1, 10), finishPos, Color3.fromRGB(255, 215, 0), Enum.Material.Neon)
CollectionService:AddTag(finish, "Finish")
local finishGui = Instance.new("BillboardGui")
finishGui.Size = UDim2.fromOffset(200, 60)
finishGui.StudsOffset = Vector3.new(0, 4, 0)
finishGui.Parent = finish
local finishLabel = Instance.new("TextLabel")
finishLabel.Size = UDim2.fromScale(1, 1)
finishLabel.BackgroundTransparency = 1
finishLabel.Text = "🏁 FINISH 🏁"
finishLabel.Font = Enum.Font.GothamBlack
finishLabel.TextScaled = true
finishLabel.TextColor3 = Color3.fromRGB(255, 215, 0)
finishLabel.Parent = finishGui

-- ============ Shop Pads (spawn ke paas) ============
local shopItems = {
	{ name = "SpeedPad", x = -10, item = "Speed", text = "⚡ Speed Coil" },
	{ name = "JumpPad", x = 0, item = "Jump", text = "🦘 Jump Coil" },
	{ name = "MagnetPad", x = 10, item = "Magnet", text = "🧲 Coin Magnet" },
}
for _, s in ipairs(shopItems) do
	local pad = part(s.name, Vector3.new(5, 0.5, 5), Vector3.new(s.x, 0.25, 22), Color3.fromRGB(80, 160, 255), Enum.Material.Neon)
	CollectionService:AddTag(pad, "ShopPad")
	local v = Instance.new("StringValue")
	v.Name = "Item"
	v.Value = s.item
	v.Parent = pad
	local bb = Instance.new("BillboardGui")
	bb.Size = UDim2.fromOffset(150, 45)
	bb.StudsOffset = Vector3.new(0, 3, 0)
	bb.Parent = pad
	local tl = Instance.new("TextLabel")
	tl.Size = UDim2.fromScale(1, 1)
	tl.BackgroundColor3 = Color3.fromRGB(30, 30, 50)
	tl.BackgroundTransparency = 0.2
	tl.Text = s.text
	tl.Font = Enum.Font.GothamBold
	tl.TextScaled = true
	tl.TextColor3 = Color3.fromRGB(255, 255, 255)
	tl.Parent = bb
	local c = Instance.new("UICorner")
	c.CornerRadius = UDim.new(0, 8)
	c.Parent = tl
end

-- ============ Trees & Clouds (decoration) ============
local function makeTree(x, z)
	part("Trunk", Vector3.new(1.5, 5, 1.5), Vector3.new(x, 2.5, z), Color3.fromRGB(120, 80, 40), Enum.Material.Wood)
	local leaves = part("Leaves", Vector3.new(6, 6, 6), Vector3.new(x, 8, z), Color3.fromRGB(50, 160, 60), Enum.Material.Grass)
	leaves.Shape = Enum.PartType.Ball
end
for _ = 1, 18 do
	local x = rng:NextNumber(-60, 60)
	local z = rng:NextNumber(-140, 40)
	if math.abs(x) > 14 then
		makeTree(x, z)
	end
end
for _ = 1, 10 do
	local cloud = part("Cloud", Vector3.new(rng:NextNumber(10, 20), 3, rng:NextNumber(8, 14)),
		Vector3.new(rng:NextNumber(-60, 60), rng:NextNumber(35, 55), rng:NextNumber(-150, 40)),
		Color3.fromRGB(255, 255, 255), Enum.Material.SmoothPlastic)
	cloud.Shape = Enum.PartType.Ball
	cloud.CanCollide = false
end

-- ============ Animation Loop (coin spin + moving platforms) ============
RunService.Heartbeat:Connect(function()
	local t = os.clock()
	for _, c in ipairs(coins) do
		if c.part.Parent then
			local bob = math.sin(t * 2 + c.phase) * 0.4
			c.part.CFrame = CFrame.new(c.base + Vector3.new(0, bob, 0))
				* CFrame.Angles(0, t * 2 + c.phase, 0)
				* CFrame.Angles(math.rad(90), 0, 0)
		end
	end
	for _, m in ipairs(moving) do
		m.part.Position = m.base + Vector3.new(math.sin(t * m.speed) * m.range, 0, 0)
	end
end)

print("✅ GemRush 3D map ready! Platforms: 30, Coins: " .. #coins)
