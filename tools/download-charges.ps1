# Downloads the originals that are listed in charges.tsv but missing from sources/. Afterwards run simplify-imperial-eagle.ps1 for the imperial eagle, simplify-asturias.ps1 for the Cross of Asturias, simplify-lorraine.ps1 for the crosses of Lorraine and simplify-wikimedia.ps1 for three walking lions, three panthers, the Occitan cross and the bison's head, and simplify-hungary.ps1 for the figures from Hungarian arms (the raven comes from the same original as the lion), simplify-visconti.ps1 for the serpent with the child, simplify-toulouse.ps1 for the cross of Toulouse, and simplify-germania.ps1 for five eagles, the crampon and the ploughshare, simplify-raven.ps1 for the raven of the raven banner, and simplify-iberia.ps1 for the figures from Iberian and Italian arms.
# Then run build-charges.ps1. Always check the licence on the page of the charge before adding a new row.
# The crowns 'crown' and 'crownflat' in sources/ are already simplified from their originals on Wikimedia Commons: shading and veins are left out, and an edge is added.
# Wikimedia rejects scripts without contact information: -Contact 'your e-mail'. The address is only sent to Wikimedia and is not stored.
param([string]$Contact)
$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = 'Tls12'
$dir = Join-Path $PSScriptRoot '..\sources'
New-Item -ItemType Directory -Force $dir | Out-Null
$wc = New-Object Net.WebClient; $n = 0
foreach ($r in (Import-Csv (Join-Path $PSScriptRoot 'charges.tsv') -Delimiter "`t" -Encoding UTF8)) {
  $f = Join-Path $dir "$($r.id).svg"; $url = "https://heraldicart.org/$($r.file)"; $wiki = $r.file -like 'https://*wikimedia.org/*'; $agent = 'HeraldryCharges/1.0 (personal offline tool)'
  if ($r.id -in 'eagleimperial', 'liondenmark', 'lionnorway', 'lionengland', 'lionbohemiac', 'lionrampc', 'eaglepolandc', 'eaglec', 'serpentc', 'crownantique', 'eaglestat', 'eaglejohn', 'crossasturias', 'crosslorraine_b', 'crosslorraine_s', 'crosslorraine_f', 'lionpfrench', 'lionplong', 'panthermodern', 'panthersteyr', 'pantherlandhaus', 'ravenring', 'lionholding', 'wolfdemi', 'eagledemi', 'wolfteeth', 'biscione', 'leopard', 'crosstoulouse', 'crosstoulouse_s', 'bisonhead', 'eagleklee', 'eaglekrain', 'eaglesilesia', 'eaglestaufen', 'crampon', 'plowshare', 'ravenbanner', 'cowbell', 'crosschrist', 'moorcrowned', 'granadamotto', 'keychain', 'castilla', 'eaglesicily', 'eaglescroll', 'tiara', 'lionmark', 'lionmarkbook', 'lionmarksword', 'lionmarksej', 'dragondemi', 'spinofiorito', 'spearsergius') { $f = Join-Path $dir "original\$($r.id).svg"; New-Item -ItemType Directory -Force (Split-Path $f) | Out-Null }
  if ($r.id -in 'ravenring', 'eaglereich') { continue }   # same originals as lionholding and eagleklee
  if (Test-Path $f) { continue }
  if ($r.file -like 'https://*') { $url = $r.file }
  if ($wiki) { if (!$Contact) { "$($r.id) skipped: Wikimedia requires -Contact"; continue }; $agent = "HeraldryCharges/1.0 (personal offline tool; $Contact)" }
  $wc.Headers['User-Agent'] = $agent
  if ($url -like 'https://freesvg.org/*') { $wc.Headers['Referer'] = $r.page }   # otherwise the response is empty
  $b = $wc.DownloadData($url)   # stops on errors, so the site is not put under load
  if ([Text.Encoding]::UTF8.GetString($b) -notmatch '<svg') { throw "$($r.id): not an SVG file" }
  [IO.File]::WriteAllBytes([IO.Path]::GetFullPath($f), $b); $n++
  if ($wiki) { Start-Sleep -Seconds 15 } else { Start-Sleep -Milliseconds 500 }
}
"$n new files downloaded, $((Get-ChildItem $dir -Filter *.svg).Count) in total"