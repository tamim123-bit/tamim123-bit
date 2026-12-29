--[[
	GemRush 3D — Sprint + Double Jump (LocalScript)
	================================================
	StarterPlayer > StarterPlayerScripts me daalo.
	- Shift dabao = Sprint (1.5x speed)
	- Jump 2 baar = Double Jump
	- Mobile ke liye Sprint button bhi hai
]]

local Players = game:GetService("Players")
local UserInputService = game:GetService("UserInputService")
local RunService = game:GetService("RunService")

local player = Players.LocalPlayer
local humanoid = nil
local sprinting = false
local jumpsLeft = 2

player.CharacterAdded:Connect(function(char)
	humanoid = char:WaitForChild("Humanoid")
	sprinting = false
	jumpsLeft = 2
end)

local function setSprint(on)
	if not humanoid then return end
	if on and not sprinting then
		sprinting = true
		humanoid.WalkSpeed *= 1.5
	elseif not on and sprinting then
		sprinting = false
		humanoid.WalkSpeed /= 1.5
	end
end

-- Keyboard: Shift = Sprint
UserInputService.InputBegan:Connect(function(input, processed)
	if processed then return end
	if input.KeyCode == Enum.KeyCode.LeftShift then
		setSprint(true)
	end
end)
UserInputService.InputEnded:Connect(function(input)
	if input.KeyCode == Enum.KeyCode.LeftShift then
		setSprint(false)
	end
end)

-- Double Jump
UserInputService.JumpRequest:Connect(function()
	if humanoid and jumpsLeft > 0 then
		jumpsLeft -= 1
		humanoid:ChangeState(Enum.HumanoidStateType.Jumping)
	end
end)

-- Zameen par aate hi jumps reset
RunService.Heartbeat:Connect(function()
	if humanoid and humanoid.FloorMaterial ~= Enum.Material.Air then
		jumpsLeft = 2
	end
end)

-- ============ Mobile Sprint Button ============
local playerGui = player:WaitForChild("PlayerGui")
local gui = Instance.new("ScreenGui")
gui.Name = "SprintGui"
gui.ResetOnSpawn = false
gui.Parent = playerGui

local sprintBtn = Instance.new("TextButton")
sprintBtn.Size = UDim2.fromOffset(110, 50)
sprintBtn.Position = UDim2.new(1, -120, 1, -170)
sprintBtn.BackgroundColor3 = Color3.fromRGB(255, 170, 40)
sprintBtn.TextColor3 = Color3.fromRGB(255, 255, 255)
sprintBtn.Font = Enum.Font.GothamBold
sprintBtn.TextScaled = true
sprintBtn.Text = "🏃 Sprint"
sprintBtn.Parent = gui
local corner = Instance.new("UICorner")
corner.CornerRadius = UDim.new(0, 10)
corner.Parent = sprintBtn

sprintBtn.MouseButton1Click:Connect(function()
	setSprint(not sprinting)
	sprintBtn.Text = sprinting and "🏃 Sprint ON" or "🏃 Sprint"
end)

print("✅ GemRush 3D Sprint + Double Jump ready!")
