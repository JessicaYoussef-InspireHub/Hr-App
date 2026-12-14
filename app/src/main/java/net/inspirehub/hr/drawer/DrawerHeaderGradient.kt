package net.inspirehub.hr.drawer

import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.graphics.luminance
import net.inspirehub.hr.appColors
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.sin

/**
 * The brand gradient behind the drawer's top section (header + profile card), as in the
 * design's `.dr-head` (--pri-grad): 150°, three stops.
 * Light: #5A7A59 → primary green → #3B5039. Dark: lime mixed into the dark page background.
 */
@Composable
fun Modifier.drawerHeaderGradient(): Modifier {
    val colors = appColors()
    val isDark = colors.onSecondaryColor.luminance() < 0.5f
    val stops = remember(colors.tertiaryColor, isDark) {
        if (isDark) arrayOf(
            0.0f to lerp(DrawerHeaderDarkBase, colors.tertiaryColor, 0.24f),
            0.5f to lerp(DrawerHeaderDarkBase, colors.tertiaryColor, 0.14f),
            1.0f to lerp(DrawerHeaderDarkBase, colors.tertiaryColor, 0.07f)
        ) else arrayOf(
            0.0f to DrawerHeaderLightStart,
            0.48f to colors.tertiaryColor,
            1.0f to DrawerHeaderLightEnd
        )
    }
    return this.drawBehind { drawRect(brush = cssLinearGradient(150f, size, stops)) }
}

/** Text and icons on the drawer gradient stay white in both modes, as in the design. */
val DrawerHeaderContentColor = Color.White

// Fixed stops of the design's light gradient, and the dark page background (#0E110E) the lime is mixed into.
private val DrawerHeaderLightStart = Color(0xFF5A7A59)
private val DrawerHeaderLightEnd = Color(0xFF3B5039)
private val DrawerHeaderDarkBase = Color(0xFF0E110E)

/** A CSS `linear-gradient(<angle>deg, …)` over [size]: 0° points up, angles turn clockwise. */
private fun cssLinearGradient(
    angleDeg: Float,
    size: Size,
    stops: Array<Pair<Float, Color>>
): Brush {
    val rad = Math.toRadians(angleDeg.toDouble())
    val dx = sin(rad).toFloat()
    val dy = -cos(rad).toFloat()
    val half = (abs(size.width * dx) + abs(size.height * dy)) / 2f
    val center = Offset(size.width / 2f, size.height / 2f)
    return Brush.linearGradient(
        colorStops = stops,
        start = center - Offset(dx * half, dy * half),
        end = center + Offset(dx * half, dy * half)
    )
}
