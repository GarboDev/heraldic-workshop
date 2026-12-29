# Makes sources/crosstoulouse.svg from the solid black cross on Wikimedia Commons (sources/original/crosstoulouse.svg).
# The arms and the places of the twelve balls are those of the original. The heavy black line is replaced by a thin one, the balls are made
# smaller to match, and a narrow pointed cross is cut out of the middle, since the arms of Toulouse are voided.
$ErrorActionPreference = 'Stop'
$inv = [Globalization.CultureInfo]::InvariantCulture
$sources = Join-Path (Split-Path $PSScriptRoot -Parent) 'sources'
$x = New-Object Xml.XmlDocument; $x.XmlResolver = $null; $x.Load((Join-Path $sources 'original\crosstoulouse.svg'))
function Get-Outline($id) { $n = $x.SelectSingleNode("//*[@id='$id']"); if (!$n) { throw "Missing $id" }; $n.GetAttribute('d').Trim() }
function Format-Number([double]$v) { $v.ToString('0.##', $inv) }

# The cut-out around the centre: half-width at the centre and at the shoulders, and how far out the shoulders and the point are
$cx = 237.9; $cy = 233; $inner = 6; $outer = 15.5; $shoulder = 134; $point = 154
$arm = @(@($inner, $inner), @($outer, $shoulder), @(0, $point), @((-$outer), $shoulder))
$corners = foreach ($turn in 0..3) {
  foreach ($p in $arm) {
    $px = $p[0]; $py = $p[1]
    for ($i = 0; $i -lt $turn; $i++) { $px, $py = (-$py), $px }
    (Format-Number ($cx + $px)) + ' ' + (Format-Number ($cy + $py))
  }
}

$style = 'fill="#f3f3f3" stroke="black" stroke-width="3.2"'
$shapes = @('<path fill-rule="evenodd" ' + $style + ' d="' + (Get-Outline 'path3163') + ' M' + ($corners -join ' L') + ' Z"/>')
foreach ($id in 'path3198', 'path3200', 'path3185', 'path3202') {
  foreach ($m in [regex]::Matches((Get-Outline $id), 'M[^M]+')) {
    $n = @([regex]::Matches($m.Value, '\d+\.?\d*') | ForEach-Object { [double]::Parse($_.Value, $inv) })
    $xs = $(for ($i = 0; $i -lt $n.Count; $i += 2) { $n[$i] }) | Measure-Object -Minimum -Maximum
    $ys = $(for ($i = 1; $i -lt $n.Count; $i += 2) { $n[$i] }) | Measure-Object -Minimum -Maximum
    $shapes += '<circle ' + $style + ' cx="' + (Format-Number (($xs.Minimum + $xs.Maximum) / 2)) + '" cy="' + (Format-Number (($ys.Minimum + $ys.Maximum) / 2)) + '" r="22"/>'
  }
}
if ($shapes.Count -ne 13) { throw "Expected 13 shapes, got $($shapes.Count)" }
[IO.File]::WriteAllText((Join-Path $sources 'crosstoulouse.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 469.5 461.6">' + "`n" + ($shapes -join "`n") + "`n</svg>`n", (New-Object Text.UTF8Encoding $false))
"$($shapes.Count) shapes"
