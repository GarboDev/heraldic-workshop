# Makes sources/<id>.svg from drawings from Wikimedia Commons (sources/original/<id>.svg): two walking lions and three heraldic panthers.
# Transformations are worked into the coordinates, and the styles become plain attributes that build-charges.ps1 can read.
# Shields and frames are left out. The coloured claws and tongues of the lions get the fill of the lion; the red of the panthers becomes the detail colour.
# Single parts are made colourable in parts-data.js. The shapes of the animals are not changed.
param([string[]]$Only)
$ErrorActionPreference = 'Stop'
$inv = [Globalization.CultureInfo]::InvariantCulture
$sources = Join-Path (Split-Path $PSScriptRoot -Parent) 'sources'
$body = '#f3f3f3'; $detail = '#e1e1e1'
# Colour in the original -> colour here. 'skip' leaves the shape out. A colour that is not listed stops the script.
$jobs = [ordered]@{
  lionpfrench    = @{ '#ffffff' = $body; '#2b5df2' = $body; 'none' = 'none' }
  lionplong      = @{ '#fcef3c' = $body; '#e20909' = $body }
  panthermodern  = @{ '#ffffff' = $body; '#d40000' = $detail; '#000000' = 'black'; '#5ab532' = 'skip'; 'url(#path2875_1_)' = 'skip'; 'none' = 'skip' }
  panthersteyr   = @{ '#ffffff' = $body; '#d50b2b' = $detail; '#da121a' = $detail; '#000000' = 'black'; '#057843' = 'skip' }
  pantherlandhaus = @{ '#ffffff' = $body; '#ce0014' = $detail; '#000101' = 'black'; '#316831' = 'skip' }
}

function Merge-Matrix($a, $b) {
  , @(($a[0] * $b[0] + $a[2] * $b[1]), ($a[1] * $b[0] + $a[3] * $b[1]), ($a[0] * $b[2] + $a[2] * $b[3]), ($a[1] * $b[2] + $a[3] * $b[3]), ($a[0] * $b[4] + $a[2] * $b[5] + $a[4]), ($a[1] * $b[4] + $a[3] * $b[5] + $a[5]))
}
function Read-Matrix([string]$t) {
  if (!$t) { return , @(1.0, 0.0, 0.0, 1.0, 0.0, 0.0) }
  if ($t -notmatch '^(matrix|translate)\(([^)]+)\)$') { throw "Unknown transformation: $t" }
  $kind = $Matches[1]; $v = @($Matches[2] -split '[\s,]+' | ForEach-Object { [double]::Parse($_, $inv) })
  if ($kind -eq 'translate') { return , @(1.0, 0.0, 0.0, 1.0, $v[0], $v[1]) }
  , $v
}
function Convert-Path([string]$d, $m) {
  $o = New-Object Text.StringBuilder; $x = 0.0; $y = 0.0; $sx = 0.0; $sy = 0.0
  foreach ($c in [regex]::Matches($d, '([A-DF-Za-df-z])([^A-DF-Za-df-z]*)')) {
    $k = $c.Groups[1].Value; $u = $k.ToUpper(); $rel = $k -cne $u
    if ($u -eq 'Z') { [void]$o.Append('Z'); $x = $sx; $y = $sy; continue }
    $need = switch ($u) { 'C' { 6 } 'M' { 2 } 'L' { 2 } 'H' { 1 } 'V' { 1 } default { throw "Unexpected path command: $k" } }
    $n = @([regex]::Matches($c.Groups[2].Value, '[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?') | ForEach-Object { [double]::Parse($_.Value, $inv) })
    if ($n.Count -eq 0 -or $n.Count % $need) { throw "Unexpected number of coordinates after $k" }
    for ($i = 0; $i -lt $n.Count; $i += $need) {
      [void]$o.Append($(if ($u -eq 'M' -and !$i) { 'M' } elseif ($u -eq 'C') { 'C' } else { 'L' })); $bx = $x; $by = $y
      for ($j = 0; $j -lt $need; $j += 2) {
        if ($u -eq 'H') { $x = $n[$i]; if ($rel) { $x += $bx } }
        elseif ($u -eq 'V') { $y = $n[$i]; if ($rel) { $y += $by } }
        else { $x = $n[$i + $j]; $y = $n[$i + $j + 1]; if ($rel) { $x += $bx; $y += $by } }
        [void]$o.Append(($m[0] * $x + $m[2] * $y + $m[4]).ToString('0.###', $inv)).Append(' ').Append(($m[1] * $x + $m[3] * $y + $m[5]).ToString('0.###', $inv)).Append(' ')
      }
      if ($u -eq 'M' -and !$i) { $sx = $x; $sy = $y }
    }
  }
  $o.ToString()
}
function Read-Shapes($n, $m, $colours) {
  foreach ($c in $n.ChildNodes) {
    if ($c.LocalName -eq 'g') { Read-Shapes $c (Merge-Matrix $m (Read-Matrix $c.GetAttribute('transform'))) $colours }
    elseif ($c.LocalName -eq 'path') {
      $s = @{}; foreach ($a in 'fill', 'stroke', 'stroke-width', 'fill-rule') { if ($c.HasAttribute($a)) { $s[$a] = $c.GetAttribute($a) } }
      foreach ($q in $c.GetAttribute('style') -split ';') { $kv = $q -split ':', 2; if ($kv.Count -eq 2) { $s[$kv[0].Trim()] = $kv[1].Trim() } }
      $old = if ($s['fill']) { $s['fill'].ToLower() } else { '#000000' }
      if (!$colours.ContainsKey($old)) { throw "Unknown colour: $old" }
      $fill = $colours[$old]; if ($fill -eq 'skip') { continue }
      $t = Merge-Matrix $m (Read-Matrix $c.GetAttribute('transform')); $line = ''
      if ($s['stroke'] -and $s['stroke'] -ne 'none') {
        $w = [double]::Parse(($s['stroke-width'] -replace 'px$', ''), $inv) * [Math]::Sqrt([Math]::Abs($t[0] * $t[3] - $t[1] * $t[2]))
        $line = ' stroke="' + $(if ($s['stroke'] -eq '#f9f9f9') { $fill } else { 'black' }) + '" stroke-width="' + $w.ToString('0.###', $inv) + '"'
      }
      # The lions have no holes; the rule only matters for the panthers
      $rule = if ($s['fill-rule'] -eq 'evenodd' -and $fill -eq 'black') { ' fill-rule="evenodd"' } else { '' }
      '<path fill="' + $fill + '"' + $rule + $line + ' d="' + (Convert-Path $c.GetAttribute('d') $t) + '"/>'
    }
  }
}
# The edge of a shield can be part of the same shape as the lines of the animal. Subpaths that are almost as wide as the picture are left out.
function Remove-Frame([string]$path, [double]$width) {
  $m = [regex]::Match($path, '(?<= d=")[^"]+'); $keep = foreach ($s in [regex]::Matches($m.Value, 'M[^M]+')) {
    $n = @([regex]::Matches($s.Value, '-?\d+\.?\d*') | ForEach-Object { [double]::Parse($_.Value, $inv) }); $xs = for ($i = 0; $i -lt $n.Count; $i += 2) { $n[$i] }
    $box = $xs | Measure-Object -Minimum -Maximum; if ($box.Maximum - $box.Minimum -lt 0.95 * $width) { $s.Value } }
  if ($keep) { $path.Replace($m.Value, ($keep -join '')) }
}

foreach ($id in $jobs.Keys) {
  if ($Only -and $id -notin $Only) { continue }
  $x = New-Object Xml.XmlDocument; $x.XmlResolver = $null; $x.Load((Join-Path $sources "original\$id.svg")); $r = $x.DocumentElement
  $p = @(Read-Shapes $r (Read-Matrix '') $jobs[$id])
  if ($id -eq 'panthersteyr') { $p = @($p | ForEach-Object { Remove-Frame $_ ([double]::Parse($r.GetAttribute('width'), $inv)) }) }
  [IO.File]::WriteAllText((Join-Path $sources "$id.svg"), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + ($r.GetAttribute('width') -replace 'px$', '') + ' ' + ($r.GetAttribute('height') -replace 'px$', '') + '">' + "`n" + ($p -join "`n") + "`n</svg>`n", (New-Object Text.UTF8Encoding $false))
  "${id}: $($p.Count) shapes"
}
