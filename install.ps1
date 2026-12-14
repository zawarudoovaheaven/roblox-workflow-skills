# Installs the skills in this bundle into your Claude Code skills folder.
# Usage (from the unzipped repo folder):  powershell -ExecutionPolicy Bypass -File .\install.ps1
#         add -Project to install into .\.claude\skills of the current folder instead of your user folder.
param([switch]$Project)

$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$target = if ($Project) { Join-Path (Get-Location) '.claude\skills' } else { Join-Path $HOME '.claude\skills' }
New-Item -ItemType Directory -Force -Path $target | Out-Null

$sources = @(Get-ChildItem (Join-Path $here 'skills') -Directory)
if (Test-Path (Join-Path $here 'vendor')) { $sources += Get-ChildItem (Join-Path $here 'vendor') -Directory }

foreach ($s in $sources) {
    $dest = Join-Path $target $s.Name
    if (Test-Path $dest) {
        $bdir = Join-Path (Split-Path -Parent $target) "skills-backup"; New-Item -ItemType Directory -Force -Path $bdir | Out-Null; $backup = Join-Path $bdir "$($s.Name)_$(Get-Date -Format yyyyMMdd-HHmmss)"
        Move-Item $dest $backup
        Write-Host "Existing $($s.Name) moved to $backup"
    }
    Copy-Item $s.FullName $dest -Recurse
    Write-Host "Installed $($s.Name) -> $dest"
}
# Agents (builder / reviewer / verifier) and the /master command
$root = Split-Path -Parent $target
foreach ($pair in @(@('examples\orchestration\agents','agents'), @('commands','commands'))) {
    $src = Join-Path $here $pair[0]; $dst = Join-Path $root $pair[1]
    if (Test-Path $src) {
        New-Item -ItemType Directory -Force -Path $dst | Out-Null
        Get-ChildItem $src -Filter *.md | ForEach-Object {
            $d = Join-Path $dst $_.Name
            if (Test-Path $d) { Write-Host "Skipped $($_.Name): already exists in $dst" } else { Copy-Item $_.FullName $d; Write-Host "Installed $($_.Name) -> $dst" }
        }
    }
}
Write-Host "`nDone. Restart Claude Code, then ask: 'use the roblox-claude-workflow skill'."
