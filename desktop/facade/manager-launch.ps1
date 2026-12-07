param([string]$DataRoot = [Environment]::GetFolderPath('ApplicationData'), [switch]$PrepareOnly, [switch]$SyncPrices)
$ErrorActionPreference = 'Stop'
try {
    $contentRoot = $PSScriptRoot
    $releaseFile = Join-Path $PSScriptRoot 'release.json'
    if (Test-Path -LiteralPath $releaseFile) {
        $release = Get-Content -LiteralPath $releaseFile -Raw -Encoding UTF8 | ConvertFrom-Json
        if ($release.version -notmatch '^[0-9][0-9A-Za-z._-]*$') { throw 'Некорректная версия общего комплекта.' }
        $contentRoot = Join-Path (Join-Path $PSScriptRoot 'Versions') $release.version
    }
    $program = Join-Path $contentRoot 'Program/ALFAGLASS Facades.exe'
    if (!(Test-Path -LiteralPath $program)) { throw 'Не найдена программа. Скопируйте всю папку комплекта.' }
    $catalogSource = Join-Path $contentRoot 'Resources/catalog.json'
    $glassSource = Join-Path $contentRoot 'Resources/current.json'
    $catalog = Get-Content -LiteralPath $catalogSource -Raw -Encoding UTF8 | ConvertFrom-Json
    $glass = Get-Content -LiteralPath $glassSource -Raw -Encoding UTF8 | ConvertFrom-Json
    if ($catalog.schemaVersion -ne 1 -or !$catalog.items -or !$catalog.rules -or !$glass.items) { throw 'Некорректный комплект прайсов.' }
    $pairs = @(
        @($catalogSource, (Join-Path $DataRoot 'ALFAGLASS Facades/pricing/catalog.json')),
        @($glassSource, (Join-Path $DataRoot 'ALFAGLASS Prices/price-revisions/current.json'))
    )
    foreach ($pair in $pairs) {
        $target = $pair[1]
        [IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($target)) | Out-Null
        if (!(Test-Path -LiteralPath $target)) {
            [IO.File]::Copy($pair[0], $target, $false)
        } elseif ($SyncPrices -and (Get-FileHash -LiteralPath $pair[0]).Hash -ne (Get-FileHash -LiteralPath $target).Hash) {
            # Central distribution is authoritative only with the explicit switch.
            # Replace atomically and retain one previous catalogue; never touch projects.
            $temp = $target + '.' + [Guid]::NewGuid().ToString('N') + '.tmp'
            try {
                [IO.File]::Copy($pair[0], $temp, $false)
                [IO.File]::Replace($temp, $target, ($target + '.previous'), $true)
            } finally {
                if (Test-Path -LiteralPath $temp) { [IO.File]::Delete($temp) }
            }
        }
    }
    if (!$PrepareOnly) {
        if ($release) {
            # Electron GPU subprocesses cannot reliably start from SMB paths.
            # The shared launcher remains the entry point; cache each immutable release once.
            $cacheBase = Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'RF AGM Shared/Versions'
            $cache = Join-Path $cacheBase $release.version
            if (!(Test-Path -LiteralPath (Join-Path $cache 'ready.txt'))) {
                [IO.Directory]::CreateDirectory($cacheBase) | Out-Null
                if (Test-Path -LiteralPath $cache) { throw 'Неполный локальный кэш версии. Обратитесь к ответственному за обновления.' }
                $stage = $cache + '.' + [Guid]::NewGuid().ToString('N') + '.tmp'
                [IO.Directory]::CreateDirectory($stage) | Out-Null
                Write-Host 'Первый запуск версии: копирование программы с сервера...'
                Copy-Item -LiteralPath (Join-Path $contentRoot 'Program') -Destination (Join-Path $stage 'Program') -Recurse
                [IO.File]::WriteAllText((Join-Path $stage 'ready.txt'), $release.version)
                [IO.Directory]::Move($stage, $cache)
            }
            $program = Join-Path $cache 'Program/ALFAGLASS Facades.exe'
        }
        Start-Process -FilePath $program -WorkingDirectory (Split-Path $program)
    }
} catch {
    Write-Host ('Ошибка запуска РФ: ' + $_.Exception.Message) -ForegroundColor Red
    if (!$PrepareOnly) { Read-Host 'Нажмите Enter' | Out-Null }
    exit 1
}
