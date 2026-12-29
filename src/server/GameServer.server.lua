--[[
	GemRush 3D — Game Server (Server Script)
	================================================
	ServerScriptService me daalo.
	Leaderstats, DataStore save/load, coin/gem collect, checkpoints,
	lava death, finish rewards, shop purchases, coin magnet — sab yahi hai.
]]

local Players = game:GetService("Players")
local DataStoreService = game:GetService("DataStoreService")
local CollectionService = game:GetService("CollectionService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Workspace = game:GetService("Workspace")

local store = DataStoreService:GetDataStore("GemRush3D_v1")

-- ============ Remotes ============
local function getRemote(name)
	local r = ReplicatedStorage:FindFirstChild(name)
	if not r then
		r = Instance.new("RemoteEvent")
		r.Name = name
		r.Parent = ReplicatedStorage
	end
	return r
end
local buyEvent = getRemote("BuyItem")
local openShopEvent = getRemote("OpenShop")

-- ============ Shop Prices ============
local SHOP = {
	Speed = { Prices = { 100, 250, 500 } }, -- 3 levels
	Jump = { Prices = { 100, 250, 500 } }, -- 3 levels
	Magnet = { Price = 750 }, -- one-time
}

local data = {} -- [player] = {Coins, Gems, Stage, Speed, Jump, Magnet}
local checkpoints = {} -- [stageNumber] = part
local spawnPart = nil

-- Map ka wait karo, phir checkpoints/spawn dhoondo
local map = Workspace:WaitForChild("GemRushMap", 10)
if map then
	spawnPart = map:WaitForChild("Spawn", 5)
	for _, cp in ipairs(CollectionService:GetTagged("Checkpoint")) do
		local sv = cp:FindFirstChild("Stage")
		if sv then
			checkpoints[sv.Value] = cp
		end
	end
end

-- ============ Helpers ============
local function syncStats(player)
	local d = data[player]
	if not d then return end
	local ls = player:FindFirstChild("leaderstats")
	if ls then
		ls.Coins.Value = d.Coins
		ls.Gems.Value = d.Gems
		ls.Stage.Value = d.Stage
	end
end

local function applyUpgrades(player)
	local d = data[player]
	local char = player.Character
	local hum = char and char:FindFirstChildOfClass("Humanoid")
	if not (d and hum) then return end
	hum.WalkSpeed = 16 + d.Speed * 4 -- har level +4 speed
	hum.UseJumpPower = true
	hum.JumpPower = 50 + d.Jump * 15 -- har level +15 jump
end

local function save(player)
	local d = data[player]
	if not d then return end
	pcall(function()
		store:SetAsync("player_" .. player.UserId, d)
	end)
end

local function load(player)
	local ok, saved = pcall(function()
		return store:GetAsync("player_" .. player.UserId)
	end)
	if ok and type(saved) == "table" then
		return {
			Coins = saved.Coins or 0,
			Gems = saved.Gems or 0,
			Stage = saved.Stage or 1,
			Speed = saved.Speed or 0,
			Jump = saved.Jump or 0,
			Magnet = saved.Magnet or false,
		}
	end
	return { Coins = 0, Gems = 0, Stage = 1, Speed = 0, Jump = 0, Magnet = false }
end

-- ============ Player Join / Leave ============
Players.PlayerAdded:Connect(function(player)
	local ls = Instance.new("Folder")
	ls.Name = "leaderstats"
	ls.Parent = player
	local coins = Instance.new("IntValue")
	coins.Name = "Coins"
	coins.Parent = ls
	local gems = Instance.new("IntValue")
	gems.Name = "Gems"
	gems.Parent = ls
	local stage = Instance.new("IntValue")
	stage.Name = "Stage"
	stage.Value = 1
	stage.Parent = ls

	data[player] = load(player)
	syncStats(player)

	player.CharacterAdded:Connect(function(char)
		char:WaitForChild("HumanoidRootPart")
		applyUpgrades(player)
		-- Saved stage ke checkpoint par spawn karo
		local d = data[player]
		local cp = d and checkpoints[d.Stage]
		if cp then
			char:PivotTo(cp.CFrame + Vector3.new(0, 4, 0))
		end
	end)
end)

Players.PlayerRemoving:Connect(function(player)
	save(player)
	data[player] = nil
end)

game:BindToClose(function()
	for _, p in ipairs(Players:GetPlayers()) do
		save(p)
	end
end)

-- ============ Collect Logic ============
local function collectCoin(player, coin)
	if coin:GetAttribute("Collected") then return end
	coin:SetAttribute("Collected", true)
	coin.Transparency = 1
	coin.CanTouch = false
	local d = data[player]
	if d then
		d.Coins += 10
		syncStats(player)
	end
	task.delay(5, function() -- 5 sec me wapas aa jayega
		if coin.Parent then
			coin.Transparency = 0
			coin.CanTouch = true
			coin:SetAttribute("Collected", false)
		end
	end)
end

local function collectGem(player, gem)
	if gem:GetAttribute("Collected") then return end
	gem:SetAttribute("Collected", true)
	gem.Transparency = 1
	gem.CanTouch = false
	local d = data[player]
	if d then
		d.Coins += 50
		d.Gems += 1
		syncStats(player)
	end
	task.delay(10, function() -- 10 sec me wapas
		if gem.Parent then
			gem.Transparency = 0
			gem.CanTouch = true
			gem:SetAttribute("Collected", false)
		end
	end)
end

-- ============ Touch Handlers ============
local function hookCoin(coin)
	coin.Touched:Connect(function(hit)
		local player = Players:GetPlayerFromCharacter(hit.Parent)
		if player then
			collectCoin(player, coin)
		end
	end)
end

local function hookGem(gem)
	gem.Touched:Connect(function(hit)
		local player = Players:GetPlayerFromCharacter(hit.Parent)
		if player then
			collectGem(player, gem)
		end
	end)
end

local function hookKill(part)
	part.Touched:Connect(function(hit)
		local hum = hit.Parent and hit.Parent:FindFirstChildOfClass("Humanoid")
		if hum then
			hum.Health = 0
		end
	end)
end

local function hookCheckpoint(cp)
	cp.Touched:Connect(function(hit)
		local player = Players:GetPlayerFromCharacter(hit.Parent)
		local d = player and data[player]
		local sv = cp:FindFirstChild("Stage")
		if d and sv and sv.Value > d.Stage then
			d.Stage = sv.Value
			syncStats(player)
			save(player)
		end
	end)
end

local function hookFinish(f)
	local busy = false
	f.Touched:Connect(function(hit)
		local player = Players:GetPlayerFromCharacter(hit.Parent)
		local d = player and data[player]
		if not d or busy then return end
		busy = true
		d.Coins += 100
		d.Gems += 5
		d.Stage = 1
		syncStats(player)
		save(player)
		local char = player.Character
		if char and spawnPart then
			char:PivotTo(spawnPart.CFrame + Vector3.new(0, 4, 0))
		end
		task.delay(2, function()
			busy = false
		end)
	end)
end

local function hookShopPad(pad)
	pad.Touched:Connect(function(hit)
		local player = Players:GetPlayerFromCharacter(hit.Parent)
		if player then
			openShopEvent:FireClient(player)
		end
	end)
end

-- Pehle se bane hue instances + baad me banne wale — dono hook karo
for _, c in ipairs(CollectionService:GetTagged("Coin")) do hookCoin(c) end
CollectionService:GetInstanceAddedSignal("Coin"):Connect(hookCoin)
for _, g in ipairs(CollectionService:GetTagged("Gem")) do hookGem(g) end
CollectionService:GetInstanceAddedSignal("Gem"):Connect(hookGem)
for _, k in ipairs(CollectionService:GetTagged("KillBrick")) do hookKill(k) end
CollectionService:GetInstanceAddedSignal("KillBrick"):Connect(hookKill)
for _, cp in ipairs(CollectionService:GetTagged("Checkpoint")) do hookCheckpoint(cp) end
CollectionService:GetInstanceAddedSignal("Checkpoint"):Connect(hookCheckpoint)
for _, f in ipairs(CollectionService:GetTagged("Finish")) do hookFinish(f) end
CollectionService:GetInstanceAddedSignal("Finish"):Connect(hookFinish)
for _, p in ipairs(CollectionService:GetTagged("ShopPad")) do hookShopPad(p) end
CollectionService:GetInstanceAddedSignal("ShopPad"):Connect(hookShopPad)

-- ============ Shop Purchases ============
buyEvent.OnServerEvent:Connect(function(player, item)
	local d = data[player]
	if not d then return end

	if item == "Speed" then
		if d.Speed >= 3 then return end
		local price = SHOP.Speed.Prices[d.Speed + 1]
		if d.Coins < price then return end
		d.Coins -= price
		d.Speed += 1
	elseif item == "Jump" then
		if d.Jump >= 3 then return end
		local price = SHOP.Jump.Prices[d.Jump + 1]
		if d.Coins < price then return end
		d.Coins -= price
		d.Jump += 1
	elseif item == "Magnet" then
		if d.Magnet then return end
		if d.Coins < SHOP.Magnet.Price then return end
		d.Coins -= SHOP.Magnet.Price
		d.Magnet = true
	else
		return
	end

	syncStats(player)
	applyUpgrades(player)
	save(player)
end)

-- ============ Coin Magnet (auto-collect paas ke coins) ============
task.spawn(function()
	while true do
		task.wait(0.2)
		for _, player in ipairs(Players:GetPlayers()) do
			local d = data[player]
			local char = player.Character
			local hrp = char and char:FindFirstChild("HumanoidRootPart")
			if d and d.Magnet and hrp then
				for _, coin in ipairs(CollectionService:GetTagged("Coin")) do
					if not coin:GetAttribute("Collected") and (coin.Position - hrp.Position).Magnitude < 14 then
						collectCoin(player, coin)
					end
				end
			end
		end
	end
end)

print("✅ GemRush 3D game server ready!")
