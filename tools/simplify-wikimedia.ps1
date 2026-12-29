# Makes sources/<id>.svg from drawings from Wikimedia Commons (sources/original/<id>.svg): three walking lions, three heraldic panthers, the Occitan cross and the bison's head.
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
  leopard        = @{ '#ffff00' = $body; '#ffffff' = $body; '#000000' = 'black'; 'none' = 'none' }
  crosstoulouse_s = @{ '#fcef3c' = $body }
  bisonhead      = @{ '.fil0' = 'black'; '.fil1' = 'skip'; '.fil2' = $body; '.fil3' = 'skip'; '.fil4' = 'black'; '.fil5' = $body; '.fil6' = 'black' }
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
# An elliptical arc as cubic curves (end point form to centre form, as in the SVG specification)
function Convert-Arc([double]$x, [double]$y, $a) {
  $rx = [Math]::Abs($a[0]); $ry = [Math]::Abs($a[1]); $f = $a[2] * [Math]::PI / 180; $cf = [Math]::Cos($f); $sf = [Math]::Sin($f); $ex = $a[5]; $ey = $a[6]
  if ($x -eq $ex -and $y -eq $ey) { return }
  $px = $cf * ($x - $ex) / 2 + $sf * ($y - $ey) / 2; $py = -$sf * ($x - $ex) / 2 + $cf * ($y - $ey) / 2
  $l = $px * $px / ($rx * $rx) + $py * $py / ($ry * $ry); if ($l -gt 1) { $rx *= [Math]::Sqrt($l); $ry *= [Math]::Sqrt($l) }
  $k = [Math]::Sqrt([Math]::Max(0, ($rx * $rx * $ry * $ry - $rx * $rx * $py * $py - $ry * $ry * $px * $px) / ($rx * $rx * $py * $py + $ry * $ry * $px * $px))); if ($a[3] -eq $a[4]) { $k = -$k }
  $qx = $k * $rx * $py / $ry; $qy = -$k * $ry * $px / $rx; $cx = $cf * $qx - $sf * $qy + ($x + $ex) / 2; $cy = $sf * $qx + $cf * $qy + ($y + $ey) / 2
  $t = [Math]::Atan2(($py - $qy) / $ry, ($px - $qx) / $rx); $dt = [Math]::Atan2((-$py - $qy) / $ry, (-$px - $qx) / $rx) - $t
  if ($a[4] -and $dt -lt 0) { $dt += 2 * [Math]::PI } elseif (!$a[4] -and $dt -gt 0) { $dt -= 2 * [Math]::PI }
  $n = [int][Math]::Ceiling([Math]::Abs($dt) / 1.6); $h = $dt / $n; $g = 4 / 3 * [Math]::Tan($h / 4)
  for ($i = 0; $i -lt $n; $i++) { $t2 = $t + $h; $c1 = [Math]::Cos($t); $s1 = [Math]::Sin($t); $c2 = [Math]::Cos($t2); $s2 = [Math]::Sin($t2)
    foreach ($p in @(($c1 - $g * $s1), ($s1 + $g * $c1)), @(($c2 + $g * $s2), ($s2 - $g * $c2)), @($c2, $s2)) { $cx + $cf * $rx * $p[0] - $sf * $ry * $p[1]; $cy + $sf * $rx * $p[0] + $cf * $ry * $p[1] }
    $t = $t2 }
}
function Convert-Path([string]$d, $m) {
  $o = New-Object Text.StringBuilder; $x = 0.0; $y = 0.0; $sx = 0.0; $sy = 0.0; $curve = $false
  foreach ($c in [regex]::Matches($d, '([A-DF-Za-df-z])([^A-DF-Za-df-z]*)')) {
    $k = $c.Groups[1].Value; $u = $k.ToUpper(); $rel = $k -cne $u
    if ($u -eq 'Z') { [void]$o.Append('Z'); $x = $sx; $y = $sy; continue }
    $need = switch ($u) { 'C' { 6 } 'M' { 2 } 'L' { 2 } 'H' { 1 } 'V' { 1 } 'A' { 7 } 'S' { 4 } default { throw "Unexpected path command: $k" } }
    $n = @([regex]::Matches($c.Groups[2].Value, '[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?') | ForEach-Object { [double]::Parse($_.Value, $inv) })
    if ($n.Count -eq 0 -or $n.Count % $need) { throw "Unexpected number of coordinates after $k" }
    for ($i = 0; $i -lt $n.Count; $i += $need) {
      if ($u -eq 'A') {
        $a = $n[$i..($i + 6)]; if ($rel) { $a[5] += $x; $a[6] += $y }; $q = @(Convert-Arc $x $y $a); $x = $a[5]; $y = $a[6]
        for ($j = 0; $j -lt $q.Count; $j += 2) { if ($j % 6 -eq 0) { [void]$o.Append('C') }; [void]$o.Append(($m[0] * $q[$j] + $m[2] * $q[$j + 1] + $m[4]).ToString('0.###', $inv)).Append(' ').Append(($m[1] * $q[$j] + $m[3] * $q[$j + 1] + $m[5]).ToString('0.###', $inv)).Append(' ') }
        continue
      }
      if ($u -eq 'S') {   # the first control point mirrors the last one of the curve before
        $q = @($n[$i..($i + 3)]); if ($rel) { $q[0] += $x; $q[1] += $y; $q[2] += $x; $q[3] += $y }
        $q = @($(if ($curve) { 2 * $x - $hx; 2 * $y - $hy } else { $x; $y })) + $q; [void]$o.Append('C')
        for ($j = 0; $j -lt 6; $j += 2) { [void]$o.Append(($m[0] * $q[$j] + $m[2] * $q[$j + 1] + $m[4]).ToString('0.###', $inv)).Append(' ').Append(($m[1] * $q[$j] + $m[3] * $q[$j + 1] + $m[5]).ToString('0.###', $inv)).Append(' ') }
        $hx = $q[2]; $hy = $q[3]; $x = $q[4]; $y = $q[5]; $curve = $true; continue
      }
      [void]$o.Append($(if ($u -eq 'M' -and !$i) { 'M' } elseif ($u -eq 'C') { 'C' } else { 'L' })); $bx = $x; $by = $y
      for ($j = 0; $j -lt $need; $j += 2) {
        if ($u -eq 'H') { $x = $n[$i]; if ($rel) { $x += $bx } }
        elseif ($u -eq 'V') { $y = $n[$i]; if ($rel) { $y += $by } }
        else { $x = $n[$i + $j]; $y = $n[$i + $j + 1]; if ($rel) { $x += $bx; $y += $by } }
        if ($j -eq 2) { $hx = $x; $hy = $y }
        [void]$o.Append(($m[0] * $x + $m[2] * $y + $m[4]).ToString('0.###', $inv)).Append(' ').Append(($m[1] * $x + $m[3] * $y + $m[5]).ToString('0.###', $inv)).Append(' ')
      }
      $curve = $u -eq 'C'
      if ($u -eq 'M' -and !$i) { $sx = $x; $sy = $y }
    }
  }
  $o.ToString()
}
# A colour can also be a class from a style sheet in the original, written as .name in the list above. $group holds what is inherited.
function Read-Shapes($n, $m, $colours, $group = @{}) {
  foreach ($c in $n.ChildNodes) {
    if ($c.LocalName -eq 'g') { $h = $group.Clone(); foreach ($a in 'fill', 'stroke', 'stroke-width', 'fill-rule') { if ($c.HasAttribute($a)) { $h[$a] = $c.GetAttribute($a) } }; Read-Shapes $c (Merge-Matrix $m (Read-Matrix $c.GetAttribute('transform'))) $colours $h }
    elseif ($c.LocalName -in 'path', 'circle', 'ellipse') {
      $d = $c.GetAttribute('d')
      if ($c.LocalName -ne 'path') { $rx, $ry = if ($c.LocalName -eq 'circle') { $c.GetAttribute('r'); $c.GetAttribute('r') } else { $c.GetAttribute('rx'); $c.GetAttribute('ry') }
        $d = 'M' + $c.GetAttribute('cx') + ' ' + $c.GetAttribute('cy') + 'm-' + $rx + ' 0a' + ($rx, $ry -join ' ') + ' 0 1 0 ' + 2 * [double]::Parse($rx, $inv) + ' 0a' + ($rx, $ry -join ' ') + ' 0 1 0 -' + 2 * [double]::Parse($rx, $inv) + ' 0z' }
      $s = $group.Clone(); foreach ($a in 'fill', 'stroke', 'stroke-width', 'fill-rule') { if ($c.HasAttribute($a)) { $s[$a] = $c.GetAttribute($a) } }
      foreach ($q in $c.GetAttribute('style') -split ';') { $kv = $q -split ':', 2; if ($kv.Count -eq 2) { $s[$kv[0].Trim()] = $kv[1].Trim() } }
      $old = if ($c.GetAttribute('class')) { '.' + $c.GetAttribute('class') } elseif ($s['fill']) { $s['fill'].ToLower() } else { '#000000' }
      if (!$colours.ContainsKey($old)) { throw "Unknown colour: $old" }
      $fill = $colours[$old]; if ($fill -eq 'skip') { continue }
      $t = Merge-Matrix $m (Read-Matrix $c.GetAttribute('transform')); $line = ''
      if ($s['stroke'] -and $s['stroke'] -ne 'none') {
        $w = [double]::Parse(($s['stroke-width'] -replace 'px$', ''), $inv) * [Math]::Sqrt([Math]::Abs($t[0] * $t[3] - $t[1] * $t[2]))
        $line = ' stroke="' + $(if ($s['stroke'] -eq '#f9f9f9') { $fill } else { 'black' }) + '" stroke-width="' + $w.ToString('0.###', $inv) + '"'
      }
      # The lions have no holes; the rule only matters for the panthers
      $rule = if (($s['fill-rule'] -eq 'evenodd' -and $fill -eq 'black') -or $old -in '.fil4', '.fil5', '.fil6', '.fil2') { ' fill-rule="evenodd"' } else { '' }
      '<path fill="' + $fill + '"' + $rule + $line + ' d="' + (Convert-Path $d $t) + '"/>'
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
  # The lion has hairlines; here they become as thick as those of the other lions
  if ($id -eq 'leopard') { $p = @($p | ForEach-Object { [regex]::Replace($_, '(?<=stroke-width=")[^"]+', { param($w) ([double]::Parse($w.Value, $inv) * 1.8).ToString('0.###', $inv) }) }) }
  if ($id -eq 'bisonhead') { $p = @($p | ForEach-Object { Remove-Frame $_ 6450 }) }
  if ($id -eq 'panthersteyr') { $p = @($p | ForEach-Object { Remove-Frame $_ ([double]::Parse($r.GetAttribute('width'), $inv)) }) }
  $view = if ($r.HasAttribute('viewBox')) { $r.GetAttribute('viewBox') } else { '0 0 ' + ($r.GetAttribute('width') -replace 'px$', '') + ' ' + ($r.GetAttribute('height') -replace 'px$', '') }
  [IO.File]::WriteAllText((Join-Path $sources "$id.svg"), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + $view + '">' + "`n" + ($p -join "`n") + "`n</svg>`n", (New-Object Text.UTF8Encoding $false))
  "${id}: $($p.Count) shapes"
}
