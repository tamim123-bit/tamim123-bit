--[[
	GemRush 3D — HUD + Shop UI (LocalScript)
	================================================
	StarterPlayer > StarterPlayerScripts me daalo.
	Coins/Gems/Stage display, Shop UI, toast messages — sab code se banta hai.
]]

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local player = Players.LocalPlayer
local playerGui = player:WaitForChild("PlayerGui")

local buyEvent = ReplicatedStorage:WaitForChild("BuyItem")
local openShopEvent = ReplicatedStorage:WaitForChild("OpenShop")

local gui = Instance.new("ScreenGui")
gui.Name = "GemRushHUD"
gui.ResetOnSpawn = false
gui.Parent = playerGui

-- ============ Top Stats Bar ============
local top = Instance.new("Frame")
top.Size = UDim2.fromOffset(340, 44)
top.Position = UDim2.fromOffset(10, 10)
top.BackgroundColor3 = Color3.fromRGB(20, 20, 30)
top.BackgroundTransparency = 0.25
top.BorderSizePixel = 0
top.Parent = gui
local topCorner = Instance.new("UICorner")
topCorner.CornerRadius = UDim.new(0, 10)
topCorner.Parent = top

local stats = Instance.new("TextLabel")
stats.Size = UDim2.fromScale(1, 1)
stats.BackgroundTransparency = 1
stats.TextColor3 = Color3.fromRGB(255, 255, 255)
stats.Font = Enum.Font.GothamBold
stats.TextScaled = true
stats.Parent = top

local function refresh()
	local ls = player:FindFirstChild("leaderstats")
	if ls then
		stats.Text = string.format("🪙 %d    💎 %d    🚩 Stage %d", ls.Coins.Value, ls.Gems.Value, ls.Stage.Value)
	end
end

local ls = player:WaitForChild("leaderstats")
for _, v in ipairs(ls:GetChildren()) do
	v.Changed:Connect(refresh)
end
ls.ChildAdded:Connect(function(v)
	v.Changed:Connect(refresh)
end)
refresh()

-- ============ Toast Message ============
local toast = Instance.new("TextLabel")
toast.Size = UDim2.fromOffset(320, 42)
toast.Position = UDim2.new(0.5, -160, 0, 70)
toast.BackgroundColor3 = Color3.fromRGB(20, 20, 30)
toast.BackgroundTransparency = 0.2
toast.TextColor3 = Color3.fromRGB(255, 215, 0)
toast.Font = Enum.Font.GothamBold
toast.TextScaled = true
toast.Visible = false
toast.Parent = gui
local toastCorner = Instance.new("UICorner")
toastCorner.CornerRadius = UDim.new(0, 10)
toastCorner.Parent = toast

local function showToast(msg)
	toast.Text = msg
	toast.Visible = true
	task.delay(2, function()
		toast.Visible = false
	end)
end

-- ============ Shop Frame ============
local shop = Instance.new("Frame")
shop.Size = UDim2.fromOffset(320, 300)
shop.Position = UDim2.new(0.5, -160, 0.5, -150)
shop.BackgroundColor3 = Color3.fromRGB(25, 25, 40)
shop.BorderSizePixel = 0
shop.Visible = false
shop.Parent = gui
local shopCorner = Instance.new("UICorner")
shopCorner.CornerRadius = UDim.new(0, 12)
shopCorner.Parent = shop

local title = Instance.new("TextLabel")
title.Size = UDim2.new(1, 0, 0, 50)
title.BackgroundTransparency = 1
title.Text = "🛒 SHOP"
title.Font = Enum.Font.GothamBlack
title.TextScaled = true
title.TextColor3 = Color3.fromRGB(255, 215, 0)
title.Parent = shop

local items = {
	{ id = "Speed", text = "⚡ Speed Coil — 100 / 250 / 500" },
	{ id = "Jump", text = "🦘 Jump Coil — 100 / 250 / 500" },
	{ id = "Magnet", text = "🧲 Coin Magnet — 750" },
}
for i, it in ipairs(items) do
	local b = Instance.new("TextButton")
	b.Size = UDim2.new(1, -20, 0, 55)
	b.Position = UDim2.new(0, 10, 0, 60 + (i - 1) * 65)
	b.BackgroundColor3 = Color3.fromRGB(60, 140, 255)
	b.TextColor3 = Color3.fromRGB(255, 255, 255)
	b.Font = Enum.Font.GothamBold
	b.TextScaled = true
	b.Text = it.text
	b.Parent = shop
	local bc = Instance.new("UICorner")
	bc.CornerRadius = UDim.new(0, 8)
	bc.Parent = b
	b.MouseButton1Click:Connect(function()
		buyEvent:FireServer(it.id)
		showToast("✅ " .. it.text)
	end)
end

local close = Instance.new("TextButton")
close.Size = UDim2.new(1, -20, 0, 45)
close.Position = UDim2.new(0, 10, 1, -55)
close.BackgroundColor3 = Color3.fromRGB(220, 70, 70)
close.TextColor3 = Color3.fromRGB(255, 255, 255)
close.Font = Enum.Font.GothamBold
close.TextScaled = true
close.Text = "Close"
close.Parent = shop
local closeCorner = Instance.new("UICorner")
closeCorner.CornerRadius = UDim.new(0, 8)
closeCorner.Parent = close
close.MouseButton1Click:Connect(function()
	shop.Visible = false
end)

-- ============ Shop Button (bottom-right) ============
local shopBtn = Instance.new("TextButton")
shopBtn.Size = UDim2.fromOffset(110, 50)
shopBtn.Position = UDim2.new(1, -120, 1, -110)
shopBtn.BackgroundColor3 = Color3.fromRGB(60, 140, 255)
shopBtn.TextColor3 = Color3.fromRGB(255, 255, 255)
shopBtn.Font = Enum.Font.GothamBold
shopBtn.TextScaled = true
shopBtn.Text = "🛒 Shop"
shopBtn.Parent = gui
local shopBtnCorner = Instance.new("UICorner")
shopBtnCorner.CornerRadius = UDim.new(0, 10)
shopBtnCorner.Parent = shopBtn
shopBtn.MouseButton1Click:Connect(function()
	shop.Visible = not shop.Visible
end)

-- Shop pad par khade hone se shop khulega
openShopEvent.OnClientEvent:Connect(function()
	shop.Visible = true
	showToast("🛒 Shop khul gaya!")
end)

print("✅ GemRush 3D HUD ready!")
