$ErrorActionPreference = 'Stop'

# When the whole project is installed inside static, tosu needs a matching
# parent directory in settings. Create only that directory, never reset values.
$overlay = Join-Path $PSScriptRoot 'overlay'
$ancestor = Get-Item -LiteralPath $PSScriptRoot
while ($null -ne $ancestor -and $ancestor.Name -ne 'static') {
    $ancestor = $ancestor.Parent
}

if ($null -eq $ancestor) {
    Write-Host 'Standalone installation: no nested tosu settings to repair.'
    exit 0
}

$relative = $overlay.Substring($ancestor.FullName.Length + 1)
$settingsRoot = Join-Path $ancestor.Parent.FullName 'settings'
$valuesPath = Join-Path $settingsRoot ($relative + '.values.json')
$parentPath = Split-Path -Parent $valuesPath
New-Item -ItemType Directory -Path $parentPath -Force | Out-Null
Write-Host 'Tosu settings directory is ready. Existing values were preserved.'
