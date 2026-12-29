# Makes sources/<id>.svg from sources/original/<id>.svg for the figures added after going through the arms of the Holy Roman Empire:
# five eagles from Wikimedia Commons, and two drawings from heraldicart.org that contain a transformation.
# Shields, gradients and highlights are left out, transformations are worked into the coordinates, and the colours are reduced to those build-charges.ps1 can read.
# eaglereich and eagleklee come from the same original; eaglereich is without the clover stems on the wings. eaglekrain is without the crown. eaglesilesia has no lines in the original, so an edge is added (edge).
param([string[]]$Only)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationCore, WindowsBase
$I = [Globalization.CultureInfo]::InvariantCulture
$sources = Join-Path (Split-Path $PSScriptRoot -Parent) 'sources'
$F = '#f3f3f3'; $A = '#e1e1e1'; $L = 'black'
# map: colour in the original -> colour here, 'skip' leaves the shape out. A colour that is not listed stops the script. skip: ids that are left out. detail: ids that get the detail colour.
# The two from heraldicart.org hold an empty picture frame from the drawing program (the rect 'path' and an image), which is left out.
$grey = @{ '#f3f3f3' = $F; '#e1e1e1' = $A; 'black' = $L; 'none' = 'none' }
$reich = @{ '#fcd40f' = 'skip'; 'url(#radialgradient3163)' = 'skip'; '#f9f9f9' = $F; '#e20909' = $F; '#000000' = $F; 'none' = 'none' }
$jobs = [ordered]@{
  eaglereich   = @{ from = 'eagleklee'; map = $reich; skip = 'path1411', 'path25038', 'path26860'; detail = @() }
  eagleklee    = @{ from = 'eagleklee'; map = $reich; skip = @('path1411'); detail = 'path25038', 'path26860' }
  eaglekrain   = @{ from = 'eaglekrain'; map = @{ '#ffffff' = $F; '#f9f9f9' = $F; '#da121a' = $F; '#0f47af' = $F; '#fcdd09' = $A; 'none' = 'none' }; skip = 'path3723', 'path1411', 'g6914'; detail = @() }
  eaglesilesia = @{ from = 'eaglesilesia'; map = @{ '#000000' = $F; '#ba2b1a' = $F; '#e9cc0c' = $F; '#ffffff' = $A; 'none' = 'none' }; skip = @('path10'); detail = @(); edge = 1.6 }
  eaglestaufen = @{ from = 'eaglestaufen'; map = @{ '#191919' = $F; '#2d2d2d' = $F; '#000000' = $L; '#ffffff' = $F; '#4d4d4c' = 'skip'; '#b3b3b3' = 'skip'; 'none' = 'none' }; skip = 'path4254', 'path5167-9', 'path4701-9'; detail = @() }
  crampon      = @{ from = 'crampon'; map = $grey; skip = @('path'); detail = @() }
  plowshare    = @{ from = 'plowshare'; map = $grey; skip = @('path'); detail = @() }
}

function Get-Style($n, $k, $inherited) {
  foreach ($q in $n.GetAttribute('style') -split ';') { $a, $b = $q -split ':', 2; if ("$a".Trim() -eq $k) { return "$b".Trim().ToLower() } }
  if ($n.HasAttribute($k)) { return $n.GetAttribute($k).ToLower() }
  $inherited
}
function Read-Transform([string]$t) {
  $m = [Windows.Media.Matrix]::Identity
  foreach ($q in [regex]::Matches($t, '(\w+)\s*\(([^)]*)\)')) {
    $v = @([regex]::Matches($q.Groups[2].Value, '[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?') | ForEach-Object { [double]::Parse($_.Value, $I) }); $one = [Windows.Media.Matrix]::Identity
    switch ($q.Groups[1].Value) {
      'matrix' { $one = New-Object Windows.Media.Matrix $v[0], $v[1], $v[2], $v[3], $v[4], $v[5] }
      'translate' { $one.Translate($v[0], $(if ($v.Count -gt 1) { $v[1] } else { 0 })) }
      'scale' { $one.Scale($v[0], $(if ($v.Count -gt 1) { $v[1] } else { $v[0] })) }
      'rotate' { if ($v.Count -gt 1) { $one.RotateAt($v[0], $v[1], $v[2]) } else { $one.Rotate($v[0]) } }
      default { throw "Unknown transformation: $t" }
    }
    $m = [Windows.Media.Matrix]::Multiply($one, $m)   # the last one in the list is applied first
  }
  $m
}
function Convert-Data([string]$d, $m) {
  $pt = { param($p) $p = $m.Transform($p); $p.X.ToString('F3', $I) + ' ' + $p.Y.ToString('F3', $I) }; $o = New-Object Text.StringBuilder
  $g = [Windows.Media.PathGeometry]::CreateFromGeometry([Windows.Media.Geometry]::Parse($d))
  if (@($g.Figures | ForEach-Object { $_.Segments } | Where-Object { $_ -is [Windows.Media.ArcSegment] }).Count) { $g = $g.GetFlattenedPathGeometry(0.03, 'Absolute') }   # arcs become short straight lines
  foreach ($f in $g.Figures) {
    [void]$o.Append('M' + (& $pt $f.StartPoint))
    foreach ($s in $f.Segments) {
      switch ($s.GetType().Name) {
        'LineSegment' { [void]$o.Append('L' + (& $pt $s.Point)) }
        'PolyLineSegment' { foreach ($p in $s.Points) { [void]$o.Append('L' + (& $pt $p)) } }
        'BezierSegment' { [void]$o.Append('C' + ((& $pt $s.Point1), (& $pt $s.Point2), (& $pt $s.Point3) -join ' ')) }
        'PolyBezierSegment' { for ($j = 0; $j -lt $s.Points.Count; $j += 3) { [void]$o.Append('C' + ((& $pt $s.Points[$j]), (& $pt $s.Points[$j + 1]), (& $pt $s.Points[$j + 2]) -join ' ')) } }
        default { throw "Unknown segment: $_" }
      }
    }
    if ($f.IsClosed) { [void]$o.Append('Z') }
  }
  $o.ToString()
}
function Read-Node($n, $m, $job, $css) {
  if ($n -isnot [Xml.XmlElement] -or $n.LocalName -in 'defs', 'clipPath', 'image', 'metadata', 'namedview', 'title', 'desc' -or $n.GetAttribute('id') -in $job.skip) { return }
  $c = @{}; foreach ($k in 'fill', 'stroke', 'stroke-width', 'fill-rule') { $c[$k] = Get-Style $n $k $css[$k] }
  if ($n.HasAttribute('transform')) { $m = [Windows.Media.Matrix]::Multiply((Read-Transform $n.GetAttribute('transform')), $m) }
  if ($n.LocalName -in 'svg', 'g') { foreach ($k in $n.ChildNodes) { Read-Node $k $m $job $c }; return }
  if ($n.LocalName -ne 'path') { throw "Unknown shape: $($n.LocalName) $($n.GetAttribute('id'))" }
  $old = "$($c.fill)"; if (-not $job.map.ContainsKey($old)) { throw "Unknown colour: $old in $($n.GetAttribute('id'))" }
  $fill = $job.map[$old]; if ($fill -eq 'skip') { return }; if ($n.GetAttribute('id') -in $job.detail) { $fill = $A }
  $line = ''; if ($c.stroke -and $c.stroke -ne 'none') { $w = [double]::Parse(($c['stroke-width'] -replace 'px$', ''), $I) * [Math]::Sqrt([Math]::Abs($m.Determinant)); $line = " stroke=`"black`" stroke-width=`"$($w.ToString('0.###', $I))`"" } elseif ($fill -eq 'none') { return } elseif ($job.edge) { $line = " stroke=`"black`" stroke-width=`"$($job.edge.ToString($I))`"" }
  $rule = if ($c['fill-rule'] -eq 'evenodd') { ' fill-rule="evenodd"' } else { '' }
  "<path fill=`"$fill`"$rule$line d=`"$(Convert-Data $n.GetAttribute('d') $m)`"/>"
}
foreach ($id in $jobs.Keys) {
  if ($Only -and $id -notin $Only) { continue }
  $j = $jobs[$id]; $x = New-Object Xml.XmlDocument; $x.XmlResolver = $null; $x.Load((Join-Path $sources "original\$($j.from).svg")); $r = $x.DocumentElement
  $p = @(Read-Node $r ([Windows.Media.Matrix]::Identity) $j @{ fill = ''; stroke = 'none'; 'stroke-width' = '1'; 'fill-rule' = '' })
  $view = if ($r.HasAttribute('viewBox')) { $r.GetAttribute('viewBox') } else { "0 0 $($r.GetAttribute('width') -replace '[a-z]+$', '') $($r.GetAttribute('height') -replace '[a-z]+$', '')" }
  [IO.File]::WriteAllText((Join-Path $sources "$id.svg"), "<svg xmlns=`"http://www.w3.org/2000/svg`" viewBox=`"$view`">`n$($p -join "`n")`n</svg>`n", (New-Object Text.UTF8Encoding $false))
  "${id}: $($p.Count) shapes"
}
