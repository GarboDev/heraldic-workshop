# Small local server for testing. Localhost only, and only files in the project folder.
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path.TrimEnd('\') + '\'
$types = @{ '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.svg' = 'image/svg+xml'; '.tsv' = 'text/plain; charset=utf-8'; '.json' = 'application/json; charset=utf-8' }
$l = New-Object System.Net.HttpListener
$l.Prefixes.Add('http://localhost:8124/')
$l.Start()
Write-Output 'Ready at http://localhost:8124/'
while ($l.IsListening) {
  $c = $l.GetContext()
  try {
    $rel = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath).TrimStart('/')
    if (-not $rel) { $rel = 'index.html' }
    $p = [IO.Path]::GetFullPath((Join-Path $root $rel))
    $ext = [IO.Path]::GetExtension($p)
    if ($p.StartsWith($root) -and $types.ContainsKey($ext) -and (Test-Path -LiteralPath $p -PathType Leaf)) {
      $b = [IO.File]::ReadAllBytes($p)
      $c.Response.ContentType = $types[$ext]
      $c.Response.Headers.Add('Cache-Control', 'no-store')
      $c.Response.OutputStream.Write($b, 0, $b.Length)
    } else { $c.Response.StatusCode = 404 }
  } catch { } finally { $c.Response.Close() }
}
