param([Parameter(Mandatory=$true)][string]$Destination)
if (Get-Command py -ErrorAction SilentlyContinue) {
    & py -3 (Join-Path $PSScriptRoot 'install.py') $Destination
} else {
    & python (Join-Path $PSScriptRoot 'install.py') $Destination
}
exit $LASTEXITCODE
