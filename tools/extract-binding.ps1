# =============================================================================
#  EXTRACT-BINDING.PS1  —  turns the notebook photo into the site's binding art
# -----------------------------------------------------------------------------
#  Reads  : assets/spiral notebook.png        (the original upload, never modified)
#  Writes : assets/notebook/binding-strip.png (the whole recoloured column)
#           assets/notebook/ring-tile.png     (one ring, the piece that repeats)
#
#  Run it from the project folder:
#
#      powershell -ExecutionPolicy Bypass -File tools/extract-binding.ps1
#
#  This is a one-off utility. Nothing on the website runs it, and the site does
#  not need it to work — it exists so the two PNGs above can be regenerated if
#  the photo is ever replaced or the brand colour changes.
#
#  WHY POWERSHELL: this machine has no Python, no ImageMagick and no WebP
#  encoder. System.Drawing ships with Windows and reads the alpha channel
#  natively, so it is the only image tool here that can do the job.
#
#  WHAT IT DOES, in three steps:
#
#   1. CROP to the binding column. Only the left edge of the photo is useful.
#      The ruled lines and the body of the page are thrown away — the site
#      draws its own page and deliberately has no ruled lines.
#
#   2. KEY OUT THE PAPER. Everything that is not wire becomes transparent, so
#      the ring can be laid over the site's own page and its own cover and let
#      both show through. The test is the DARKEST channel, not brightness:
#      paper is pale in all three channels even where the red cover bounces
#      colour onto it, while the metal always keeps one channel deep because
#      it is a saturated red object. Measured on this photo the two never
#      overlap.
#
#   3. ROTATE THE HUE from red to the brand orange. Only the hue moves.
#      Saturation and lightness are left exactly as photographed, which is
#      what preserves the highlights and the shadows that make the wire look
#      round. Recolouring by any method that touches lightness flattens it.
# =============================================================================

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$root    = Split-Path -Parent $PSScriptRoot
$srcPath = Join-Path $root 'assets\spiral notebook.png'
$outDir  = Join-Path $root 'assets\notebook'

if (-not (Test-Path $srcPath)) { throw "Cannot find the original photo at: $srcPath" }
if (-not (Test-Path $outDir))  { New-Item -ItemType Directory -Path $outDir | Out-Null }

# --- the numbers, all measured off the photo rather than guessed -------------
# The binding column. x=6 is chosen so that the photo's own paper edge (x=30)
# lands exactly halfway across the 48px crop — that midline is what the CSS
# lines up with the left edge of its page.
$CROP_X = 6
$CROP_W = 48
# One ring, cropped at the midpoints of the gaps either side of it. Ring centres
# were fitted across 14 rings: centre = 94.95 + 30.615n, residuals under 1.2px.
$TILE_Y = 417
$TILE_H = 31
$HUE_SHIFT = 42.0      # red (~340 deg) -> brand orange (~20 deg)

function Convert-Pixel {
    param([int]$r, [int]$g, [int]$b, [int]$a)

    $mx = [Math]::Max($r, [Math]::Max($g, $b))
    $mn = [Math]::Min($r, [Math]::Min($g, $b))
    $sat = $mx - $mn

    # ---- step 2a: how much of this pixel is flat paper rather than wire ----
    $t1 = ($mn - 170.0) / 20.0; if ($t1 -lt 0) { $t1 = 0 }; if ($t1 -gt 1) { $t1 = 1 }
    $t2 = (60.0 - $sat) / 20.0; if ($t2 -lt 0) { $t2 = 0 }; if ($t2 -gt 1) { $t2 = 1 }
    $paper = $t1 * $t2

    # ---- step 2b: ...and how much of it is the EDGE of the paper ----
    #
    # The sheet's own cut edge runs down the middle of the crop, and it is not
    # pale enough for the test above to catch: it is a mid-grey, darker than
    # the paper it belongs to. Tiled, it drew a faint continuous hairline down
    # the binding, which read as a leftover strip once the cover behind the
    # rings was removed.
    #
    # Brightness cannot separate it from the wire — the wire is dark too. What
    # separates them is COLOUR: the paper edge is a neutral grey, and the wire
    # is a saturated orange object at every point along it. So anything with
    # almost no colour in it is paper, not wire.
    #
    # The `mx` term is the guard that keeps the wire's darkest core: the deep
    # shadow inside each loop is nearly black and therefore also nearly
    # neutral, but it is dark, and this only removes neutral pixels that are
    # light enough to be paper.
    $e1 = (30.0 - $sat) / 14.0; if ($e1 -lt 0) { $e1 = 0 }; if ($e1 -gt 1) { $e1 = 1 }
    $e2 = ($mx - 70.0) / 40.0;  if ($e2 -lt 0) { $e2 = 0 }; if ($e2 -gt 1) { $e2 = 1 }
    $edge = $e1 * $e2

    $remove = $paper; if ($edge -gt $remove) { $remove = $edge }
    $a = [int][Math]::Round($a * (1.0 - $remove))
    if ($a -le 0) { return @(0, 0, 0, 0) }

    # ---- step 3: hue only; S and L are left exactly as photographed ----
    if ($sat -le 12) { return @($r, $g, $b, $a) }

    $rf = $r / 255.0; $gf = $g / 255.0; $bf = $b / 255.0
    $mxf = $mx / 255.0; $mnf = $mn / 255.0; $d = $mxf - $mnf
    $l = ($mxf + $mnf) / 2.0
    if ($l -gt 0.5) { $s = $d / (2.0 - $mxf - $mnf) } else { $s = $d / ($mxf + $mnf) }

    if ($mxf -eq $rf) {
        $h = (($gf - $bf) / $d); if ($gf -lt $bf) { $h += 6.0 }
    } elseif ($mxf -eq $gf) {
        $h = (($bf - $rf) / $d) + 2.0
    } else {
        $h = (($rf - $gf) / $d) + 4.0
    }
    $h = $h * 60.0 + $HUE_SHIFT
    $h = (($h % 360.0) + 360.0) % 360.0
    $hn = $h / 360.0

    if ($l -lt 0.5) { $q = $l * (1.0 + $s) } else { $q = $l + $s - $l * $s }
    $p = 2.0 * $l - $q

    $chan = {
        param($tt)
        if ($tt -lt 0) { $tt += 1.0 }
        if ($tt -gt 1) { $tt -= 1.0 }
        if ($tt -lt (1.0/6.0)) { return $p + ($q - $p) * 6.0 * $tt }
        if ($tt -lt 0.5)       { return $q }
        if ($tt -lt (2.0/3.0)) { return $p + ($q - $p) * ((2.0/3.0) - $tt) * 6.0 }
        return $p
    }
    $nr = [int][Math]::Round((& $chan ($hn + 1.0/3.0)) * 255.0)
    $ng = [int][Math]::Round((& $chan $hn) * 255.0)
    $nb = [int][Math]::Round((& $chan ($hn - 1.0/3.0)) * 255.0)
    return @($nr, $ng, $nb, $a)
}

$src = [System.Drawing.Bitmap]::new($srcPath)
Write-Output ("source: {0} x {1}" -f $src.Width, $src.Height)

$strip = [System.Drawing.Bitmap]::new($CROP_W, $src.Height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
for ($y = 0; $y -lt $src.Height; $y++) {
    for ($x = 0; $x -lt $CROP_W; $x++) {
        $c = $src.GetPixel($CROP_X + $x, $y)
        $o = Convert-Pixel $c.R $c.G $c.B $c.A
        $strip.SetPixel($x, $y, [System.Drawing.Color]::FromArgb($o[3], $o[0], $o[1], $o[2]))
    }
}
$stripPath = Join-Path $outDir 'binding-strip.png'
$strip.Save($stripPath, [System.Drawing.Imaging.ImageFormat]::Png)
Write-Output ("binding-strip.png: {0} x {1}" -f $strip.Width, $strip.Height)

$tile = [System.Drawing.Bitmap]::new($CROP_W, $TILE_H, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
for ($y = 0; $y -lt $TILE_H; $y++) {
    for ($x = 0; $x -lt $CROP_W; $x++) {
        $tile.SetPixel($x, $y, $strip.GetPixel($x, $TILE_Y + $y))
    }
}
$tilePath = Join-Path $outDir 'ring-tile.png'
$tile.Save($tilePath, [System.Drawing.Imaging.ImageFormat]::Png)
Write-Output ("ring-tile.png:     {0} x {1}" -f $tile.Width, $tile.Height)

$tile.Dispose(); $strip.Dispose(); $src.Dispose()
Write-Output 'done'
