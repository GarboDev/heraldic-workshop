# Makes sources/crosslorraine_b.svg, _s.svg and _f.svg from the flags in sources/original/.
# The flag is removed. The bars of the cross are merged into one outline, so there are no lines where they cross. The measurements are not changed.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationCore, WindowsBase
$I = [Globalization.CultureInfo]::InvariantCulture; $dir = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\sources'))
function Num($s) { [double]::Parse($s, $I) }
foreach ($id in 'crosslorraine_b', 'crosslorraine_s', 'crosslorraine_f') {
  $x = New-Object Xml.XmlDocument; $x.XmlResolver = $null; $x.Load("$dir\original\$id.svg"); $parts = @()
  # Alsace-Lorraine: yellow rectangles. Free France: a thick line.
  foreach ($n in $x.SelectNodes("//*[local-name()='rect'][contains(@style,'yellow')]")) { $parts += New-Object Windows.Media.RectangleGeometry (New-Object Windows.Rect (Num $n.x), (Num $n.y), (Num $n.width), (Num $n.height)) }
  foreach ($n in $x.SelectNodes("//*[local-name()='path'][@stroke-width]")) {
    $pen = New-Object Windows.Media.Pen ([Windows.Media.Brushes]::Black), (Num $n.GetAttribute('stroke-width'))
    foreach ($f in [Windows.Media.PathGeometry]::CreateFromGeometry([Windows.Media.Geometry]::Parse($n.GetAttribute('d'))).Figures) { $g = New-Object Windows.Media.PathGeometry; $g.Figures.Add($f.Clone()); $parts += $g.GetWidenedPathGeometry($pen) }
  }
  if ($parts.Count -lt 3) { throw "${id}: cross not found" }
  $u = $parts[0]; foreach ($p in $parts | Select-Object -Skip 1) { $u = [Windows.Media.Geometry]::Combine($u, $p, 'Union', $null) }
  $b = $u.Bounds; $d = ''; $pts = 0
  foreach ($f in $u.Figures) {
    $q = @($f.StartPoint); foreach ($s in $f.Segments) { if ($s -is [Windows.Media.LineSegment]) { $q += $s.Point } elseif ($s -is [Windows.Media.PolyLineSegment]) { $q += @($s.Points) } else { throw "${id}: unexpected curve" } }
    $d += 'M' + (($q | ForEach-Object { $_.X.ToString('F3', $I) + ' ' + $_.Y.ToString('F3', $I) }) -join 'L') + 'Z'; $pts += $q.Count
  }
  $w = $b.Height / 165; $m = 2 * $w; $vb = (($b.X - $m), ($b.Y - $m), ($b.Width + 2 * $m), ($b.Height + 2 * $m) | ForEach-Object { $_.ToString('F3', $I) }) -join ' '
  [IO.File]::WriteAllText("$dir\$id.svg", "<svg xmlns=`"http://www.w3.org/2000/svg`" viewBox=`"$vb`">`n<path fill=`"#f3f3f3`" stroke=`"black`" stroke-width=`"$($w.ToString('F3', $I))`" d=`"$d`"/>`n</svg>`n", (New-Object Text.UTF8Encoding $false))
  "${id}: $($u.Figures.Count) outlines, $pts points"
}
