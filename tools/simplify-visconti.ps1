# Makes sources/biscione.svg from sources/original/biscione.svg: the child in the serpent's mouth gets the detail colour, so it can be coloured separately.
# The shapes themselves are not changed. The child is the first two filled shapes, the body and the head.
$ErrorActionPreference = 'Stop'
$dir = Join-Path $PSScriptRoot '..\sources'; $utf8 = New-Object Text.UTF8Encoding $false
$t = [IO.File]::ReadAllText((Join-Path $dir 'original\biscione.svg'), $utf8)
$t = ([regex]'fill="#f[35]f[35]f[35]"').Replace($t, 'fill="#ccc"', 2)
if ([regex]::Matches($t, 'fill="#ccc"').Count -ne 2) { throw 'The original does not look as expected' }
[IO.File]::WriteAllText((Join-Path $dir 'biscione.svg'), $t, $utf8)
