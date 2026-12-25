# Called by START HERE.cmd. Offers a desktop shortcut the first time, then opens the program.
# The answer is remembered in the user's own profile, not in the folder. Otherwise someone who receives a copy of the folder would never be asked.
# The parameters are only used for testing.
param([string]$Desktop = [Environment]::GetFolderPath('Desktop'), [string]$State = (Join-Path $env:LOCALAPPDATA 'HeraldicWorkshop'), [string]$Answer, [switch]$NoOpen)
$root = Split-Path $PSScriptRoot
$index = Join-Path $root 'index.html'
$name = 'Heraldic Workshop'
$asked = Join-Path $State 'shortcut-asked.txt'

function Show-Box([string]$text, [string]$buttons, [string]$icon) {
  if (-not ('Start.Dpi' -as [type])) { Add-Type -Namespace Start -Name Dpi -MemberDefinition '[DllImport("user32.dll")] public static extern bool SetProcessDPIAware();' }
  [void][Start.Dpi]::SetProcessDPIAware() # otherwise the windows are blurred on scaled displays
  Add-Type -AssemblyName System.Windows.Forms
  [Windows.Forms.Application]::EnableVisualStyles()
  $top = New-Object Windows.Forms.Form -Property @{ TopMost = $true } # so the question is not hidden behind the folder
  try { [string][Windows.Forms.MessageBox]::Show($top, $text, $name, $buttons, $icon) } finally { $top.Dispose() }
}

try {
  $shell = New-Object -ComObject WScript.Shell
  # A shortcut to this program may already exist under another name
  $have = @(Get-ChildItem -LiteralPath $Desktop -Filter *.lnk | Where-Object { $shell.CreateShortcut($_.FullName).TargetPath -eq $index }).Count
  if (-not $have -and -not (Test-Path -LiteralPath $asked)) {
    if (-not $Answer) { $Answer = Show-Box "Would you like a desktop shortcut to $name?`n`nThen you can start the program from there next time." 'YesNo' 'Question' }
    New-Item -ItemType Directory -Force $State | Out-Null
    Set-Content -LiteralPath $asked -Value $Answer
    if ($Answer -eq 'Yes') {
      $s = $shell.CreateShortcut((Join-Path $Desktop "$name.lnk"))
      $s.TargetPath = $index; $s.WorkingDirectory = $root
      $s.IconLocation = (Join-Path $root 'tools\icon.ico') + ',0'; $s.Save()
    }
  }
} catch {
  try { [void](Show-Box 'The shortcut could not be created. The program will open anyway.' 'OK' 'Information') } catch { }
}
if (-not $NoOpen) { Start-Process $index }
