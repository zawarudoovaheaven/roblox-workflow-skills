-- Compile-check Luau files without Studio.  Usage: lune run compile_check file1.luau file2.luau
-- (Tested with lune 0.11.1 on Windows: a literal "--" argument is passed through, so it is skipped below.)
-- Syntax only: it does not know the Roblox API. Pair it with luau-lsp and a Play test.
local fs = require("@lune/fs")
local luau = require("@lune/luau")
local process = require("@lune/process")

local failed = 0
for _, path in process.args do
	if path == "--" then
		continue
	end
	local ok, err = pcall(function()
		luau.compile(fs.readFile(path))
	end)
	if ok then
		print("OK   " .. path)
	else
		failed += 1
		print("FAIL " .. path .. "\n     " .. tostring(err))
	end
end
process.exit(if failed == 0 then 0 else 1)
