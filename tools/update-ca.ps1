param(
    [Parameter(Mandatory=$true)][string]$Address,
    [switch]$Probe
)
$ErrorActionPreference = 'Stop'
$uri = 'https://nullith-ca-feed.zaunmanx.chatgpt.site/' + $(if ($Probe) { 'probe' } else { 'ca' })
$keyfile = Join-Path $env:LOCALAPPDATA 'nullith/ca-writer.dpapi'
$protected = ConvertTo-SecureString (Get-Content -Raw -LiteralPath $keyfile).Trim()
$token = [Net.NetworkCredential]::new('', $protected).Password
$value = $Address.Trim()
if ($value -ieq 'tba') { $value = 'TBA' }
$result = Invoke-RestMethod -TimeoutSec 15 -Method Put -Uri $uri -Headers @{Authorization="Bearer $token"} -ContentType 'application/json' -Body (@{ca=$value} | ConvertTo-Json -Compress)
$public = Invoke-RestMethod -TimeoutSec 15 -Uri $uri -Headers @{'Cache-Control'='no-cache'}
if ($public.ca -cne $value -or $public.revision -ne $result.revision) { throw 'Public record does not match the acknowledged write.' }
$public | ConvertTo-Json -Compress
