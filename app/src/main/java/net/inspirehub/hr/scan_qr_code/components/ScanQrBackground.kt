package net.inspirehub.hr.scan_qr_code.components

import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithCache
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import net.inspirehub.hr.appColors

/**
 * The Scan QR page background, as in the design's `--bg` + `.glowbg`: a flat page color with a
 * soft glow of the primary color (16% fading to 0) in the top-end corner, mirrored for Arabic.
 */
@Composable
fun Modifier.scanQrBackground(): Modifier {
    val colors = appColors()
    val isDark = colors.onSecondaryColor.luminance() < 0.5f
    val pageColor = if (isDark) ScanQrDarkPage else colors.onSecondaryColor
    val glowColor = colors.tertiaryColor

    return this.drawWithCache {
        val endInset = GlowCenterFromEnd.toPx()
        val center = Offset(
            x = if (layoutDirection == LayoutDirection.Ltr) size.width - endInset else endInset,
            y = GlowCenterFromTop.toPx()
        )
        val radius = GlowRadius.toPx()
        val glow = Brush.radialGradient(
            colors = listOf(glowColor.copy(alpha = 0.16f), glowColor.copy(alpha = 0f)),
            center = center,
            radius = radius
        )
        onDrawBehind {
            drawRect(pageColor)
            drawCircle(brush = glow, radius = radius, center = center)
        }
    }
}

// The design's dark page background; the app theme's dark background is pure black.
private val ScanQrDarkPage = Color(0xFF0E110E)

// `.glowbg` is a 420px circle at top -150px / end -170px, so its center is 60px down and 40px in.
private val GlowCenterFromTop = 60.dp
private val GlowCenterFromEnd = 40.dp

// CSS sizes the gradient to the box's farthest corner (210 * sqrt(2) = 297px) and fades out at 65% of it.
private val GlowRadius = 193.dp
