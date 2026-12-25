# Builds js/data/charges-parts.js from parts-data.js. Must be run again when the drawings in charges-art.js change.
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
$tmp = Join-Path $env:TEMP 'heraldic-workshop-parts'; New-Item -ItemType Directory -Force $tmp | Out-Null
$url = 'file:///' + ($PSScriptRoot -replace '\\', '/' -replace ' ', '%20') + '/parts.html?build=1'
$p = Start-Process $edge -PassThru -RedirectStandardOutput "$tmp\out.html" -RedirectStandardError "$tmp\errors.txt" -ArgumentList '--headless=new', '--disable-gpu', '--allow-file-access-from-files', "--user-data-dir=`"$tmp\profile`"", '--virtual-time-budget=300000', '--dump-dom', $url
if (-not $p.WaitForExit(280000)) { $p.Kill(); throw 'Took too long' }
# Edge may keep the file open a little longer, so it is read with shared access
$fs = New-Object IO.FileStream "$tmp\out.html", 'Open', 'Read', 'ReadWrite'; $sr = New-Object IO.StreamReader $fs; $t = $sr.ReadToEnd(); $sr.Close()
$errors = [regex]::Match($t, '(?s)<pre id="errors">(.*?)</pre>').Groups[1].Value
if ($errors -notmatch 'DONE') { throw 'The page did not finish' }
$out = [regex]::Match($t, '(?s)<pre id="out">(.*?)</pre>').Groups[1].Value
$head = "// Built by tools/build-parts.ps1. Do not edit by hand. Colourable parts laid on top of the drawings in charges-art.js (same licences, see credits.js).`nwindow.H = window.H || {};`nH.chargeParts = {`n"
[IO.File]::WriteAllText("$root\js\data\charges-parts.js", $head + $out + "`n};`n", (New-Object Text.UTF8Encoding $false))
"$(($out -split "`n").Count) charges, $([Math]::Round($out.Length / 1KB)) KB. Remarks: $errors"
