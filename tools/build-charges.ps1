# Builds js/data/charges-art.js and js/data/credits.js from the originals in sources/ and the list in charges.tsv.
# Only simple shapes are included: scripts, images, text and references in the originals are not read.
param(
  [string]$Source = (Join-Path $PSScriptRoot '..\sources'),
  [string]$List = (Join-Path $PSScriptRoot 'charges.tsv'),
  [string]$OutDir = (Join-Path $PSScriptRoot '..\js\data')
)
$ErrorActionPreference = 'Stop'
$utf8 = New-Object Text.UTF8Encoding $false

Add-Type -ReferencedAssemblies System.Xml, System.Drawing -TypeDefinition @'
using System; using System.Collections.Generic; using System.Globalization; using System.IO; using System.Text; using System.Text.RegularExpressions; using System.Xml;
public class Charge {
  class Sh { public List<object[]> P = new List<object[]>(); public string Fill, Stroke; public double W; public string Key; }
  static CultureInfo I = CultureInfo.InvariantCulture;
  static double N(XmlElement e, string a) { var v = e.GetAttribute(a); return v == "" ? 0 : double.Parse(v, I); }
  static string Paint(string c, bool accents) {
    switch (c) {
      case "": case "none": return null;
      case "#f3f3f3": case "#f5f5f5": case "white": return "{F}";
      case "black": case "#231f20": case "#383838": return "{L}";
      case "#e1e1e1": case "#ccc": case "#999": case "#f2de00": return accents ? "{A}" : "{F}";
    }
    // Greys from scanned drawings: dark is line, light is fill.
    if (Regex.IsMatch(c, "^#[0-9a-fA-F]{3}$")) c = "#" + c[1] + c[1] + c[2] + c[2] + c[3] + c[3];
    if (Regex.IsMatch(c, "^#[0-9a-fA-F]{6}$")) { int r = Hex(c, 1), g = Hex(c, 3), b = Hex(c, 5), hi = Math.Max(r, Math.Max(g, b)), lo = Math.Min(r, Math.Min(g, b)); if (hi - lo < 8 || hi < 48 || lo > 208) return hi < 128 ? "{L}" : "{F}"; }
    throw new Exception("Unknown colour: " + c);
  }
  static int Hex(string c, int i) { return int.Parse(c.Substring(i, 2), NumberStyles.HexNumber); }
  static void Add(Sh s, char c, params double[] v) { s.P.Add(new object[] { c, v }); }
  static void Ellipse(Sh s, double x, double y, double a, double b) {
    double k = 0.5522848;
    Add(s, 'M', x + a, y); Add(s, 'C', x + a, y + b * k, x + a * k, y + b, x, y + b); Add(s, 'C', x - a * k, y + b, x - a, y + b * k, x - a, y);
    Add(s, 'C', x - a, y - b * k, x - a * k, y - b, x, y - b); Add(s, 'C', x + a * k, y - b, x + a, y - b * k, x + a, y); Add(s, 'Z');
  }
  static void Path(Sh s, string d) {
    double x = 0, y = 0, sx = 0, sy = 0, hx = 0, hy = 0; char last = ' ';
    foreach (Match m in Regex.Matches(d, @"([A-DF-Za-df-z])([^A-DF-Za-df-z]*)")) {
      char c = m.Groups[1].Value[0], u = char.ToUpper(c); bool rel = c != u; var v = new List<double>();
      foreach (Match n in Regex.Matches(m.Groups[2].Value, @"[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?")) v.Add(double.Parse(n.Value, I));
      int need = u == 'M' || u == 'L' ? 2 : u == 'C' ? 6 : u == 'S' ? 4 : u == 'H' || u == 'V' ? 1 : u == 'Z' ? 0 : -1;
      if (need < 0 || (need == 0 ? v.Count != 0 : v.Count == 0 || v.Count % need != 0)) throw new Exception("Unexpected path command: " + m.Value.Substring(0, Math.Min(60, m.Value.Length)));
      if (need == 0) { Add(s, 'Z'); x = sx; y = sy; last = 'Z'; continue; }
      for (int i = 0; i < v.Count; i += need) {
        var q = v.GetRange(i, need).ToArray(); if (last == 'Z' && u != 'M') Add(s, 'M', x, y);
        if (rel) for (int j = 0; j < need; j++) q[j] += u == 'V' || u != 'H' && j % 2 == 1 ? y : x;
        if (u == 'H') q = new[] { q[0], y }; else if (u == 'V') q = new[] { x, q[0] };
        else if (u == 'S') { bool g = last == 'C'; q = new[] { g ? 2 * x - hx : x, g ? 2 * y - hy : y, q[0], q[1], q[2], q[3] }; }
        char o = u == 'M' && i == 0 ? 'M' : q.Length == 6 ? 'C' : 'L'; Add(s, o, q);
        x = q[q.Length - 2]; y = q[q.Length - 1]; if (o == 'M') { sx = x; sy = y; } if (o == 'C') { hx = q[2]; hy = q[3]; } last = o;
      }
    }
  }
  // Some files mark holes with the evenodd rule. Here every other nested subpath is reversed instead, so ordinary filling gives the same picture.
  static bool Rule(XmlElement e, bool inherited) { var m = Regex.Match(e.GetAttribute("fill-rule") + ";" + e.GetAttribute("style"), @"^(evenodd|nonzero);|fill-rule\s*:\s*(evenodd|nonzero)"); return m.Success ? m.Value.Contains("evenodd") : inherited; }
  static void EvenOdd(Sh s) {
    var subs = new List<List<object[]>>(); foreach (var p in s.P) { if ((char)p[0] == 'M') subs.Add(new List<object[]>()); subs[subs.Count - 1].Add(p); }
    var polys = new List<List<double[]>>();
    foreach (var u in subs) { var g = new List<double[]>(); double cx = 0, cy = 0; foreach (var p in u) { var v = (double[])p[1]; char c = (char)p[0]; if (c == 'Z') continue;
        if (c == 'C') for (int i = 1; i <= 8; i++) { double t = i / 8.0, w = 1 - t; g.Add(new[] { w * w * w * cx + 3 * w * w * t * v[0] + 3 * w * t * t * v[2] + t * t * t * v[4], w * w * w * cy + 3 * w * w * t * v[1] + 3 * w * t * t * v[3] + t * t * t * v[5] }); } else g.Add(v);
        cx = v[v.Length - 2]; cy = v[v.Length - 1]; } polys.Add(g); }
    var res = new List<object[]>();
    for (int a = 0; a < subs.Count; a++) { int depth = 0; double area = 0; var q = polys[a]; double x = q[0][0], y = q[0][1];
      for (int i = 0, j = q.Count - 1; i < q.Count; j = i++) area += q[j][0] * q[i][1] - q[i][0] * q[j][1];
      for (int c = 0; c < subs.Count; c++) { if (c == a) continue; var r = polys[c]; bool inside = false; for (int i = 0, j = r.Count - 1; i < r.Count; j = i++) if (r[i][1] > y != r[j][1] > y && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) inside = !inside; if (inside) depth++; }
      if (area > 0 == (depth % 2 == 0)) { res.AddRange(subs[a]); continue; }
      var ends = new List<double[]>(); foreach (var p in subs[a]) if ((char)p[0] != 'Z') { var v = (double[])p[1]; ends.Add(new[] { v[v.Length - 2], v[v.Length - 1] }); }
      res.Add(new object[] { 'M', ends[ends.Count - 1] });
      for (int i = ends.Count - 1; i > 0; i--) { var v = (double[])subs[a][i][1]; res.Add(v.Length == 6 ? new object[] { 'C', new[] { v[2], v[3], v[0], v[1], ends[i - 1][0], ends[i - 1][1] } } : new object[] { 'L', ends[i - 1] }); }
      res.Add(new object[] { 'Z', new double[0] }); }
    s.P = res;
  }
  static void Walk(XmlNode n, List<Sh> o, bool acc, bool eo) {
    foreach (XmlNode c in n.ChildNodes) {
      var e = c as XmlElement; if (e == null || e.LocalName == "defs" || e.LocalName == "title" || e.LocalName == "image" || e.LocalName == "use") continue;
      if (e.HasAttribute("transform")) throw new Exception("Transformation is not supported");
      if (e.LocalName == "g") { Walk(e, o, acc, Rule(e, eo)); continue; }
      var s = new Sh { Fill = Paint(e.GetAttribute("fill"), acc), Stroke = Paint(e.GetAttribute("stroke"), acc), W = e.HasAttribute("stroke-width") ? N(e, "stroke-width") : 1 };
      switch (e.LocalName) {
        case "path": Path(s, e.GetAttribute("d")); if (Rule(e, eo) && s.P.Count > 0) EvenOdd(s); break;
        case "circle": Ellipse(s, N(e, "cx"), N(e, "cy"), N(e, "r"), N(e, "r")); break;
        case "ellipse": Ellipse(s, N(e, "cx"), N(e, "cy"), N(e, "rx"), N(e, "ry")); break;
        case "rect": { double x = N(e, "x"), y = N(e, "y"), w = N(e, "width"), h = N(e, "height"); Add(s, 'M', x, y); Add(s, 'L', x + w, y); Add(s, 'L', x + w, y + h); Add(s, 'L', x, y + h); Add(s, 'Z'); break; }
        case "line": Add(s, 'M', N(e, "x1"), N(e, "y1")); Add(s, 'L', N(e, "x2"), N(e, "y2")); break;
        default: continue;
      }
      if (s.Fill == null && s.Stroke == null || s.P.Count < 2) continue;
      var sb = new StringBuilder(); foreach (var p in s.P) { sb.Append((char)p[0]); foreach (var q in (double[])p[1]) sb.Append(q.ToString(I)).Append(' '); } s.Key = sb.ToString();
      // The originals draw fill and line as two identical shapes; merge them into one.
      if (o.Count > 0 && o[o.Count - 1].Key == s.Key && o[o.Count - 1].Stroke == null && s.Fill == null) { o[o.Count - 1].Stroke = s.Stroke; o[o.Count - 1].W = s.W; } else o.Add(s);
    }
  }
  static void Box(List<Sh> o, double[] b) {
    foreach (var s in o) { double r = s.Stroke != null ? s.W / 2 : 0, cx = 0, cy = 0;
      foreach (var p in s.P) { var v = (double[])p[1]; char c = (char)p[0]; if (c == 'Z') continue;
        int steps = c == 'C' ? 12 : 1;
        for (int i = 1; i <= steps; i++) { double t = i / (double)steps, u = 1 - t, x, y;
          if (c == 'C') { x = u * u * u * cx + 3 * u * u * t * v[0] + 3 * u * t * t * v[2] + t * t * t * v[4]; y = u * u * u * cy + 3 * u * u * t * v[1] + 3 * u * t * t * v[3] + t * t * t * v[5]; } else { x = v[0]; y = v[1]; }
          b[0] = Math.Min(b[0], x - r); b[1] = Math.Min(b[1], y - r); b[2] = Math.Max(b[2], x + r); b[3] = Math.Max(b[3], y + r); }
        cx = v[v.Length - 2]; cy = v[v.Length - 1]; } }
  }
  static string D(Sh s, double x0, double y0, double k) {
    var sb = new StringBuilder(); int X = 0, Y = 0, sx = 0, sy = 0; char last = ' ';
    foreach (var p in s.P) { char c = (char)p[0]; var v = (double[])p[1];
      if (c == 'Z') { sb.Append('z'); X = sx; Y = sy; last = 'z'; continue; }
      var q = new int[v.Length]; for (int i = 0; i < v.Length; i++) q[i] = (int)Math.Round((v[i] - (i % 2 == 0 ? x0 : y0)) * k);
      int ex = q[q.Length - 2], ey = q[q.Length - 1];
      if (c == 'M') { sb.Append('M').Append(ex).Append(' ').Append(ey); sx = ex; sy = ey; last = 'M'; }
      else { bool zero = true; for (int i = 0; i < q.Length; i++) { q[i] -= i % 2 == 0 ? X : Y; if (q[i] != 0) zero = false; }
        if (zero) continue; char l = c == 'C' ? 'c' : 'l'; if (l != last) sb.Append(l);
        for (int i = 0; i < q.Length; i++) { if ((i > 0 || l == last) && q[i] >= 0) sb.Append(' '); sb.Append(q[i]); } last = l; }
      X = ex; Y = ey; }
    return sb.ToString();
  }
  // Removes dust from the scan: loose specks outside the charge and dots too small to be seen as lines.
  // The details column: 1 = detail colour, t = solid fill under the line (the original has gaps between them), p = stricter limit for loose dots.
  public static int Removed; static int Limit = 40;
  static void Clean(List<Sh> o) {
    var b = new[] { 1e9, 1e9, -1e9, -1e9 }; Box(o, b); double k = 1000 / Math.Max(b[2] - b[0], b[3] - b[1]);
    int w = (int)((b[2] - b[0]) * k) + 5, h = (int)((b[3] - b[1]) * k) + 5; var on = new bool[w * h];
    using (var bmp = new System.Drawing.Bitmap(w, h)) {
      using (var g = System.Drawing.Graphics.FromImage(bmp)) { g.SmoothingMode = System.Drawing.Drawing2D.SmoothingMode.AntiAlias;
        foreach (var s in o) using (var gp = new System.Drawing.Drawing2D.GraphicsPath(System.Drawing.Drawing2D.FillMode.Winding)) {
          float cx = 0, cy = 0; foreach (var p in s.P) { char c = (char)p[0]; var v = (double[])p[1]; if (c == 'Z') { gp.CloseFigure(); continue; }
            var q = new float[v.Length]; for (int i = 0; i < v.Length; i++) q[i] = (float)((v[i] - b[i % 2]) * k + 2);
            if (c == 'M') gp.StartFigure(); else if (c == 'L') gp.AddLine(cx, cy, q[0], q[1]); else gp.AddBezier(cx, cy, q[0], q[1], q[2], q[3], q[4], q[5]);
            cx = q[q.Length - 2]; cy = q[q.Length - 1]; }
          if (s.Fill != null) g.FillPath(System.Drawing.Brushes.Black, gp);
          if (s.Stroke != null) using (var pen = new System.Drawing.Pen(System.Drawing.Color.Black, (float)(s.W * k))) g.DrawPath(pen, gp); } }
      var bd = bmp.LockBits(new System.Drawing.Rectangle(0, 0, w, h), System.Drawing.Imaging.ImageLockMode.ReadOnly, System.Drawing.Imaging.PixelFormat.Format32bppArgb);
      var px = new int[w * h]; System.Runtime.InteropServices.Marshal.Copy(bd.Scan0, px, 0, px.Length); bmp.UnlockBits(bd); for (int i = 0; i < px.Length; i++) on[i] = ((px[i] >> 24) & 255) > Limit; }
    var loose = new List<int[]>(); var st = new Stack<int>();
    for (int a = 0; a < on.Length; a++) { if (!on[a]) continue; on[a] = false; st.Push(a); int n = 0, x0 = w, y0 = h, x1 = 0, y1 = 0;
      while (st.Count > 0) { int c = st.Pop(), x = c % w, y = c / w; n++; x0 = Math.Min(x0, x); x1 = Math.Max(x1, x); y0 = Math.Min(y0, y); y1 = Math.Max(y1, y);
        for (int dy = -1; dy <= 1; dy++) for (int dx = -1; dx <= 1; dx++) { int X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < w && Y < h && on[Y * w + X]) { on[Y * w + X] = false; st.Push(Y * w + X); } } }
      if (n < 300) loose.Add(new[] { x0 - 2, y0 - 2, x1 + 2, y1 + 2 }); }
    foreach (var s in o) { var keep = new List<object[]>(); var sub = new Sh { Stroke = s.Stroke, W = s.W };
      for (int i = 0; i <= s.P.Count; i++) {
        if (i == s.P.Count || (char)s.P[i][0] == 'M') { if (sub.P.Count > 0) { var q = new[] { 1e9, 1e9, -1e9, -1e9 }; Box(new List<Sh> { sub }, q); for (int j = 0; j < 4; j++) q[j] = (q[j] - b[j % 2]) * k + 2;
            bool drop = s.Stroke == null && Math.Max(q[2] - q[0], q[3] - q[1]) < 4.5 || loose.Exists(z => q[0] >= z[0] && q[1] >= z[1] && q[2] <= z[2] && q[3] <= z[3]);
            if (drop) Removed++; else keep.AddRange(sub.P); } sub.P = new List<object[]>(); }
        if (i < s.P.Count) sub.P.Add(s.P[i]); }
      s.P = keep; }
    o.RemoveAll(s => s.P.Count == 0);
  }
  // Removes flat lines without area, which would otherwise become visible when the fill gets an edge.
  static void Flat(Sh s, double min) { var keep = new List<object[]>(); var sub = new Sh(); for (int i = 0; i <= s.P.Count; i++) { if (i == s.P.Count || (char)s.P[i][0] == 'M') { if (sub.P.Count > 0) { var q = new[] { 1e9, 1e9, -1e9, -1e9 }; Box(new List<Sh> { sub }, q); if (Math.Min(q[2] - q[0], q[3] - q[1]) >= min) keep.AddRange(sub.P); } sub.P = new List<object[]>(); } if (i < s.P.Count) sub.P.Add(s.P[i]); } s.P = keep; }
  public static string[] Convert(string file, string opt) {
    bool accents = opt == "1", seal = opt.Contains("t"); Limit = opt.Contains("p") ? 128 : 40;
    var set = new XmlReaderSettings { DtdProcessing = DtdProcessing.Ignore, XmlResolver = null }; var doc = new XmlDocument { XmlResolver = null };
    using (var r = XmlReader.Create(file, set)) doc.Load(r);
    var o = new List<Sh>(); Walk(doc.DocumentElement, o, accents, Rule(doc.DocumentElement, false));
    // Some originals have leftovers outside the edge of the picture. Subpaths centred outside it are hidden in the original and are left out.
    var vb = Array.ConvertAll((doc.DocumentElement.HasAttribute("viewBox") ? doc.DocumentElement.GetAttribute("viewBox") : "0 0 " + doc.DocumentElement.GetAttribute("width").Replace("px", "") + " " + doc.DocumentElement.GetAttribute("height").Replace("px", "")).Split(new[] { ' ', ',' }, StringSplitOptions.RemoveEmptyEntries), q => double.Parse(q, I));
    foreach (var s in o) { var keep = new List<object[]>(); var sub = new Sh { Stroke = s.Stroke, W = s.W };
      for (int i = 0; i <= s.P.Count; i++) {
        if (i == s.P.Count || (char)s.P[i][0] == 'M') { var q = new[] { 1e9, 1e9, -1e9, -1e9 }; Box(new List<Sh> { sub }, q); if (sub.P.Count > 1 && (q[0] + q[2]) / 2 < vb[0] + vb[2] && (q[0] + q[2]) / 2 > vb[0] && (q[1] + q[3]) / 2 < vb[1] + vb[3] && (q[1] + q[3]) / 2 > vb[1]) keep.AddRange(sub.P); sub.P = new List<object[]>(); }
        if (i < s.P.Count) sub.P.Add(s.P[i]); }
      s.P = keep; }
    o.RemoveAll(s => s.P.Count == 0);
    Clean(o);
    if (o.Count == 0) throw new Exception("No shapes");
    var b = new[] { 1e9, 1e9, -1e9, -1e9 }; Box(o, b); double k = 1000 / Math.Max(b[2] - b[0], b[3] - b[1]);
    var sb = new StringBuilder(); string open = null;
    if (opt.Contains("p")) foreach (var s in o) if (s.Stroke == null) Flat(s, 1.5 / k);
    if (seal) { var fills = o.FindAll(s => s.Fill == "{F}" && s.Stroke == null); o.RemoveAll(s => fills.Contains(s)); foreach (var s in fills) { Flat(s, 1.5 / k); s.Stroke = "{F}"; s.W = 3 / k; } o.InsertRange(0, fills); }
    foreach (var s in o) { string d = D(s, b[0], b[1], k); if (d.Length < 6) continue;
      string g = (s.Fill != null ? " fill=\"" + s.Fill + "\"" : " fill=\"none\"") + (s.Stroke != null ? " stroke=\"" + s.Stroke + "\" stroke-width=\"{W" + Math.Max(1, (int)Math.Round(s.W * k)) + "}\"" : "");
      if (g != open) { if (open != null) sb.Append("</g>"); sb.Append("<g").Append(g).Append('>'); open = g; }
      sb.Append("<path d=\"").Append(d).Append("\"/>"); }
    sb.Append("</g>");
    return new[] { ((int)Math.Round((b[2] - b[0]) * k)).ToString(), ((int)Math.Round((b[3] - b[1]) * k)).ToString(), sb.ToString() };
  }
}
'@

$js = { param($s) '"' + ($s -replace '\\', '\\' -replace '"', '\"') + '"' }
$art = New-Object Collections.ArrayList; $cred = New-Object Collections.ArrayList
foreach ($r in (Import-Csv $List -Delimiter "`t" -Encoding UTF8)) {
  try { $a = [Charge]::Convert((Resolve-Path (Join-Path $Source "$($r.id).svg")).Path, $r.details) } catch { throw "$($r.id): $($_.Exception.InnerException.Message) $($_.Exception.Message)" }
  [void]$art.Add("$($r.id):{w:$($a[0]),h:$($a[1]),s:'$($a[2])'}")
  [void]$cred.Add("  { id: $(& $js $r.id), name: $(& $js $r.name), page: $(& $js $(if ($r.page -like 'https://*') { $r.page } else { 'https://heraldicart.org/' + $r.page })), source: $(& $js $r.source), artist: $(& $js $r.artist), license: $(& $js $r.license) }")
}
$creditJs = @"
H.licenseUrl = 'https://creativecommons.org/licenses/by-sa/4.0/';
// Link to a CC licence from its name, e.g. CC BY 4.0
H.licenseLink = l => { const m = /^CC (BY(?:-SA)?) ([\d.]+)$/.exec(l); return m ? 'https://creativecommons.org/licenses/' + m[1].toLowerCase() + '/' + m[2] + '/' : ''; };
// Credits for the charges used in a design. Empty if there are none.
H.creditText = function (d) {
  const crest = H.model.crestOf(d), ids = [...new Set(H.model.keys(d).flatMap(k => H.model.at(d, k).charges.map(x => x.id)).concat(crest ? ['helm', crest.id] : []))], cs = H.credits.filter(c => ids.includes(c.id));
  if (!cs.length) return '';
  const uniq = f => [...new Set(cs.map(f).filter(Boolean))], urls = uniq(c => H.licenseLink(c.license));
  return H.T('Figurer: ', 'Charges: ') + cs.map(c => c.name + H.T(' af ', ' by ') + H.trCredit(c.artist) + ' (' + H.trCredit(c.source) + ', ' + c.license + ')').join('; ') + '. Via ' + uniq(c => c.page.includes('wikimedia.org') ? 'Wikimedia Commons' : c.page.includes('openclipart.org') ? 'Openclipart' : c.page.includes('freesvg.org') ? 'Free SVG' : 'heraldicart.org').join(H.T(' og ', ' and ')) + H.T(', ændret.', ', modified.') + (urls.length ? H.T(' Licens: ', ' Licence: ') + urls.join(H.T(' og ', ' and ')) : '');
};
"@.Replace("`r", '') + "`n"
$head = '// Built by tools/build-charges.ps1. Do not edit by hand. Authors and licences: see credits.js.'
[IO.File]::WriteAllText((Join-Path $OutDir 'charges-art.js'), "$head`nwindow.H = window.H || {};`nH.chargeArt = {`n$($art -join ",`n")`n};`n", $utf8)
[IO.File]::WriteAllText((Join-Path $OutDir 'credits.js'), "// Built by tools/build-charges.ps1. Do not edit by hand.`nwindow.H = window.H || {};`nH.credits = [`n$($cred -join ",`n")`n];`n$creditJs", $utf8)
"$($art.Count) charges, $([Charge]::Removed) specks removed, $([int]((Get-Item (Join-Path $OutDir 'charges-art.js')).Length / 1KB)) KB"
