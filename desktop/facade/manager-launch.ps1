param([string]$DataRoot = [Environment]::GetFolderPath('ApplicationData'), [switch]$PrepareOnly)
$ErrorActionPreference = 'Stop'
try {
    $program = Join-Path $PSScriptRoot 'Program/ALFAGLASS Facades.exe'
    if (!(Test-Path -LiteralPath $program)) { throw 'Не найдена программа. Скопируйте всю папку комплекта.' }
    $catalogSource = Join-Path $PSScriptRoot 'Resources/catalog.json'
    $glassSource = Join-Path $PSScriptRoot 'Resources/current.json'
    $catalog = Get-Content -LiteralPath $catalogSource -Raw -Encoding UTF8 | ConvertFrom-Json
    $glass = Get-Content -LiteralPath $glassSource -Raw -Encoding UTF8 | ConvertFrom-Json
    if ($catalog.schemaVersion -ne 1 -or !$catalog.items -or !$catalog.rules -or !$glass.items) { throw 'Некорректный комплект прайсов.' }
    $pairs = @(
        @($catalogSource, (Join-Path $DataRoot 'ALFAGLASS Facades/pricing/catalog.json')),
        @($glassSource, (Join-Path $DataRoot 'ALFAGLASS Prices/price-revisions/current.json'))
    )
    foreach ($pair in $pairs) {
        $target = $pair[1]
        if (!(Test-Path -LiteralPath $target)) {
            [IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($target)) | Out-Null
            # Do not replace an existing manager's price catalogue.
            [IO.File]::Copy($pair[0], $target, $false)
        }
    }
    if (!$PrepareOnly) { Start-Process -FilePath $program -WorkingDirectory (Split-Path $program) }
} catch {
    Write-Host ('Ошибка запуска РФ: ' + $_.Exception.Message) -ForegroundColor Red
    if (!$PrepareOnly) { Read-Host 'Нажмите Enter' | Out-Null }
    exit 1
}
