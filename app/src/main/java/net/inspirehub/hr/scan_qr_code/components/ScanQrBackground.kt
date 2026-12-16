package net.inspirehub.hr.scan_qr_code.components

import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithCache
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import net.inspirehub.hr.appColors
import net.inspirehub.hr.ui.theme.Dark_page_background

/**
 * The Scan QR page background, as in the design's `--bg` + `.glowbg`: a flat page color with a
 * soft glow of the primary color (16% fading to 0) in the top-end corner, mirrored for Arabic.
 */
@Composable
fun Modifier.scanQrBackground(): Modifier {
    val colors = appColors()
    val isDark = colors.onSecondaryColor.luminance() < 0.5f
    val pageColor = if (isDark) Dark_page_background else colors.onSecondaryColor
    val glowColor = colors.tertiaryColor

    return this.drawWithCache {
        val endInset = 40.dp.toPx()
        val center = Offset(
            x = if (layoutDirection == LayoutDirection.Ltr) size.width - endInset else endInset,
            y = 60.dp.toPx()
        )
        val radius = 193.dp.toPx()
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