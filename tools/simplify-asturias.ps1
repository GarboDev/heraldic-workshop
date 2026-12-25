# Makes sources/crossasturias.svg from the flag of Asturias from Openclipart (sources/original/crossasturias.svg).
# The flag is removed, and the cross with alpha and omega gets the same colours and line as the other originals. The shapes are not changed.
$ErrorActionPreference = 'Stop'
$x = New-Object Xml.XmlDocument; $x.XmlResolver = $null; $x.Load((Join-Path $PSScriptRoot '..\sources\original\crossasturias.svg'))
$p = foreach ($id in 'path584', 'path605', 'path606') { $n = $x.SelectSingleNode("//*[@id='$id']"); if (!$n) { throw "Missing $id" }; '<path fill="#f3f3f3" stroke="black" stroke-width="2" d="' + $n.GetAttribute('d') + '"/>' }
[IO.File]::WriteAllText([IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\sources\crossasturias.svg')), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 748.39 495.17">' + "`n" + ($p -join "`n") + "`n</svg>`n", (New-Object Text.UTF8Encoding $false))
"$($p.Count) shapes"