# =============================================================================
# trim-phone-mockups.ps1  -  a one-off utility, not part of the website
# -----------------------------------------------------------------------------
# The phone mockup PNGs have a transparent background with a lot of empty space
# around the phone, especially below it. This finds where the phone actually is
# and crops away the rest.
#
# It works out the phone's real rectangle by reading the alpha channel: every
# pixel is either see-through or not, so the outermost non-transparent pixels
# ARE the edges of the phone. Nothing is measured by hand or guessed.
#
# A small margin is left on all four sides so the drop shadow added later has
# somewhere to fall and does not get clipped off at the edge.
#
# WHY POWERSHELL AND NOT PYTHON: this machine has no Python installed (the
# "python" on the PATH is the Microsoft Store placeholder, not the real thing).
# System.Drawing ships with Windows and reads alpha channels perfectly well,
# so there is nothing to install.
#
# Run it from the project folder:
#
#     .\tools\trim-phone-mockups.ps1              # every job below
#     .\tools\trim-phone-mockups.ps1 hero-phones  # just the one named
#
# The name to pass is the output file's name without .png.
# =============================================================================

param([string]$Only = '')

Add-Type -AssemblyName System.Drawing

$MARGIN = 8

# Which file is which invitation. Identified by looking at them:
#   10.06.56 - watercolour Ganesh, teal and cream, "Joshi Family"
#   10.09.29 - golden temple interior with red hibiscus
$JOBS = @(
    @{ Src = 'assets\originals\ganesh-utsav-phone-original.png';    Out = 'tools\trimmed\ganesh-utsav-phone.png';    Name = 'Ganesh Utsav' },
    @{ Src = 'assets\originals\bappas-blessing-phone-original.png'; Out = 'tools\trimmed\bappas-blessing-phone.png'; Name = "Bappa's Blessing" },
    # The pair of phones in the hero. One picture, both phones in it.
    @{ Src = 'assets\phone template.png';                           Out = 'tools\trimmed\hero-phones.png';           Name = 'Hero phones' }
)

if ($Only -ne '') {
    $JOBS = @($JOBS | Where-Object { [System.IO.Path]::GetFileNameWithoutExtension($_.Out) -eq $Only })
    if ($JOBS.Count -eq 0) { throw "No job named '$Only'." }
}


function Get-AlphaBounds {
    param([System.Drawing.Bitmap]$bmp)

    # Lock the pixels and read the raw bytes - GetPixel one at a time would
    # take minutes on an image this size.
    $rect = New-Object System.Drawing.Rectangle 0, 0, $bmp.Width, $bmp.Height
    $data = $bmp.LockBits($rect, [System.Drawing.Imaging.ImageLockMode]::ReadOnly,
                          [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $bytes = New-Object byte[] ($data.Stride * $bmp.Height)
    [System.Runtime.InteropServices.Marshal]::Copy($data.Scan0, $bytes, 0, $bytes.Length)
    $bmp.UnlockBits($data)

    $minX = $bmp.Width; $minY = $bmp.Height; $maxX = -1; $maxY = -1

    for ($y = 0; $y -lt $bmp.Height; $y++) {
        $row = $y * $data.Stride
        for ($x = 0; $x -lt $bmp.Width; $x++) {
            # BGRA byte order, so alpha is the 4th byte of each pixel
            if ($bytes[$row + ($x * 4) + 3] -gt 0) {
                if ($x -lt $minX) { $minX = $x }
                if ($x -gt $maxX) { $maxX = $x }
                if ($y -lt $minY) { $minY = $y }
                if ($y -gt $maxY) { $maxY = $y }
            }
        }
    }

    if ($maxX -lt 0) { return $null }   # the whole image is transparent
    return @{ Left = $minX; Top = $minY; Right = $maxX + 1; Bottom = $maxY + 1 }
}


$results = @()

foreach ($job in $JOBS) {
    $srcPath = Join-Path (Get-Location) $job.Src
    $outPath = Join-Path (Get-Location) $job.Out

    $outDir = Split-Path $outPath -Parent
    if (-not (Test-Path $outDir)) { New-Item -ItemType Directory -Force $outDir | Out-Null }

    $img = [System.Drawing.Image]::FromFile($srcPath)
    $bmp = New-Object System.Drawing.Bitmap $img
    $origW = $bmp.Width; $origH = $bmp.Height

    $b = Get-AlphaBounds $bmp
    if ($null -eq $b) {
        Write-Host "  $($job.Name): the image is entirely transparent - skipped"
        $bmp.Dispose(); $img.Dispose()
        continue
    }

    # Add the breathing room, without running off the edge of the canvas
    $left   = [Math]::Max(0, $b.Left   - $MARGIN)
    $top    = [Math]::Max(0, $b.Top    - $MARGIN)
    $right  = [Math]::Min($origW, $b.Right  + $MARGIN)
    $bottom = [Math]::Min($origH, $b.Bottom + $MARGIN)

    $w = $right - $left
    $h = $bottom - $top

    $out = New-Object System.Drawing.Bitmap $w, $h, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($out)
    $g.Clear([System.Drawing.Color]::Transparent)
    $g.DrawImage($bmp, (New-Object System.Drawing.Rectangle 0, 0, $w, $h),
                 $left, $top, $w, $h, [System.Drawing.GraphicsUnit]::Pixel)
    $out.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)

    $results += @{
        Name  = $job.Name
        Orig  = "$origW x $origH"
        Box   = "($($b.Left), $($b.Top)) to ($($b.Right), $($b.Bottom))"
        Phone = "$($b.Right - $b.Left) x $($b.Bottom - $b.Top)"
        Final = "$w x $h"
        Ratio = [Math]::Round($w / $h, 4)
    }

    $g.Dispose(); $out.Dispose(); $bmp.Dispose(); $img.Dispose()
}

""
foreach ($r in $results) {
    "{0}" -f $r.Name
    "   original canvas    : {0}" -f $r.Orig
    "   visible pixels box : {0}" -f $r.Box
    "   the phone itself   : {0}" -f $r.Phone
    "   after {0}px margin  : {1}   (aspect {2})" -f $MARGIN, $r.Final, $r.Ratio
    ""
}

if ($results.Count -eq 2) {
    $diff = [Math]::Abs($results[0].Ratio - $results[1].Ratio) / $results[0].Ratio * 100
    "aspect ratios differ by {0:N2}%" -f $diff
    if ($diff -gt 2) {
        "  WARNING: more than 2% apart. Something is off - most likely a stray"
        "  half-transparent pixel somewhere out in the margin is dragging one"
        "  bounding box wider than it should be. Worth looking at before going on."
    } else {
        "  Within tolerance - these are the same mockup frame, as expected."
    }
}
