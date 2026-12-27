# Run this after changing a file in js or css, before committing.
# Gives every script and style sheet in index.html a version made from its contents, e.g. js/ui.js?v=1a2b3c4d.
# Browsers may reuse a file for 10 minutes. With a new version they fetch it at once, so visitors never get a mix of old and new files.
# tools\tests.html checks that the versions are right.
$root = Split-Path $PSScriptRoot
$index = Join-Path $root 'index.html'
$utf8 = New-Object Text.UTF8Encoding $false
$sha = [Security.Cryptography.SHA256]::Create()
$old = [IO.File]::ReadAllText($index, $utf8)
$new = [regex]::Replace($old, '(?<=(?:src|href)=")((?:js|css)/[^"?]+)(?:\?v=\w*)?(?=")', {
  param($m)
  $file = $m.Groups[1].Value
  $hash = [BitConverter]::ToString($sha.ComputeHash([IO.File]::ReadAllBytes((Join-Path $root $file)))).Replace('-', '').Substring(0, 8).ToLower()
  "${file}?v=$hash"
})
if ($new -eq $old) { 'All versions were already right.' } else { [IO.File]::WriteAllText($index, $new, $utf8); 'index.html has been updated.' }
