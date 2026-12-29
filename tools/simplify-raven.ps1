# Makes sources/ravenbanner.svg from sources/original/ravenbanner.svg: the raven from the raven banner on Wikimedia Commons.
# The shapes are not changed. The transformation is worked into the coordinates, and black becomes the colour of the charge.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationCore, WindowsBase
$inv = [Globalization.CultureInfo]::InvariantCulture; $dir = Join-Path $PSScriptRoot '..\sources'
$x = New-Object Xml.XmlDocument; $x.XmlResolver = $null; $x.Load((Join-Path $dir 'original\ravenbanner.svg'))
$paths = @($x.SelectNodes('//*[local-name()="path"]')); if ($paths.Count -ne 14) { throw 'The original does not look as expected' }
$k = 0.0212552 * 8   # eight times the size of the original, turned the right way up
$out = foreach ($p in $paths) {
  $o = New-Object Text.StringBuilder
  $put = { param($c, $pts) [void]$o.Append($c); foreach ($q in $pts) { [void]$o.Append(($q.X * $k).ToString('0.##', $inv)).Append(' ').Append((1600 - $q.Y * $k).ToString('0.##', $inv)).Append(' ') } }
  foreach ($f in [Windows.Media.PathGeometry]::CreateFromGeometry([Windows.Media.Geometry]::Parse('F1 ' + $p.GetAttribute('d'))).Figures) {
    & $put 'M' @($f.StartPoint)
    foreach ($s in $f.Segments) { switch ($s.GetType().Name) { 'LineSegment' { & $put 'L' @($s.Point) } 'PolyLineSegment' { & $put 'L' $s.Points } 'BezierSegment' { & $put 'C' @($s.Point1, $s.Point2, $s.Point3) } 'PolyBezierSegment' { & $put 'C' $s.Points } default { throw "Unexpected segment: $_" } } }
    [void]$o.Append('Z')
  }
  '<path fill="#f3f3f3" d="' + $o + '"/>'
}
[IO.File]::WriteAllText((Join-Path $dir 'ravenbanner.svg'), "<svg xmlns=`"http://www.w3.org/2000/svg`" viewBox=`"0 0 1600 1600`">`n" + ($out -join "`n") + "`n</svg>`n", (New-Object Text.UTF8Encoding $false))
"ravenbanner: $($paths.Count) shapes"