# Makes sources/eagleimperial.svg from the original from Wikimedia Commons (sources/original/eagleimperial.svg).
# The shield and the highlights are removed, transformations are applied, and the colours are reduced to those used by the other originals.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationCore, WindowsBase
$I = [Globalization.CultureInfo]::InvariantCulture; $script:out = @()
$x = New-Object Xml.XmlDocument; $x.XmlResolver = $null; $x.Load((Join-Path $PSScriptRoot '..\sources\original\eagleimperial.svg'))
$ids = @{}; foreach ($n in $x.SelectNodes('//*[@id]')) { $ids['#' + $n.GetAttribute('id')] = $n }
$map = @{ '#1a1a1a' = '#f3f3f3'; '#2d2d2d' = '#f3f3f3'; '#111111' = '#f3f3f3'; '#ffffff' = '#f3f3f3'; '#ffcc00' = '#f3f3f3'; '#aa0000' = '#e1e1e1'; '#cc0000' = '#e1e1e1'; '#db1212' = '#e1e1e1'; '#780000' = 'black'; '#7a0000' = 'black'; '#000000' = 'black'; 'none' = 'none' }
function Get-Point($p) { $p = $m.Transform($p); $p.X.ToString('F3', $I) + ' ' + $p.Y.ToString('F3', $I) }
function Add-Node($n, $m) {
  if ($n -isnot [Xml.XmlElement] -or $n.LocalName -in 'metadata', 'namedview', 'defs' -or $n.GetAttribute('id') -eq 'escutcheon') { return }
  if ($n.GetAttribute('transform') -match '^(matrix|translate)\(([^)]*)\)$') {
    $v = $Matches[2] -split '[ ,]+' | ForEach-Object { [double]::Parse($_, $I) }; if ($Matches[1] -eq 'translate') { $v = 1, 0, 0, 1, $v[0], $v[1] }
    $t = New-Object Windows.Media.Matrix $v[0], $v[1], $v[2], $v[3], $v[4], $v[5]; $m = [Windows.Media.Matrix]::Multiply($t, $m)
  }
  if ($n.LocalName -in 'svg', 'g') { foreach ($c in $n.ChildNodes) { Add-Node $c $m }; return }
  if ($n.LocalName -eq 'use') { Add-Node $ids[$n.GetAttribute('href', 'http://www.w3.org/1999/xlink')] $m; return }
  $st = @{ fill = 'none'; stroke = 'none'; 'stroke-width' = '1' }; foreach ($q in $n.GetAttribute('style') -split ';') { $k, $w = $q -split ':', 2; if ($k) { $st[$k.Trim()] = "$w".Trim() } }
  if ($st.fill -eq '#4d4d4c') { return }   # highlights
  foreach ($k in 'fill', 'stroke') { if (-not $map.ContainsKey($st[$k])) { throw "Unknown colour $($st[$k])" } }
  $d = $n.GetAttribute('d'); if ($n.LocalName -eq 'rect') { $r = 'x', 'y', 'width', 'height' | ForEach-Object { [double]::Parse($n.GetAttribute($_), $I) }; $d = [string]::Format($I, 'M{0} {1}h{2}v{3}h-{2}z', $r) }
  $g = [Windows.Media.Geometry]::Parse($d); $o = ''
  foreach ($f in [Windows.Media.PathGeometry]::CreateFromGeometry($g).Figures) {
    $o += 'M' + (Get-Point $f.StartPoint)
    foreach ($s in $f.Segments) {
      switch ($s.GetType().Name) {
        'LineSegment' { $o += 'L' + (Get-Point $s.Point) }
        'PolyLineSegment' { foreach ($p in $s.Points) { $o += 'L' + (Get-Point $p) } }
        'BezierSegment' { $o += 'C' + (($s.Point1, $s.Point2, $s.Point3 | ForEach-Object { Get-Point $_ }) -join ' ') }
        'PolyBezierSegment' { for ($j = 0; $j -lt $s.Points.Count; $j += 3) { $o += 'C' + (($s.Points[$j], $s.Points[$j + 1], $s.Points[$j + 2] | ForEach-Object { Get-Point $_ }) -join ' ') } }
        default { throw "Unknown segment $_" }
      }
    }
    if ($f.IsClosed) { $o += 'Z' }
  }
  $sw = [double]::Parse(($st['stroke-width'] -replace 'px', ''), $I) * [Math]::Sqrt([Math]::Abs($m.Determinant))
  $script:out += '<path fill="' + $map[$st.fill] + '" stroke="' + $map[$st.stroke] + '" stroke-width="' + $sw.ToString('F2', $I) + '" d="' + $o + '"/>'
}
Add-Node $x.DocumentElement ([Windows.Media.Matrix]::Identity)
$svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 847 1015">' + "`n" + ($script:out -join "`n") + "`n</svg>`n"
[IO.File]::WriteAllText([IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\sources\eagleimperial.svg')), $svg, (New-Object Text.UTF8Encoding $false))
"$($script:out.Count) shapes"
