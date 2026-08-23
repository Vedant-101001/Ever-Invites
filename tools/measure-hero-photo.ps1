# =============================================================================
# measure-hero-photo.ps1  -  a one-off utility, not part of the website
# -----------------------------------------------------------------------------
# Reads the two numbers the mobile hero layout is built on straight out of the
# portrait photograph, so they never have to be guessed or eyeballed:
#
#   1. how many times taller than wide the file is
#   2. how far down the file the phones start
#   3. what colour the clear cream at the top actually is
#
# Below 900px the photograph is the background of the hero and the words sit on
# top of it. The words have to finish before the phones begin, and the section
# is painted the same cream as the top of the picture so there is no seam where
# the two meet. All three of those depend on the picture, so all three are
# measured from it. The results go into 01-tokens.css:
#
#   --hero-phone-reserve   the padding kept clear under the words
#   --hero-photo-cream     the colour the section is painted
#
# RUN THIS IF THE HERO PHOTOGRAPH IS EVER REPLACED, and copy the two values it
# prints into 01-tokens.css. If you skip it, the words will either run over the
# phones or stop short of them, and there will be a visible line across the
# hero where the painted cream meets the photographed cream.
#
#     .\tools\measure-hero-photo.ps1
#
# WHY POWERSHELL AND NOT PYTHON: same reason as the other tools in here - this
# machine has no real Python and no ImageMagick. System.Drawing ships with
# Windows.
# =============================================================================

param([string]$Photo = 'assets\Potrait.jpeg')   # yes, spelled this way in the folder

Add-Type -AssemblyName System.Drawing

$bmp = New-Object System.Drawing.Bitmap((Resolve-Path $Photo).Path)
$W = $bmp.Width
$H = $bmp.Height

"file   : $Photo"
"size   : $W x $H"
"aspect : $([math]::Round($H / $W, 4)) times as tall as it is wide"
""

# ---------------------------------------------------------------------------
# 1. THE CREAM AT THE TOP
# Averaged over the top twelve rows rather than sampled from one pixel: this is
# a photograph, and a single pixel of JPEG noise is not the colour of the paper.
# ---------------------------------------------------------------------------
$r = 0; $g = 0; $b = 0; $n = 0
for ($y = 0; $y -lt 12; $y++) {
    for ($x = 0; $x -lt $W; $x += 7) {
        $c = $bmp.GetPixel($x, $y)
        $r += $c.R; $g += $c.G; $b += $c.B; $n++
    }
}
$cream = '#{0:X2}{1:X2}{2:X2}' -f [int]($r / $n), [int]($g / $n), [int]($b / $n)
"--hero-photo-cream: $cream;"
""

# ---------------------------------------------------------------------------
# 2. WHERE THE PHONES START
# Scanned down the middle 60% of the picture only. The fabric, the wax seal and
# the envelope all sit out at the edges and all start higher up than the phones
# do; including them would report a line well above the thing we actually care
# about. The phone bezels are near-black and nothing else in the frame is, so a
# hard luminance threshold finds them and nothing else.
# ---------------------------------------------------------------------------
$x0 = [int]($W * 0.20)
$x1 = [int]($W * 0.80)
$firstDark = -1

for ($y = 0; $y -lt $H -and $firstDark -lt 0; $y++) {
    for ($x = $x0; $x -lt $x1; $x += 2) {
        $c = $bmp.GetPixel($x, $y)
        $lum = 0.299 * $c.R + 0.587 * $c.G + 0.114 * $c.B
        if ($lum -lt 70) { $firstDark = $y; break }
    }
}

if ($firstDark -lt 0) { throw 'found no phone bezel - is this the right photograph?' }

$frac = $firstDark / $H
"phones start at row $firstDark  =  $([math]::Round($frac * 100, 2))% of the height"
""

# ---------------------------------------------------------------------------
# 3. THE RESERVE
# The picture is hung from the BOTTOM of the hero at its natural proportions,
# so what the layout needs is the distance from the top of the phones down to
# the bottom edge - expressed as a multiple of the WIDTH, because that is what
# percentage padding in CSS resolves against.
# ---------------------------------------------------------------------------
$reserve = (1 - $frac) * ($H / $W)
$rounded = [math]::Ceiling($reserve * 100)

"reserve: (1 - $([math]::Round($frac, 4))) x $([math]::Round($H / $W, 4)) = $([math]::Round($reserve, 4)) x the width"
"--hero-phone-reserve: $rounded%;   (rounded up, so the sign-off clears the bezel)"

$bmp.Dispose()
