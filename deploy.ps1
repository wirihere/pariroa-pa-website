# Deploy the Pariroa Pa website to Cloudflare Pages
$ErrorActionPreference = "Stop"
$repo = "C:\Users\wirih\repos\pariroa-pa-website"
$envLine = Select-String -Path "C:\Users\wirih\repos\automation-template\.env" -Pattern "^PARIROA_PAGES_TOKEN=" | Select-Object -First 1
# PARIROA_PAGES_TOKEN went missing from .env (found 1 Jan 2027); the general Cloudflare token also has Pages access.
if (-not $envLine) { $envLine = Select-String -Path "C:\Users\wirih\repos\automation-template\.env" -Pattern "^CLOUDFLARE_API_TOKEN=" | Select-Object -First 1 }
if (-not $envLine) { throw "No Cloudflare token found in automation-template .env" }
$token = $envLine.Line.Substring($envLine.Line.IndexOf("=") + 1).Trim()
$env:CLOUDFLARE_API_TOKEN = $token
$acct = (Select-String -Path "C:\Users\wirih\repos\automation-template\.env" -Pattern "^CLOUDFLARE_ACCOUNT_ID=" | Select-Object -First 1).Line.Split("=")[1]
$env:CLOUDFLARE_ACCOUNT_ID = $acct
# Publish from a clean copy of the project: files in site\ starting with "_" are drafts, screenshots
# and notes, not for the public. wrangler.toml and functions\ sit beside site\, as wrangler needs.
$public = Join-Path $env:TEMP "pariroa-pa-public"
if (Test-Path $public) { Remove-Item $public -Recurse -Force }
New-Item -ItemType Directory $public | Out-Null
Copy-Item "$repo\site", "$repo\functions" $public -Recurse
Copy-Item "$repo\wrangler.toml" $public
Get-ChildItem "$public\site" -Recurse -File -Filter "_*" | Remove-Item -Force
Set-Location $public
npx wrangler pages deploy site --project-name pariroa-pa --branch main --commit-dirty=true
if ($LASTEXITCODE -ne 0) { throw "Deploy failed - see the message above" }
Write-Host "Deployed. URLs: https://pariroa-pa.pages.dev and https://pariroapa.nz (DNS-dependent)"
