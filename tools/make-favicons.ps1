# =============================================================================
# make-favicons.ps1  -  a one-off utility, not part of the website
# -----------------------------------------------------------------------------
# Generates the favicon PNGs from the single large source artwork.
#
# WHY THIS EXISTS. The site already had favicon-32.png and favicon-180.png, and
# both display correctly in a browser tab. But GOOGLE will not use either of
# them in a search result. Google's documented requirement is that the favicon
# be square and a MULTIPLE OF 48px - 48x48, 96x96, 144x144 and so on. 32 is not
# a multiple of 48, and neither is 180. A browser does not care; Google's
# indexer does, and it silently ignores anything that does not qualify.
#
#   https://developers.google.com/search/docs/appearance/favicon-in-search
#
# So this makes the conforming set. The 32 and the 180 stay where they are -
# the 32 is the crisp small-tab icon and the 180 is the iOS home-screen icon,
# and neither has anything to do with search results.
#
# WHY POWERSHELL AND NOT PYTHON: same reason as trim-phone-mockups.ps1 - this
# machine has no real Python and no ImageMagick. System.Drawing ships with
# Windows and resizes perfectly well.
#
# THE CROP IS NOT GUESSED. The source is a 1254px square with a lot of empty
# cream around the mark. The existing 180px file is already cropped in tighter
# than that, and it is the one the site has been shipping, so this measures how
# tight it is - by finding the mark's bounding box in BOTH files and working
# out the ratio - and reproduces that same framing on the large source. The new
# icons are therefore the existing icon, at a size Google will accept, and not
# a slightly different-looking second icon.
#
# Run it from the project folder:
#
#     .\tools\make-favicons.ps1
#
# =============================================================================

Add-Type -AssemblyName System.Drawing

$SRC       = 'assets\favicon\WhatsApp Image 2026-08-12 at 3.08.44 AM.jpeg'
$REFERENCE = 'assets\favicon\favicon-180.png'   # the framing to match
$OUT_DIR   = 'assets\favicon'

# Google accepts any square multiple of 48. 96 is the one the page points at:
# big enough to survive Google's own downscale, small enough to stay a few KB.
$SIZES = @(48, 96, 144)

# How far a pixel must sit from the cream background before it counts as part
# of the mark. Generous enough to ignore JPEG noise in the flat areas, tight
# enough to catch the pale outer edge of the ribbon.
$THRESHOLD = 18

function Get-MarkBounds {
    param([System.Drawing.Bitmap]$Bmp)

    # The background is whatever colour the top-left corner is. Read it rather
    # than assuming a value, so this still works if the artwork is ever
    # re-exported on a different paper colour.
    $bg = $Bmp.GetPixel(0, 0)

    $minX = $Bmp.Width; $minY = $Bmp.Height; $maxX = -1; $maxY = -1

    # Every second pixel. The mark is a solid shape hundreds of pixels across,
    # so a step of 2 cannot miss it, and it halves the work in each direction.
    for ($y = 0; $y -lt $Bmp.Height; $y += 2) {
        for ($x = 0; $x -lt $Bmp.Width; $x += 2) {
            $c = $Bmp.GetPixel($x, $y)

            # A fully transparent pixel is background regardless of its RGB.
            if ($c.A -lt 8) { continue }

            $d = [math]::Abs($c.R - $bg.R) + [math]::Abs($c.G - $bg.G) + [math]::Abs($c.B - $bg.B)
            if ($d -gt $THRESHOLD) {
                if ($x -lt $minX) { $minX = $x }
                if ($y -lt $minY) { $minY = $y }
                if ($x -gt $maxX) { $maxX = $x }
                if ($y -gt $maxY) { $maxY = $y }
            }
        }
    }

    if ($maxX -lt 0) { throw 'found no mark at all - is the threshold too high?' }

    return @{
        X = $minX; Y = $minY
        W = ($maxX - $minX + 1)
        H = ($maxY - $minY + 1)
    }
}

$srcBmp = New-Object System.Drawing.Bitmap((Resolve-Path $SRC).Path)
$refBmp = New-Object System.Drawing.Bitmap((Resolve-Path $REFERENCE).Path)

"source    : $SRC  ($($srcBmp.Width) x $($srcBmp.Height))"
"reference : $REFERENCE  ($($refBmp.Width) x $($refBmp.Height))"

$srcBox = Get-MarkBounds -Bmp $srcBmp
$refBox = Get-MarkBounds -Bmp $refBmp

"mark in source    : $($srcBox.X),$($srcBox.Y)  $($srcBox.W) x $($srcBox.H)"
"mark in reference : $($refBox.X),$($refBox.Y)  $($refBox.W) x $($refBox.H)"

# How many source pixels there are per reference pixel, measured on the mark
# itself. Averaged over both axes so a pixel of rounding in either bounding box
# cannot skew the result.
$scale = ((($srcBox.W / $refBox.W)) + (($srcBox.H / $refBox.H))) / 2

# Walk back out from the mark to where the reference's frame edge would fall.
$cropX = $srcBox.X - ($refBox.X * $scale)
$cropY = $srcBox.Y - ($refBox.Y * $scale)
$cropW = $refBmp.Width  * $scale
$cropH = $refBmp.Height * $scale

"scale     : $([math]::Round($scale, 4)) source px per reference px"
"crop      : $([math]::Round($cropX)),$([math]::Round($cropY))  $([math]::Round($cropW)) x $([math]::Round($cropH))"
""

$srcRect = New-Object System.Drawing.RectangleF($cropX, $cropY, $cropW, $cropH)

foreach ($size in $SIZES) {
    $out = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g   = [System.Drawing.Graphics]::FromImage($out)

    $g.InterpolationMode  = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode      = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode    = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality

    # WrapMode Tile would sample the pixels beyond the crop when the bicubic
    # kernel reaches over the edge, which draws a faint halo all the way round.
    # TileFlipXY mirrors instead, so the edge stays clean.
    $attrs = New-Object System.Drawing.Imaging.ImageAttributes
    $attrs.SetWrapMode([System.Drawing.Drawing2D.WrapMode]::TileFlipXY)

    $dstRect = New-Object System.Drawing.Rectangle(0, 0, $size, $size)
    $g.DrawImage($srcBmp, $dstRect, $srcRect.X, $srcRect.Y, $srcRect.Width, $srcRect.Height,
                 [System.Drawing.GraphicsUnit]::Pixel, $attrs)

    $path = Join-Path (Resolve-Path $OUT_DIR).Path "favicon-$size.png"
    $out.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)

    $kb = [math]::Round((Get-Item $path).Length / 1KB, 1)
    "  favicon-$size.png".PadRight(24) + "$size x $size".PadRight(12) + "$kb KB"

    $g.Dispose(); $out.Dispose(); $attrs.Dispose()
}

$srcBmp.Dispose()
$refBmp.Dispose()
""
'Done. 48, 96 and 144 are all multiples of 48, which is what Google requires.'
