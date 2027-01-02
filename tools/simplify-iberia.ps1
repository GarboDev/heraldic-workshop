# Makes sources/<id>.svg from sources/original/<id>.svg for the charges added after going through the arms of Iberia and Italy. All come from Wikimedia Commons.
# Shields, other charges on the same shield, gradients and highlights are left out, transformations are worked into the coordinates, and the colours are reduced to those build-charges.ps1 can read.
# The functions are the same as in simplify-germania.ps1, with these additions: within, wide, min, turn, paint and other.
param([string[]]$Only)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationCore, WindowsBase
$I = [Globalization.CultureInfo]::InvariantCulture
$sources = Join-Path (Split-Path $PSScriptRoot -Parent) 'sources'
$F = '#f3f3f3'; $A = '#e1e1e1'; $L = 'black'
# map: colour in the original -> colour here, 'skip' leaves the shape out. A colour that is not listed stops the script. skip: ids that are left out. detail: ids that get the detail colour.
# within: x0,y0,x1,y1 in the drawing; only shapes centred in it are used (one of several copies on a shield). wide: the lines are made this many times wider. min: the thinnest line. edge: width of the edge on shapes without a line. widest: with within, shapes wider than this are left out (the frame around the charge).
# turn: the whole drawing is turned this many degrees. paint: colour for single ids, regardless of map. other: what to do with colours that are not listed, instead of stopping. The key 'url' stands for every gradient. An open line gets no fill-rule, as build-charges.ps1 would close it.
$jobs = [ordered]@{
  cowbell      = @{ map = @{ '#fcef3c' = $F; '#2b5df2' = $A; '#0000ff' = $A; 'none' = 'none' } }
  crosschrist  = @{ map = @{ '#ff0000' = $F; '#ffffff' = $A }; edge = 5 }
  moorcrowned  = @{ map = @{ '#1a1a1a' = $F; '#e3e4e5' = $A; '#ffffff' = $A; '#d1b948' = $F; '#f6e078' = 'skip'; '#666666' = 'skip'; '#808080' = 'skip'; '#000000' = $L; 'none' = 'none' }; within = 0, 490, 320, 785; wide = 1.2; min = 1.6; paint = @{ path33045 = $L; path33059 = $L; path33109 = $F }; detail = 'path32981', 'path32983', 'path32985', 'path32987', 'path32989', 'path32991', 'path32993' }
  granadamotto = @{ map = @{ '#ed1c24' = $F; '#ed1f24' = 'skip'; '#fcd638' = 'skip'; 'none' = 'skip' }; edge = 1.2; turn = -50 }
  keychain     = @{ map = @{ '#ffef9a' = $F; '#fee46e' = $F; '#ffc500' = 'skip'; '#ce0f25' = 'skip'; '#dc2b35' = 'skip'; '#550000' = 'skip'; '#000000' = 'skip'; '#ffffff' = 'skip'; '#ff0000' = 'skip'; 'none' = 'skip' }; detail = 'path2301', 'path2303', 'path2307', 'path2311', 'path2315' }
  castilla     = @{ map = @{ '#eac102' = $F; '#0071bc' = $A; 'none' = 'none' }; wide = 2 }
  eaglesicily  = @{ map = @{ '#303030' = $F; '#ce0f25' = $F; '#e3e4e5' = $F; '#000000' = $L; '#4d4d4d' = $L; '#e94545' = 'skip'; '#ee6c6c' = 'skip'; '#353535' = 'skip'; '#3c3c3c' = 'skip'; '#ffffff' = 'skip'; '#ed1c24' = 'skip'; '#fee46e' = 'skip'; 'none' = 'none' }; skip = 'path48-1-1', 'path106-1-0', 'path108-8-9', 'path102129'; within = 490, 195, 790, 680 }
  eaglescroll  = @{ map = @{ '#e9e9e9' = $F; '#000000' = $L; 'none' = 'none' } }
  tiara        = @{ map = @{ '#d40000' = $F; '#f9f9f9' = $F; '#ffcc00' = $A }; other = 'skip'; skip = 'g4366-0', 'g4366-4-0' }
  lionmark     = @{ map = @{ '' = $L; 'url' = $F; '#fc0' = $F; '#ffb700' = $F; '#eec800' = $F; '#fff' = $F; '#f2f2f2' = $A; '#e6e6e6' = $A; '#1909be' = $L; '#606168' = $L; '#60001c' = $L; '#ad0300' = $L; '#d10000' = $L; 'none' = 'none' }; other = 'skip'; within = 20, 138, 240, 345; widest = 150; min = 0.9 }
  lionmarkbook = @{ map = @{ '#dab209' = $F; '#ffd833' = $F; '#ffe362' = $F; '#e02530' = $F; '#ffed8b' = 'skip'; '#ffffff' = $F; '#ececec' = $F; '#b68204' = $L; '#9c6000' = $L; '#806600' = $L; '#554400' = $L; '#810201' = $L; 'none' = 'none' }; other = 'skip'; wide = 1.3; paint = @{ path134286 = $F; path149025 = $A; path148849 = $A; path194473 = 'skip' } }
  lionmarksword = @{ map = @{ '' = $L; '#fcef3c' = $F; '#fff03c' = $F; '#fff' = $A; '#f6f6f6' = $A; '#313131' = $L; '#0f050b' = $L; '#000' = $L; 'none' = 'none' }; other = 'skip'; within = -300, -300, 300, 300; widest = 480; wide = 1.3 }
  lionmarksej  = @{ map = @{ '#e0e0e0' = $F; '#e1e1e1' = $F; '#e2e2e2' = $F; '#e3e3e3' = $F; '#e4e4e4' = $F; '#e5e5e5' = $F; '#e6e6e6' = $F; '#e7e7e7' = $F; '#e8e8e8' = $F; '#e9e9e9' = $F; '#dcdcdc' = $F; '#dedede' = $F; '#dfdfdf' = $F; '#020202' = $L; '#030303' = $L; '#040404' = $L; '#060606' = $L; '#070707' = $L; '#080808' = $L; '#0c0c0c' = $L; '#767676' = $L; '#afafaf' = $L } }
  dragondemi   = @{ map = @{ '#e7cd54' = $F; '#d1b948' = $F; '#ebd25d' = $F; '#a0892c' = $F; '#786721' = $L; '#c40000' = $A; '#504400' = $L; '#504416' = $L; '#540' = $L; 'none' = 'none' }; other = 'skip'; min = 2.2 }
  spinofiorito = @{ map = @{ '#808000' = $F; '#fed700' = $F; '#ffffff' = $A }; other = 'skip'; skip = 'path2629'; wide = 1.5 }
  spearsergius = @{ map = @{ '#ffffff' = $F }; other = 'skip' }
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
  $quad = { param($a, $q, $b) $c = { param($p) New-Object Windows.Point (($p.X + 2 * $q.X) / 3), (($p.Y + 2 * $q.Y) / 3) }; 'C' + ((& $pt (& $c $a)), (& $pt (& $c $b)), (& $pt $b) -join ' ') }   # build-charges.ps1 only reads cubic curves
  $g = [Windows.Media.PathGeometry]::CreateFromGeometry([Windows.Media.Geometry]::Parse($d))
  if (@($g.Figures | ForEach-Object { $_.Segments } | Where-Object { $_ -is [Windows.Media.ArcSegment] }).Count) { $g = $g.GetFlattenedPathGeometry(0.03, 'Absolute') }   # arcs become short straight lines
  foreach ($f in $g.Figures) {
    [void]$o.Append('M' + (& $pt $f.StartPoint)); $at = $f.StartPoint
    foreach ($s in $f.Segments) {
      switch ($s.GetType().Name) {
        'LineSegment' { [void]$o.Append('L' + (& $pt $s.Point)) }
        'PolyLineSegment' { foreach ($p in $s.Points) { [void]$o.Append('L' + (& $pt $p)) } }
        'BezierSegment' { [void]$o.Append('C' + ((& $pt $s.Point1), (& $pt $s.Point2), (& $pt $s.Point3) -join ' ')) }
        'PolyBezierSegment' { for ($j = 0; $j -lt $s.Points.Count; $j += 3) { [void]$o.Append('C' + ((& $pt $s.Points[$j]), (& $pt $s.Points[$j + 1]), (& $pt $s.Points[$j + 2]) -join ' ')) } }
        'QuadraticBezierSegment' { [void]$o.Append((& $quad $at $s.Point1 $s.Point2)) }
        'PolyQuadraticBezierSegment' { for ($j = 0; $j -lt $s.Points.Count; $j += 2) { [void]$o.Append((& $quad $at $s.Points[$j] $s.Points[$j + 1])); $at = $s.Points[$j + 1] } }
        default { throw "Unknown segment: $_" }
      }; $at = if ($s.Points) { $s.Points[$s.Points.Count - 1] } elseif ($s.Point3) { $s.Point3 } elseif ($s.Point2) { $s.Point2 } else { $s.Point }
    }
    if ($f.IsClosed) { [void]$o.Append('Z') }
  }
  $o.ToString()
}
function Read-Node($n, $m, $job, $css) {
  if ($n -isnot [Xml.XmlElement] -or $n.LocalName -in 'defs', 'style', 'clipPath', 'image', 'metadata', 'namedview', 'title', 'desc' -or $n.GetAttribute('id') -in $job.skip -or (Get-Style $n 'display' '') -eq 'none') { return }
  $c = @{}; foreach ($k in 'fill', 'stroke', 'stroke-width', 'fill-rule') { $c[$k] = Get-Style $n $k $css[$k] }
  if ($n.LocalName -ne 'g' -and [double]::Parse((Get-Style $n 'opacity' '1'), $I) -lt 0.3) { return }   # faint shadows
  if ($n.HasAttribute('transform')) { $m = [Windows.Media.Matrix]::Multiply((Read-Transform $n.GetAttribute('transform')), $m) }
  if ($n.LocalName -in 'svg', 'g') { foreach ($k in $n.ChildNodes) { Read-Node $k $m $job $c }; return }
  $d = $n.GetAttribute('d'); if ($n.LocalName -eq 'ellipse') { $x, $y, $w, $h = 'cx', 'cy', 'rx', 'ry' | ForEach-Object { [double]::Parse($n.GetAttribute($_), $I) }; $d = [string]::Format($I, 'M{0} {1}A{2} {3} 0 1 1 {4} {1}A{2} {3} 0 1 1 {0} {1}Z', ($x - $w), $y, $w, $h, ($x + $w)) }
  elseif ($n.LocalName -ne 'path') { if ("$($job.map["$($c.fill)"])$($job.other)" -match 'skip') { return }; throw "Unknown shape: $($n.LocalName) $($n.GetAttribute('id'))" }
  if ($job.within) { $b = [Windows.Media.Geometry]::Parse($d).Clone(); $b.Transform = New-Object Windows.Media.MatrixTransform $m; $b = $b.Bounds; $v = $job.within; $x = $b.X + $b.Width / 2; $y = $b.Y + $b.Height / 2; if ($b.IsEmpty -or ($job.widest -and $b.Width -gt $job.widest) -or $x -lt $v[0] -or $y -lt $v[1] -or $x -gt $v[2] -or $y -gt $v[3]) { return } }
  $old = "$($c.fill)" -replace '^url.*', 'url'; if (-not $job.map.ContainsKey($old)) { if ($job.other) { return }; throw "Unknown colour: $old in $($n.GetAttribute('id'))" }
  $fill = $job.map[$old]; if ($job.paint -and $job.paint[$n.GetAttribute('id')]) { $fill = $job.paint[$n.GetAttribute('id')] }; if ($fill -eq 'skip') { return }; if ($n.GetAttribute('id') -in $job.detail) { $fill = $A }
  $line = ''; if ($c.stroke -and $c.stroke -ne 'none' -and $c['stroke-width'] -notmatch '^0(px)?$') { $w = [double]::Parse(($c['stroke-width'] -replace 'px$', ''), $I) * [Math]::Sqrt([Math]::Abs($m.Determinant)); if ($job.wide) { $w *= $job.wide }; if ($job.min) { $w = [Math]::Max($w, $job.min) }; $line = " stroke=`"black`" stroke-width=`"$($w.ToString('0.###', $I))`"" } elseif ($fill -eq 'none') { return } elseif ($job.edge) { $line = " stroke=`"black`" stroke-width=`"$($job.edge.ToString($I))`"" }
  $rule = if ($c['fill-rule'] -eq 'evenodd' -and $fill -ne 'none') { ' fill-rule="evenodd"' } else { '' }
  "<path fill=`"$fill`"$rule$line d=`"$(Convert-Data $d $m)`"/>"
}
foreach ($id in $jobs.Keys) {
  if ($Only -and $id -notin $Only) { continue }
  $j = $jobs[$id]; $x = New-Object Xml.XmlDocument; $x.XmlResolver = $null; $x.Load((Join-Path $sources "original\$id.svg")); $r = $x.DocumentElement
  $m = [Windows.Media.Matrix]::Identity; if ($j.turn) { $m.Rotate($j.turn) }
  $p = @(Read-Node $r $m $j @{ fill = ''; stroke = 'none'; 'stroke-width' = '1'; 'fill-rule' = '' })
  $view = if ($r.HasAttribute('viewBox')) { $r.GetAttribute('viewBox') } else { "0 0 $($r.GetAttribute('width') -replace '[a-z]+$', '') $($r.GetAttribute('height') -replace '[a-z]+$', '')" }
  if ($j.turn) { $view = '-1000 -1000 3000 3000' }   # everything stays inside; build-charges.ps1 cuts to the drawing
  [IO.File]::WriteAllText((Join-Path $sources "$id.svg"), "<svg xmlns=`"http://www.w3.org/2000/svg`" viewBox=`"$view`">`n$($p -join "`n")`n</svg>`n", (New-Object Text.UTF8Encoding $false))
  "${id}: $($p.Count) shapes"
}
