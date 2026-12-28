# Makes sources/<id>.svg for the figures from Hungarian arms on Wikimedia Commons (sources/original/<id>.svg):
# the raven with a ring in its beak and the lion holding a crown (both from the arms of John Hunyadi, one original), the demi-wolf of Szapolyai and the demi-eagle of Transylvania.
# Also takes the three wolf's teeth of Bathory out of the frame in the original from heraldicart.org.
# Only the figure itself is kept. Field, branches, hills and shading are left out, and the shapes are not redrawn. The raven and the lion are mirrored, so they face left as is usual in heraldry.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationCore, WindowsBase
$inv = [Globalization.CultureInfo]::InvariantCulture
$sources = Join-Path (Split-Path $PSScriptRoot -Parent) 'sources'
# B: body, D: detail colour (ring, crown), L: line. Two letters: fill and edge. '-' means no fill.
$fills = @{ B = '#f3f3f3'; D = '#e1e1e1'; L = 'black'; '-' = 'none' }

# Colour in the original -> letters. A colour that is not listed stops the script.
$hunyadi = @{ '#bd8a30' = 'DL'; '#f8de97' = 'DL'; '#7fb3a6' = 'DL'; '#dc261c' = 'DL'; 'none' = '-L'; '#c73030' = 'B'; '#f5f5f5' = 'B'; '#c2c7c7' = 'L' }
$jobs = @(
  # The black shapes of the raven are its body, those of the lion are its lines
  @{ id = 'ravenring'; from = 'lionholding'; nodes = '//*[@id="g4091"]/*'; m = @(-1, 0, 0, 1, 100, 0); colours = $hunyadi + @{ '#000000' = 'B' }; own = @{ path346 = 'BL'; path348 = 'L' }; edge = 'BL' }
  @{ id = 'lionholding'; from = 'lionholding'; nodes = '//*[@id="g4010"]/*'; m = @(-1, 0, 0, 1, 200, 0); colours = $hunyadi + @{ '#000000' = 'L' }; own = @{} }
  @{ id = 'wolfdemi'; from = 'wolfdemi'; nodes = '//*[local-name()="path"][position()=4 or position()=6 or position()=7 or position()=8]'; m = @(1, 0, 0, 1, 0, 0); colours = @{ '#f5f5f5' = 'B'; '#000000' = 'L' }; own = @{} }
  # The grey silhouette behind the feathers is what is seen as lines between them
  @{ id = 'eagledemi'; from = 'eagledemi'; nodes = '//*[@id="path362" or @id="path366" or @id="path368" or @id="K" or @id="J"]'; order = 'path362', 'path368', 'path366', 'K', 'J'; m = @(1, 0, 0, 1, 0, 0); colours = @{}; own = @{ path362 = 'LL'; path368 = 'B'; path366 = 'BL'; K = 'BL'; J = 'BL' }; width = 1.6; widths = @{ path362 = 4 }; bottom = 190; pupil = @('path368', 149, 13, 162, 24) }
  @{ id = 'wolfteeth'; from = 'wolfteeth'; nodes = '//*[local-name()="path"][@fill="#f3f3f3"]'; m = @(1, 0, 0, 1, 0, 0); colours = @{ '#f3f3f3' = 'BL' }; own = @{}; width = 2 }
)

function Convert-Geometry([string]$d, $m, $bottom) {
  $g = [Windows.Media.PathGeometry]::CreateFromGeometry([Windows.Media.Geometry]::Parse('F1 ' + $d))
  if ($d -match '[aA]') { $g = $g.GetOutlinedPathGeometry(0.001, 'Absolute') }   # turns arcs into curves
  # The original cuts the wings straight off where the fess begins
  if ($bottom -and $g.Bounds.Bottom -gt $bottom) { $g = [Windows.Media.Geometry]::Combine($g, (New-Object Windows.Media.RectangleGeometry (New-Object Windows.Rect -1000, -1000, 3000, (1000 + $bottom))), 'Intersect', $null, 0.001, 'Absolute') }
  $o = New-Object Text.StringBuilder
  $p = { param($c, $pts) [void]$o.Append($c); foreach ($q in $pts) { foreach ($v in ($m[0] * $q.X + $m[2] * $q.Y + $m[4]), ($m[1] * $q.X + $m[3] * $q.Y + $m[5])) { [void]$o.Append($v.ToString('0.###', $inv)).Append(' ') } } }
  foreach ($f in $g.Figures) {
    & $p 'M' @($f.StartPoint)
    foreach ($s in $f.Segments) {
      switch ($s.GetType().Name) {
        'LineSegment' { & $p 'L' @($s.Point) }
        'PolyLineSegment' { & $p 'L' $s.Points }
        'BezierSegment' { & $p 'C' @($s.Point1, $s.Point2, $s.Point3) }
        'PolyBezierSegment' { & $p 'C' $s.Points }
        default { throw "Unexpected segment: $_" }
      }
    }
    if ($f.IsClosed) { [void]$o.Append('Z') }
  }
  $o.ToString()
}

foreach ($j in $jobs) {
  $x = New-Object Xml.XmlDocument; $x.XmlResolver = $null; $x.Load((Join-Path $sources "original\$($j.from).svg"))
  $nodes = @($x.SelectNodes($j.nodes)); if (!$nodes) { throw "$($j.id): nothing found" }
  if ($j.order) { $nodes = @(foreach ($k in $j.order) { $nodes | Where-Object { $_.GetAttribute('id') -eq $k } }) }
  $out = foreach ($n in $nodes) {
    $s = @{}; foreach ($a in 'fill', 'stroke', 'stroke-width') { if ($n.HasAttribute($a)) { $s[$a] = $n.GetAttribute($a) } }
    foreach ($q in $n.GetAttribute('style') -split ';') { $kv = $q -split ':', 2; if ($kv.Count -eq 2) { $s[$kv[0].Trim()] = $kv[1].Trim() } }
    $fill = if ($s['fill']) { $s['fill'].ToLower() } else { '#000000' }
    $as = $j.own[$n.GetAttribute('id')]; if (!$as) { $as = $j.colours[$fill] }; if (!$as) { throw "$($j.id): unknown colour $fill" }
    if ($as -eq 'B' -and $j.edge -and $s['stroke']) { $as = $j.edge }
    $w = if ($j.widths -and $j.widths[$n.GetAttribute('id')]) { $j.widths[$n.GetAttribute('id')] } elseif ($j.width) { $j.width } elseif ($s['stroke-width']) { [double]::Parse($s['stroke-width'], $inv) } else { 1 }
    $line = if ($as.Length -gt 1) { ' stroke="black" stroke-width="' + ([double]$w).ToString('0.###', $inv) + '"' } else { '' }
    '<path fill="' + $fills[$as.Substring(0, 1)] + '"' + $line + ' d="' + (Convert-Geometry $n.GetAttribute('d') $j.m $j.bottom) + '"/>'
  }
  # The pupil is part of the feathers in the original. It is drawn as a line colour, so it can be seen on eagles of any colour
  if ($j.pupil) {
    $id, $x0, $y0, $x1, $y1 = $j.pupil; $d = Convert-Geometry ($nodes | Where-Object { $_.GetAttribute('id') -eq $id }).GetAttribute('d') $j.m
    $found = @(foreach ($q in [regex]::Matches($d, 'M[^M]+')) { $v = @([regex]::Matches($q.Value, '-?\d+\.?\d*') | ForEach-Object { [double]::Parse($_.Value, $inv) }); $ok = $true; for ($i = 0; $i -lt $v.Count; $i += 2) { if ($v[$i] -lt $x0 -or $v[$i] -gt $x1 -or $v[$i + 1] -lt $y0 -or $v[$i + 1] -gt $y1) { $ok = $false; break } }; if ($ok) { $q.Value } })
    if (!$found) { throw "$($j.id): pupil not found" }; $out = @($out) + ('<path fill="black" d="' + ($found -join '') + '"/>')
  }
  # build-charges.ps1 finds the edge of the figure itself; the picture only has to be large enough
  [IO.File]::WriteAllText((Join-Path $sources "$($j.id).svg"), "<svg xmlns=`"http://www.w3.org/2000/svg`" viewBox=`"-100 -100 1000 1000`">`n" + ($out -join "`n") + "`n</svg>`n", (New-Object Text.UTF8Encoding $false))
  "$($j.id): $(@($out).Count) shapes"
}
