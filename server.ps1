param(
  [int]$Port = 8765,
  [switch]$OpenBrowser,
  [switch]$OpenAppWindow,
  [switch]$GenerateFallback
)

$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$PublicDir = Join-Path $RootDir 'public'
$CacheDir = Join-Path $RootDir 'cache'
$FallbackFile = Join-Path $PublicDir 'data\fallback-bundle.json'
$ImportedFile = Join-Path $CacheDir 'imported_bundle.json'

if (-not (Test-Path $CacheDir)) { New-Item -ItemType Directory -Force -Path $CacheDir | Out-Null }
if (-not (Test-Path (Split-Path -Parent $FallbackFile))) { New-Item -ItemType Directory -Force -Path (Split-Path -Parent $FallbackFile) | Out-Null }

$Utf8NoBom = New-Object System.Text.UTF8Encoding($false)

function Read-Utf8File([string]$Path) {
  return [System.IO.File]::ReadAllText($Path, $Utf8NoBom)
}

function Write-Utf8File([string]$Path, [string]$Text) {
  $dir = Split-Path -Parent $Path
  if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
  [System.IO.File]::WriteAllText($Path, $Text, $Utf8NoBom)
}

function Fetch-JsonUrl([string]$Url, [int]$TimeoutMs = 15000) {
  $req = [System.Net.HttpWebRequest]::Create($Url)
  $req.Method = 'GET'
  $req.Timeout = $TimeoutMs
  $req.ReadWriteTimeout = $TimeoutMs
  $req.AutomaticDecompression = [System.Net.DecompressionMethods]::GZip -bor [System.Net.DecompressionMethods]::Deflate
  $req.UserAgent = 'TFTQuickComps/1.0 (+local-personal-viewer)'
  $req.Accept = 'application/json'
  $resp = $null
  try {
    $resp = $req.GetResponse()
    $stream = $resp.GetResponseStream()
    $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::UTF8)
    $text = $reader.ReadToEnd()
    $reader.Close()
    $stream.Close()
    return $text
  } finally {
    if ($resp -ne $null) { $resp.Close() }
  }
}

function Get-CompactLookup([string]$TftSet, [bool]$ForceRefresh = $false) {
  $safeSet = ($TftSet -replace '[^A-Za-z0-9_]', '')
  if (-not $safeSet) { $safeSet = 'TFTSet19' }
  $cachePath = Join-Path $CacheDir "lookup_${safeSet}_zh_tw_v2.json"
  $ttlMinutes = 360

  if (-not $ForceRefresh -and (Test-Path $cachePath)) {
    $age = (Get-Date) - (Get-Item $cachePath).LastWriteTime
    if ($age.TotalMinutes -lt $ttlMinutes) {
      return (Read-Utf8File $cachePath | ConvertFrom-Json)
    }
  }

  $url = "https://data.metatft.com/lookups/${safeSet}_latest_zh_tw.json"
  try {
    $rawText = Fetch-JsonUrl -Url $url -TimeoutMs 25000
    $raw = $rawText | ConvertFrom-Json

    $unitsMap = @{}
    foreach ($u in $raw.units) {
      if (-not $u.apiName) { continue }
      $unitsMap[$u.apiName] = [ordered]@{
        apiName = $u.apiName
        name = if ($u.name) { $u.name } else { $u.apiName }
        en_name = if ($u.en_name) { $u.en_name } else { $u.name }
        cost = if ($null -ne $u.cost) { [int]$u.cost } else { 1 }
        traits = @($u.traitApiNames)
        traitNames = @($u.traits)
        role = $u.role
      }
    }

    $itemsMap = @{}
    $componentsList = @()
    foreach ($it in $raw.items) {
      if (-not $it.apiName) { continue }
      $compArr = @()
      if ($it.composition) { $compArr = @($it.composition) }
      $isComp = ($it.apiName -like '*Component_*') -or ($it.isComponent -eq $true)
      $cleanDesc = ''
      if ($it.desc) {
        $cleanDesc = ($it.desc -replace '<[^>]+>', '' -replace '\{[^}]+\}', '' -replace '\r\n', "`n").Trim()
      }
      $itemsMap[$it.apiName] = [ordered]@{
        apiName = $it.apiName
        name = if ($it.name) { $it.name } else { $it.apiName }
        en_name = if ($it.en_name) { $it.en_name } else { $it.name }
        composition = $compArr
        desc = $cleanDesc
        isComponent = $isComp
        unique = [bool]$it.unique
      }
      if ($isComp) {
        $componentsList += $it.apiName
      }
    }

    $traitsMap = @{}
    foreach ($tr in $raw.traits) {
      if (-not $tr.apiName) { continue }
      $effList = @()
      if ($tr.effects) {
        foreach ($ef in $tr.effects) {
          $effList += [ordered]@{
            minUnits = if ($null -ne $ef.minUnits) { [int]$ef.minUnits } else { 1 }
            style = if ($null -ne $ef.style) { [int]$ef.style } else { 1 }
          }
        }
      }
      $traitsMap[$tr.apiName] = [ordered]@{
        apiName = $tr.apiName
        name = if ($tr.name) { $tr.name } else { $tr.apiName }
        en_name = if ($tr.en_name) { $tr.en_name } else { $tr.name }
        effects = $effList
      }
    }

    $augmentsMap = @{}
    if ($raw.augments) {
      foreach ($ag in $raw.augments) {
        if (-not $ag.apiName) { continue }
        $cleanDesc = ''
        if ($ag.desc) {
          $cleanDesc = ($ag.desc -replace '<[^>]+>', '' -replace '\{[^}]+\}', '' -replace '\r\n', "`n").Trim()
        }
        $mTags = @()
        if ($ag.manual_tags) { $mTags = @($ag.manual_tags) }
        $roundsArr = @()
        if ($ag.rounds) { $roundsArr = @($ag.rounds) }
        $assocArr = @()
        if ($ag.associatedTraits) { $assocArr = @($ag.associatedTraits) }
        $augmentsMap[$ag.apiName] = [ordered]@{
          apiName = $ag.apiName
          name = if ($ag.name) { $ag.name } else { $ag.apiName }
          en_name = if ($ag.en_name) { $ag.en_name } else { $ag.name }
          desc = $cleanDesc
          rarity = if ($ag.rarity) { $ag.rarity } else { 'Gold' }
          rounds = $roundsArr
          tags = $mTags
          associatedTraits = $assocArr
        }
      }
    }

    $compact = [ordered]@{
      set = $safeSet
      patch = if ($raw._metadata -and $raw._metadata.patch) { $raw._metadata.patch } else { 'current' }
      generated = (Get-Date).ToString('o')
      units = $unitsMap
      items = $itemsMap
      traits = $traitsMap
      augments = $augmentsMap
      components = $componentsList
    }
    Write-Utf8File -Path $cachePath -Text ($compact | ConvertTo-Json -Depth 10 -Compress)
    return $compact
  } catch {
    if (Test-Path $cachePath) {
      return (Read-Utf8File $cachePath | ConvertFrom-Json)
    }
    throw
  }
}

function Normalize-CompsPayload($CompsDataObj, $StatsObj, $UnitItemsObj, $AugmentTiersObj, $LookupObj, [string]$Source, [string]$RankLabel, [int]$Days, [string]$Warning = '') {
  $dataNode = $CompsDataObj.results.data
  $tftSet = if ($dataNode.tft_set) { $dataNode.tft_set } elseif ($CompsDataObj.tft_set) { $CompsDataObj.tft_set } else { 'TFTSet19' }

  # Build stats map keyed by cluster string
  $statsMap = @{}
  $totalGames = 0
  if ($StatsObj -and $StatsObj.results) {
    foreach ($row in $StatsObj.results) {
      if ([string]::IsNullOrEmpty($row.cluster)) {
        if ($row.places -and $row.places.Count -gt 0) {
          $totalGames = [int]$row.places[0]
        }
        continue
      }
      $statsMap[[string]$row.cluster] = $row
    }
  }
  if ($totalGames -le 0 -and $CompsDataObj.results.games) {
    $totalGames = [int]$CompsDataObj.results.games
  }
  if ($totalGames -le 0) { $totalGames = 100000 }

  $compsList = @()
  $clusterProps = $dataNode.cluster_details.PSObject.Properties
  foreach ($prop in $clusterProps) {
    $c = $prop.Value
    $cid = [string]$c.Cluster

    # Parse units
    $units = @()
    if ($c.units_string) {
      $units = @($c.units_string.Split(',') | ForEach-Object { $_.Trim() } | Where-Object { $_ -ne '' })
    }

    # Parse traits
    $traits = @()
    if ($c.traits_string) {
      foreach ($rawT in ($c.traits_string.Split(',') | ForEach-Object { $_.Trim() } | Where-Object { $_ -ne '' })) {
        $idx = $rawT.LastIndexOf('_')
        if ($idx -gt 0) {
          $tApi = $rawT.Substring(0, $idx)
          $tTier = 1
          [void][int]::TryParse($rawT.Substring($idx + 1), [ref]$tTier)
          $traits += [ordered]@{ apiName = $tApi; tier = $tTier }
        } else {
          $traits += [ordered]@{ apiName = $rawT; tier = 1 }
        }
      }
    }

    # Stars (only units actually in the comp)
    $starUnits = @()
    if ($c.stars) {
      foreach ($s in $c.stars) {
        if ($units -contains $s) { $starUnits += $s }
      }
    }

    # Stats calculation from live comps_stats (preferred) or overall fallback
    $count = 0
    $avg = 4.5
    $top4 = 0.5
    $win = 0.125
    $pick = 0.01

    if ($statsMap.ContainsKey($cid)) {
      $st = $statsMap[$cid]
      $pl = @($st.places)
      if ($pl.Count -ge 8) {
        $sumCount = 0
        $weighted = 0
        for ($i = 0; $i -lt 8; $i++) {
          $v = [int]$pl[$i]
          $sumCount += $v
          $weighted += $v * ($i + 1)
        }
        if ($sumCount -gt 0) {
          $count = $sumCount
          $avg = [Math]::Round($weighted / $sumCount, 2)
          $top4 = [Math]::Round(([int]$pl[0] + [int]$pl[1] + [int]$pl[2] + [int]$pl[3]) / $sumCount, 4)
          $win = [Math]::Round([int]$pl[0] / $sumCount, 4)
          $pick = [Math]::Round(($sumCount / $totalGames) * 8, 4)
        }
      }
    } elseif ($c.overall) {
      $count = [int]$c.overall.count
      $avg = [Math]::Round([double]$c.overall.avg, 2)
      $pick = if ($totalGames -gt 0) { [Math]::Round(($count / $totalGames) * 8, 4) } else { 0.05 }
      # Approximate top4/win if only overall avg is present
      $top4 = [Math]::Round([Math]::Max(0.15, [Math]::Min(0.85, 0.5 + (4.5 - $avg) * 0.22)), 4)
      $win = [Math]::Round([Math]::Max(0.02, [Math]::Min(0.45, 0.125 + (4.5 - $avg) * 0.09)), 4)
    }

    # Compact builds
    $builds = @()
    if ($c.builds) {
      foreach ($b in $c.builds) {
        $builds += [ordered]@{
          unit = $b.unit
          items = @($b.buildName)
          avg = if ($null -ne $b.avg) { [Math]::Round([double]$b.avg, 2) } else { $avg }
          count = if ($null -ne $b.count) { [int]$b.count } else { 0 }
          placeChange = if ($null -ne $b.place_change) { [Math]::Round([double]$b.place_change, 2) } else { 0 }
        }
      }
    }

    # Top items
    $topItems = @()
    if ($c.top_itemNames) {
      foreach ($ti in $c.top_itemNames) {
        $topItems += [ordered]@{
          itemName = $ti.itemNames
          avg = if ($null -ne $ti.avg) { [Math]::Round([double]$ti.avg, 2) } else { $avg }
          pcnt = if ($null -ne $ti.pcnt) { [Math]::Round([double]$ti.pcnt, 3) } else { 0 }
          count = if ($null -ne $ti.count) { [int]$ti.count } else { 0 }
        }
      }
    }

    # Comp name parts
    $nameParts = @()
    if ($c.name) {
      foreach ($np in $c.name) {
        $nameParts += [ordered]@{
          name = $np.name
          type = $np.type
        }
      }
    }

    # Tier heuristic aligned with MetaTFT (S<=4.24, A<=4.44, B<=4.66)
    $isCond = ($c.name_string -match 'HeroAugment') -or ($pick -lt 0.06)
    $score = (4.5 - $avg) + ([Math]::Min($pick, 1.2) * 0.18)
    $tier = 'C'
    if ($avg -le 4.24 -and $pick -ge 0.10) { $tier = 'S' }
    elseif ($avg -le 4.44 -and $pick -ge 0.05) { $tier = 'A' }
    elseif ($avg -le 4.66) { $tier = 'B' }
    else { $tier = 'C' }

    $compsList += [ordered]@{
      id = $cid
      nameParts = $nameParts
      nameString = $c.name_string
      isConditional = $isCond
      units = $units
      stars = $starUnits
      traits = $traits
      builds = $builds
      topItems = $topItems
      levelling = if ($c.levelling) { $c.levelling } else { 'Standard' }
      difficulty = if ($null -ne $c.difficulty) { [Math]::Round([double]$c.difficulty, 3) } else { 0 }
      stats = [ordered]@{
        avg = $avg
        top4 = $top4
        win = $win
        pick = $pick
        count = $count
        score = [Math]::Round($score, 3)
        tier = $tier
      }
    }
  }

  # Sort by tier score descending (better avg + healthy pick)
  $tierOrder = @{ 'S' = 0; 'A' = 1; 'B' = 2; 'C' = 3 }
  $compsList = @($compsList | Sort-Object { $tierOrder[$_.stats.tier] }, { $_.stats.avg })

  # Compact unitItems map
  $unitItemsMap = @{}
  if ($UnitItemsObj -and $UnitItemsObj.units) {
    foreach ($up in $UnitItemsObj.units.PSObject.Properties) {
      $uVal = $up.Value
      $itNames = @()
      if ($uVal.items) {
        $itNames = @($uVal.items | Select-Object -First 10 | ForEach-Object { $_.itemName })
      }
      $unitItemsMap[$up.Name] = [ordered]@{
        unit = $up.Name
        avg = if ($null -ne $uVal.avg) { [Math]::Round([double]$uVal.avg, 2) } else { 4.5 }
        pick = if ($null -ne $uVal.pick) { [Math]::Round([double]$uVal.pick, 4) } else { 0 }
        count = if ($null -ne $uVal.count) { [int]$uVal.count } else { 0 }
        items = $itNames
      }
    }
  }

  # Compact augmentTiers structure
  $augTiersOut = [ordered]@{
    updated = $null
    author = 'MetaTFT'
    tiers = [ordered]@{ S = @(); A = @(); B = @(); C = @(); D = @() }
  }
  if ($AugmentTiersObj -and $AugmentTiersObj.content -and $AugmentTiersObj.content.content -and $AugmentTiersObj.content.content.tierList) {
    $augTiersOut.updated = $AugmentTiersObj.updated
    if ($AugmentTiersObj.content.author -and $AugmentTiersObj.content.author.gameName) {
      $augTiersOut.author = $AugmentTiersObj.content.author.gameName
    }
    foreach ($row in $AugmentTiersObj.content.content.tierList) {
      $lbl = [string]$row.label
      if (-not $lbl) { continue }
      $ids = @()
      if ($row.content) {
        $ids = @($row.content | Where-Object { $_.id } | ForEach-Object { $_.id })
      }
      $augTiersOut.tiers[$lbl] = $ids
    }
  }

  return [ordered]@{
    meta = [ordered]@{
      source = $Source
      warning = $Warning
      tftSet = $tftSet
      rank = $RankLabel
      days = $Days
      totalGames = $totalGames
      compCount = $compsList.Count
      fetchedAt = (Get-Date).ToString('o')
      metatftUpdated = $CompsDataObj.updated
    }
    comps = $compsList
    unitItems = $unitItemsMap
    augmentTiers = $augTiersOut
    lookup = $LookupObj
  }
}

function Get-SafeRankParam([string]$RankKey) {
  switch ($RankKey) {
    'platinum'      { return @{ key = 'platinum';      query = 'CHALLENGER,DIAMOND,EMERALD,GRANDMASTER,MASTER,PLATINUM'; label = '白金+ (Plat+)' } }
    'emerald'       { return @{ key = 'emerald';       query = 'CHALLENGER,DIAMOND,EMERALD,GRANDMASTER,MASTER'; label = '翡翠+ (Emerald+)' } }
    'diamond'       { return @{ key = 'diamond';       query = 'CHALLENGER,DIAMOND,GRANDMASTER,MASTER'; label = '鑽石+ (Dia+)' } }
    'master'        { return @{ key = 'master';        query = 'CHALLENGER,GRANDMASTER,MASTER'; label = '大師+ (Master+)' } }
    'grandmaster'   { return @{ key = 'grandmaster';   query = 'CHALLENGER,GRANDMASTER'; label = '宗師+ (GM+)' } }
    'challenger'    { return @{ key = 'challenger';    query = 'CHALLENGER'; label = '菁英 (Challenger)' } }
    'all'           { return @{ key = 'all';           query = 'BRONZE,CHALLENGER,DIAMOND,EMERALD,GOLD,GRANDMASTER,IRON,MASTER,PLATINUM,SILVER'; label = '全段位 (All)' } }
    'gold_only'     { return @{ key = 'gold_only';     query = 'GOLD'; label = '僅金牌 (Gold)' } }
    'platinum_only' { return @{ key = 'platinum_only'; query = 'PLATINUM'; label = '僅白金 (Plat)' } }
    'emerald_only'  { return @{ key = 'emerald_only';  query = 'EMERALD'; label = '僅翡翠 (Emerald)' } }
    'diamond_only'  { return @{ key = 'diamond_only';  query = 'DIAMOND'; label = '僅鑽石 (Dia)' } }
    'master_only'   { return @{ key = 'master_only';   query = 'MASTER'; label = '僅大師 (Master)' } }
    default         { return @{ key = 'platinum';      query = 'CHALLENGER,DIAMOND,EMERALD,GRANDMASTER,MASTER,PLATINUM'; label = '白金+ (Plat+)' } }
  }
}

function Get-BundleJson([string]$RankKey = 'platinum', [int]$Days = 3, [bool]$Force = $false) {
  if ($Days -lt 1 -or $Days -gt 14) { $Days = 2 }
  $rankInfo = Get-SafeRankParam $RankKey
  $cacheKey = "bundle_$($rankInfo.key)_d${Days}.json"
  $cachePath = Join-Path $CacheDir $cacheKey
  $latestCache = Join-Path $CacheDir 'bundle_latest.json'

  # If user explicitly imported custom data and did not force live refresh
  if (-not $Force -and (Test-Path $ImportedFile)) {
    return (Read-Utf8File $ImportedFile)
  }

  # Fresh disk cache check (10 min TTL)
  if (-not $Force -and (Test-Path $cachePath)) {
    $age = (Get-Date) - (Get-Item $cachePath).LastWriteTime
    if ($age.TotalMinutes -lt 10) {
      $cachedObj = Read-Utf8File $cachePath | ConvertFrom-Json
      $cachedObj.meta.source = 'cached'
      return ($cachedObj | ConvertTo-Json -Depth 12 -Compress)
    }
  }

  try {
    $compsRaw = Fetch-JsonUrl -Url 'https://api-hc.metatft.com/tft-comps-api/comps_data' -TimeoutMs 15000 | ConvertFrom-Json
    $statsUrl = "https://api-hc.metatft.com/tft-comps-api/comps_stats?queue=1100&patch=current&days=${Days}&rank=$($rankInfo.query)&permit_filter_adjustment=true"
    $statsRaw = $null
    try {
      $statsRaw = Fetch-JsonUrl -Url $statsUrl -TimeoutMs 12000 | ConvertFrom-Json
    } catch {
      # Stats optional fallback to overall in comps_data
      $statsRaw = $null
    }

    $unitItemsRaw = $null
    try {
      $unitItemsRaw = Fetch-JsonUrl -Url 'https://api-hc.metatft.com/tft-comps-api/unit_items_processed' -TimeoutMs 12000 | ConvertFrom-Json
    } catch {
      $unitItemsRaw = $null
    }

    $augTiersRaw = $null
    try {
      $augTiersRaw = Fetch-JsonUrl -Url 'https://api-hc.metatft.com/tft-stat-api/augments_tiers' -TimeoutMs 12000 | ConvertFrom-Json
    } catch {
      $augTiersRaw = $null
    }

    $tftSet = if ($compsRaw.results.data.tft_set) { $compsRaw.results.data.tft_set } else { 'TFTSet19' }
    $lookup = Get-CompactLookup -TftSet $tftSet -ForceRefresh:$false

    $bundle = Normalize-CompsPayload -CompsDataObj $compsRaw -StatsObj $statsRaw -UnitItemsObj $unitItemsRaw -AugmentTiersObj $augTiersRaw -LookupObj $lookup -Source 'live' -RankLabel $rankInfo.label -Days $Days
    $json = $bundle | ConvertTo-Json -Depth 12 -Compress
    Write-Utf8File -Path $cachePath -Text $json
    Write-Utf8File -Path $latestCache -Text $json
    return $json
  } catch {
    $errMsg = $_.Exception.Message
    Write-Host "[Proxy] Live sync failed ($errMsg). Falling back to cache..." -ForegroundColor Yellow

    foreach ($cand in @($cachePath, $latestCache, $FallbackFile)) {
      if (Test-Path $cand) {
        $fbObj = Read-Utf8File $cand | ConvertFrom-Json
        $fbObj.meta.source = if ($cand -eq $FallbackFile) { 'offline-fallback' } else { 'cached-fallback' }
        $fbObj.meta.warning = "無法即時連線 MetaTFT（$errMsg），已自動切換為本機備援快取資料。"
        return ($fbObj | ConvertTo-Json -Depth 12 -Compress)
      }
    }
    throw "MetaTFT 同步失敗且無任何本機快取可用：$errMsg"
  }
}

if ($GenerateFallback) {
  Write-Host "Fetching live bundle to build offline fallback snapshot..." -ForegroundColor Cyan
  $json = Get-BundleJson -RankKey 'platinum' -Days 3 -Force:$true
  $obj = $json | ConvertFrom-Json
  $obj.meta.source = 'offline-fallback'
  $obj.meta.warning = ''
  Write-Utf8File -Path $FallbackFile -Text ($obj | ConvertTo-Json -Depth 12 -Compress)
  $sizeKb = [Math]::Round((Get-Item $FallbackFile).Length / 1024, 1)
  Write-Host "Saved fallback snapshot to $FallbackFile (${sizeKb} KB, $($obj.comps.Count) comps)." -ForegroundColor Green
  exit 0
}

function Get-MimeType([string]$Ext) {
  switch ($Ext.ToLowerInvariant()) {
    '.html'        { return 'text/html; charset=utf-8' }
    '.css'         { return 'text/css; charset=utf-8' }
    '.js'          { return 'application/javascript; charset=utf-8' }
    '.json'        { return 'application/json; charset=utf-8' }
    '.webmanifest' { return 'application/manifest+json; charset=utf-8' }
    '.svg'         { return 'image/svg+xml' }
    '.png'         { return 'image/png' }
    '.ico'         { return 'image/x-icon' }
    default        { return 'application/octet-stream' }
  }
}

function Send-TextResponse($Response, [int]$StatusCode, [string]$ContentType, [string]$Body) {
  $Response.StatusCode = $StatusCode
  $Response.ContentType = $ContentType
  $Response.Headers.Add('Access-Control-Allow-Origin', '*')
  $bytes = $Utf8NoBom.GetBytes($Body)
  $Response.ContentLength64 = $bytes.Length
  $Response.OutputStream.Write($bytes, 0, $bytes.Length)
  $Response.OutputStream.Close()
}

function Send-BytesResponse($Response, [int]$StatusCode, [string]$ContentType, [byte[]]$Bytes) {
  $Response.StatusCode = $StatusCode
  $Response.ContentType = $ContentType
  $Response.ContentLength64 = $Bytes.Length
  $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
  $Response.OutputStream.Close()
}

$listener = New-Object System.Net.HttpListener
$prefix = "http://localhost:${Port}/"
$listener.Prefixes.Add($prefix)

try {
  $listener.Start()
} catch {
  Write-Host "無法啟動伺服器於 $prefix ：$($_.Exception.Message)" -ForegroundColor Red
  Write-Host "請確認埠號 $Port 未被其他程式佔用，或以參數 -Port 8766 指定其他埠號。" -ForegroundColor Yellow
  exit 1
}

Write-Host "====================================================" -ForegroundColor Cyan
Write-Host "  TFT Quick Comps 本機伺服器已啟動！" -ForegroundColor Green
Write-Host "  網址: $prefix" -ForegroundColor White
Write-Host "  按 Ctrl+C 可隨時停止伺服器" -ForegroundColor DarkGray
Write-Host "====================================================" -ForegroundColor Cyan

if ($OpenAppWindow) {
  $edgePaths = @(
    "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
    "${env:ProgramFiles}\Microsoft\Edge\Application\msedge.exe",
    "${env:ProgramFiles}\Google\Chrome\Application\chrome.exe",
    "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe"
  )
  $browserExe = $edgePaths | Where-Object { Test-Path $_ } | Select-Object -First 1
  if ($browserExe) {
    Start-Process $browserExe -ArgumentList "--app=$prefix --window-size=1180,820"
  } else {
    Start-Process $prefix
  }
} elseif ($OpenBrowser) {
  Start-Process $prefix
}

$publicRootFull = (Get-Item $PublicDir).FullName

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $req = $ctx.Request
    $res = $ctx.Response

    try {
      $path = $req.Url.AbsolutePath
      $method = $req.HttpMethod

      if ($method -eq 'OPTIONS') {
        $res.Headers.Add('Access-Control-Allow-Origin', '*')
        $res.Headers.Add('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS')
        $res.Headers.Add('Access-Control-Allow-Headers', 'Content-Type')
        $res.StatusCode = 204
        $res.OutputStream.Close()
        continue
      }

      if ($path -eq '/api/health') {
        $health = [ordered]@{
          ok = $true
          port = $Port
          hasFallback = (Test-Path $FallbackFile)
          hasImported = (Test-Path $ImportedFile)
          timestamp = (Get-Date).ToString('o')
        }
        Send-TextResponse $res 200 'application/json; charset=utf-8' ($health | ConvertTo-Json -Compress)
        continue
      }

      if ($path -eq '/api/bundle' -and $method -eq 'GET') {
        $rank = $req.QueryString['rank']
        if (-not $rank) { $rank = 'platinum' }
        $days = 3
        if ($req.QueryString['days']) { [void][int]::TryParse($req.QueryString['days'], [ref]$days) }
        $force = ($req.QueryString['force'] -eq '1' -or $req.QueryString['force'] -eq 'true')
        if ($force -and (Test-Path $ImportedFile)) {
          Remove-Item $ImportedFile -Force -ErrorAction SilentlyContinue
        }
        $bundleJson = Get-BundleJson -RankKey $rank -Days $days -Force:$force
        Send-TextResponse $res 200 'application/json; charset=utf-8' $bundleJson
        continue
      }

      if ($path -eq '/api/import' -and $method -eq 'POST') {
        $reader = New-Object System.IO.StreamReader($req.InputStream, [System.Text.Encoding]::UTF8)
        $body = $reader.ReadToEnd()
        $reader.Close()
        $parsed = $body | ConvertFrom-Json

        if ($parsed.comps -and $parsed.lookup) {
          # Already a normalized TFT Quick Comps bundle
          if (-not $parsed.meta) { $parsed | Add-Member -NotePropertyName meta -NotePropertyValue ([ordered]@{}) -Force }
          $parsed.meta.source = 'imported'
          $parsed.meta.fetchedAt = (Get-Date).ToString('o')
          $outJson = $parsed | ConvertTo-Json -Depth 12 -Compress
          Write-Utf8File -Path $ImportedFile -Text $outJson
          Send-TextResponse $res 200 'application/json; charset=utf-8' $outJson
        } elseif ($parsed.results -and $parsed.results.data -and $parsed.results.data.cluster_details) {
          # Raw MetaTFT comps_data JSON pasted by user!
          $tftSet = if ($parsed.results.data.tft_set) { $parsed.results.data.tft_set } else { 'TFTSet19' }
          $lookup = $null
          try {
            $lookup = Get-CompactLookup -TftSet $tftSet -ForceRefresh:$false
          } catch {
            if (Test-Path $FallbackFile) {
              $lookup = (Read-Utf8File $FallbackFile | ConvertFrom-Json).lookup
            }
          }
          $bundle = Normalize-CompsPayload -CompsDataObj $parsed -StatsObj $null -UnitItemsObj $null -AugmentTiersObj $null -LookupObj $lookup -Source 'imported' -RankLabel '手動匯入 (MetaTFT JSON)' -Days 2
          $outJson = $bundle | ConvertTo-Json -Depth 12 -Compress
          Write-Utf8File -Path $ImportedFile -Text $outJson
          Send-TextResponse $res 200 'application/json; charset=utf-8' $outJson
        } else {
          Send-TextResponse $res 400 'application/json; charset=utf-8' '{"error":"JSON 格式不符：請匯入 TFT Quick Comps 備份檔，或 MetaTFT comps_data 原始 JSON。"}'
        }
        continue
      }

      if ($path -eq '/api/import' -and $method -eq 'DELETE') {
        if (Test-Path $ImportedFile) { Remove-Item $ImportedFile -Force }
        Send-TextResponse $res 200 'application/json; charset=utf-8' '{"ok":true}'
        continue
      }

      # Static files from public/
      $relPath = if ($path -eq '/') { 'index.html' } else { $path.TrimStart('/') -replace '/', '\' }
      $fullPath = [System.IO.Path]::GetFullPath((Join-Path $PublicDir $relPath))
      if (-not $fullPath.StartsWith($publicRootFull, [System.StringComparison]::OrdinalIgnoreCase)) {
        Send-TextResponse $res 403 'text/plain; charset=utf-8' 'Forbidden'
        continue
      }
      if (Test-Path $fullPath -PathType Leaf) {
        $ext = [System.IO.Path]::GetExtension($fullPath)
        $mime = Get-MimeType $ext
        $bytes = [System.IO.File]::ReadAllBytes($fullPath)
        Send-BytesResponse $res 200 $mime $bytes
      } else {
        Send-TextResponse $res 404 'text/plain; charset=utf-8' 'Not Found'
      }
    } catch {
      $msg = ($_.Exception.Message -replace '"', '\"')
      try {
        Send-TextResponse $res 500 'application/json; charset=utf-8' "{`"error`":`"$msg`"}"
      } catch {}
    }
  }
} finally {
  $listener.Stop()
  $listener.Close()
}
