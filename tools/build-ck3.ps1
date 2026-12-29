# Builds js/data/ck3-emblems.js, ck3-emblems-ps.js and ck3-emblems-cat.js from the lists with the same names in tools, an installed copy of
# Crusader Kings III and installed copies of the mods "Patrum Scuta - Emblem overhaul" and "Cat's Coat of Arms". The file for a mod that is not installed is left as it is.
# Only names, numbers of colours and measurements are written. No artwork from the game or the mods is copied.
param([string]$Game = 'C:\Program Files (x86)\Steam\steamapps\common\Crusader Kings III', [string]$Mod = 'C:\Program Files (x86)\Steam\steamapps\workshop\content\1158310\3842028536', [string]$Cat = 'C:\Program Files (x86)\Steam\steamapps\workshop\content\1158310\3339393423')
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
if (-not (Test-Path (Join-Path $Game 'game\gfx\coat_of_arms'))) { throw "Crusader Kings III was not found in $Game. Use -Game to say where it is." }

# The visible part of an emblem as [left, top, right, bottom] in thousandths. Most of the game's textures are DXT5: each block of 4 x 4 pixels begins with 8 bytes of transparency. A few are uncompressed.
# Patrum Scuta's are BC7, and those from Cat's Coat of Arms are a mix. Only the transparency is unpacked, so the kinds of block without any (0-3) count as opaque.
Add-Type -TypeDefinition @'
using System; using System.IO;
public static class Ck3Box {
  static readonly int[][] Weights = { null, null, new[] { 0, 21, 43, 64 }, new[] { 0, 9, 18, 27, 37, 46, 55, 64 }, new[] { 0, 4, 9, 13, 17, 21, 26, 30, 34, 38, 43, 47, 51, 55, 60, 64 } };
  // Blocks divided in two: which pixels belong to the second part, and that part's anchor pixel (stored with one bit less)
  static readonly int[] Parts = { 0xCCCC, 0x8888, 0xEEEE, 0xECC8, 0xC880, 0xFEEC, 0xFEC8, 0xEC80, 0xC800, 0xFFEC, 0xFE80, 0xE800, 0xFFE8, 0xFF00, 0xFFF0, 0xF000, 0xF710, 0x008E, 0x7100, 0x08CE, 0x008C, 0x7310, 0x3100, 0x8CCE, 0x088C, 0x3110, 0x6666, 0x366C, 0x17E8, 0x0FF0, 0x718E, 0x399C,
    0xAAAA, 0xF0F0, 0x5A5A, 0x33CC, 0x3C3C, 0x55AA, 0x9696, 0xA55A, 0x73CE, 0x13C8, 0x324C, 0x3BDC, 0x6996, 0xC33C, 0x9966, 0x0660, 0x0272, 0x04E4, 0x4E40, 0x2720, 0xC936, 0x936C, 0x39C6, 0x639C, 0x9336, 0x9CC6, 0x817E, 0xE718, 0xCCF0, 0x0FCC, 0x7744, 0xEE22 };
  static readonly int[] Anchors = { 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 2, 8, 2, 2, 8, 8, 15, 2, 8, 2, 2, 8, 8, 2, 2, 15, 15, 6, 8, 2, 8, 15, 15, 2, 8, 2, 2, 2, 15, 15, 6, 6, 2, 6, 8, 15, 15, 2, 2, 15, 15, 15, 15, 15, 2, 2, 15 };
  static byte[] data; static int bit;
  static int Read(int n) { int v = 0; for (int i = 0; i < n; i++, bit++) v |= ((data[bit >> 3] >> (bit & 7)) & 1) << i; return v; }
  static int[] Index(int n, int second) { var r = new int[16]; for (int i = 0; i < 16; i++) r[i] = Read(i == 0 || i == second ? n - 1 : n); return r; }
  static int Mix(int a, int b, int w) { return ((64 - w) * a + w * b + 32) >> 6; }
  static int Widen(int v, int n) { v <<= 8 - n; return v | (v >> n); }
  static int[] Bc7(byte[] b, int p) {
    data = b; bit = p * 8; int mode = 0; while (mode < 8 && Read(1) == 0) mode++; var a = new int[16];
    if (mode < 4 || mode > 7) { for (int i = 0; i < 16; i++) a[i] = 255; return a; }
    if (mode < 6) { // colour and transparency are stored apart, and rot says which channel has changed places with the transparency
      int rot = Read(2), swap = mode == 4 ? Read(1) : 0, cb = mode == 4 ? 5 : 7, ab = mode == 4 ? 6 : 8; var c = new int[8]; for (int i = 0; i < 6; i++) c[i] = Widen(Read(cb), cb); for (int i = 6; i < 8; i++) c[i] = ab == 8 ? Read(8) : Widen(Read(ab), ab);
      int[] first = Index(2, -1), other = Index(mode == 4 ? 3 : 2, -1); bool useFirst = (rot == 0) == (swap == 1); int k = rot == 0 ? 6 : (rot - 1) * 2; var idx = useFirst ? first : other; var w = Weights[useFirst || mode == 5 ? 2 : 3];
      for (int i = 0; i < 16; i++) a[i] = Mix(c[k], c[k + 1], w[idx[i]]); return a;
    }
    if (mode == 6) { bit += 42; int e0 = Read(7), e1 = Read(7); e0 = e0 << 1 | Read(1); e1 = e1 << 1 | Read(1); var idx = Index(4, -1); for (int i = 0; i < 16; i++) a[i] = Mix(e0, e1, Weights[4][idx[i]]); return a; }
    int part = Read(6); bit += 60; var e = new int[4]; for (int i = 0; i < 4; i++) e[i] = Read(5); for (int i = 0; i < 4; i++) e[i] = Widen(e[i] << 1 | Read(1), 6);
    var ix = Index(2, Anchors[part]); for (int i = 0; i < 16; i++) { int s = ((Parts[part] >> i) & 1) * 2; a[i] = Mix(e[s], e[s + 1], Weights[2][ix[i]]); } return a;
  }
  public static int[] Of(string file) {
    byte[] b = File.ReadAllBytes(file); int h = BitConverter.ToInt32(b, 12), w = BitConverter.ToInt32(b, 16), p = 128, x0 = w, y0 = h, x1 = -1, y1 = -1; var a = new int[8];
    if (b[84] == 0 && BitConverter.ToInt32(b, 88) == 32) { for (int i = 0; i < w * h; i++) if (b[p + i * 4 + 3] > 110) { x0 = Math.Min(x0, i % w); y0 = Math.Min(y0, i / w); x1 = Math.Max(x1, i % w); y1 = Math.Max(y1, i / w); } }
    else if (b[84] == 'D' && b[87] == '1') { // DXT1: 8 bytes per block. If the first colour is not the larger one, index 3 is transparent
      for (int y = 0; y < h; y += 4) for (int x = 0; x < w; x += 4, p += 8) { bool holes = BitConverter.ToUInt16(b, p) <= BitConverter.ToUInt16(b, p + 2); uint q = BitConverter.ToUInt32(b, p + 4);
        for (int i = 0; i < 16; i++) if (!holes || ((q >> (2 * i)) & 3) != 3) { int X = x + i % 4, Y = y + i / 4; x0 = Math.Min(x0, X); y0 = Math.Min(y0, Y); x1 = Math.Max(x1, X); y1 = Math.Max(y1, Y); } }
    }
    else if (b[84] == 'D' && b[85] == 'X' && b[86] == '1' && b[87] == '0') { // DX10: the format is in an extra header
      int format = BitConverter.ToInt32(b, 128); if (format != 98 && format != 99) return null; p = 148;
      for (int y = 0; y < h; y += 4) for (int x = 0; x < w; x += 4, p += 16) { var q = Bc7(b, p); for (int i = 0; i < 16; i++) if (q[i] > 110) { int X = x + i % 4, Y = y + i / 4; x0 = Math.Min(x0, X); y0 = Math.Min(y0, Y); x1 = Math.Max(x1, X); y1 = Math.Max(y1, Y); } }
    }
    else if (b[84] != 'D' || b[87] != '5') return null;
    else
    for (int y = 0; y < h; y += 4) for (int x = 0; x < w; x += 4, p += 16) {
      a[0] = b[p]; a[1] = b[p + 1]; ulong bits = 0; for (int i = 0; i < 6; i++) bits |= (ulong)b[p + 2 + i] << (8 * i);
      if (a[0] > a[1]) for (int i = 1; i < 7; i++) a[i + 1] = ((7 - i) * a[0] + i * a[1]) / 7; else { for (int i = 1; i < 5; i++) a[i + 1] = ((5 - i) * a[0] + i * a[1]) / 5; a[6] = 0; a[7] = 255; }
      for (int i = 0; i < 16; i++) if (a[(int)((bits >> (3 * i)) & 7)] > 110) { int X = x + i % 4, Y = y + i / 4; x0 = Math.Min(x0, X); y0 = Math.Min(y0, Y); x1 = Math.Max(x1, X); y1 = Math.Max(y1, Y); }
    }
    return x1 < 0 ? null : new[] { x0 * 1000 / w, y0 * 1000 / h, (x1 + 1) * 1000 / w, (y1 + 1) * 1000 / h };
  }
}
'@

# from: the list in tools, prefix: what the file names begin with, mark: what the names get in our file, so the two sets can be used together
function Build-List([string]$From, [string]$Dir, [string]$Colours, [string]$Prefix, [string]$Mark, [string]$Out, [string]$About, [string]$Name) {
  $list = [IO.File]::ReadAllText((Join-Path $Dir "colored_emblems\$Colours")); $rows = @(); $map = @(); $seen = @{}
  foreach ($line in [IO.File]::ReadAllLines((Join-Path $PSScriptRoot "$From.txt"))) {
    if ($line -notmatch '^(\w+)(!?):\s*(.+)$') { continue }
    $emblem = $Matches[1]; $swap = $Matches[2]; $ids = $Matches[3]; $pattern = $Mark -and $emblem.StartsWith('pattern_')
    $file = Join-Path $Dir "$(if ($pattern) { 'patterns' } else { 'colored_emblems' })\$Prefix$emblem.dds"
    if (-not (Test-Path $file)) { throw "There is no emblem called $Prefix$emblem.dds" }
    $box = if ($pattern) { 0, 0, 1000, 1000 } else { [Ck3Box]::Of($file) }; if (-not $box) { throw "$Prefix$emblem.dds could not be measured" }
    $m = [regex]::Match($list, "(?m)^\s*$Prefix$emblem\.dds\s*=\s*\{[^}]*?colors\s*=\s*(\d)"); $n = if ($m.Success) { $m.Groups[1].Value } else { 3 }
    $rows += "  $Mark${emblem}: [$n, $($box -join ', ')$(if ($swap) { ', 1' })]"
    foreach ($id in ($ids -split '\s+' | Where-Object { $_ -and $_ -ne '-' })) {
      $key, $over = $id.TrimStart('~', '*') -split '\+'; $key, $turn = $key -split '@'; $mirror = $key.EndsWith('^'); $key = $key.TrimEnd('^'); if ($seen[$key]) { throw "$key is listed twice" }; $seen[$key] = 1
      $map += "${key}: '$($id -replace '[^~*].*$')$Mark$emblem$(if ($mirror) { '^' })$(if ($turn) { "@$turn" })$(if ($over) { "+$Mark$over" })'"
    }
  }
  $js = @"
// Built by tools/build-ck3.ps1. Do not edit by hand; change tools/$From.txt instead.
// $About
window.H = window.H || {};
// name: [number of colours, visible part in thousandths of the texture: left, top, right, bottom, 1 if the first two colours are swapped]
H.${Name}Emblems = {
$($rows -join ",`n")
};
// Our charge: the emblem. "~" marks a rough match, "@" how many degrees clockwise it must be turned, "+" a second emblem on top, "^" that it is mirrored, "*" that it is better than the one in Patrum Scuta
H.${Name}Charges = {
  $($map -join ', ')
};
"@
  [IO.File]::WriteAllText((Join-Path $root "js\data\$Out.js"), ($js -replace "`r`n", "`n") + "`n", (New-Object Text.UTF8Encoding $false))
  "${Out}: $($rows.Count) emblems and $($map.Count) charges written."
}

Build-List 'ck3-emblems' (Join-Path $Game 'game\gfx\coat_of_arms') '50_coa_designer_emblems.txt' 'ce_' '' 'ck3-emblems' 'The emblems in Crusader Kings III that the export in js/ck3.js can use. The drawings themselves are in the game.' 'ck3'
if (Test-Path $Mod) { Build-List 'ck3-emblems-ps' (Join-Path $Mod 'gfx\coat_of_arms') '51_ps_coa_designer_emblems.txt' 'ps_' 'ps_' 'ck3-emblems-ps' 'The emblems in the mod "Patrum Scuta - Emblem overhaul" that the export in js/ck3.js can use. The drawings themselves are in the mod.' 'ck3Ps' }
else { "Patrum Scuta was not found in $Mod, so js/data/ck3-emblems-ps.js was left as it is. Use -Mod to say where it is." }
if (Test-Path $Cat) { Build-List 'ck3-emblems-cat' (Join-Path $Cat 'gfx\coat_of_arms') 'cat_coa_designer_emblems.txt' 'cat_' 'cat_' 'ck3-emblems-cat' 'The emblems in the mod "Cat''s Coat of Arms" that the export in js/ck3.js can use. The drawings themselves are in the mod.' 'ck3Cat' }
else { "Cat's Coat of Arms was not found in $Cat, so js/data/ck3-emblems-cat.js was left as it is. Use -Cat to say where it is." }
