@file:JvmName("MyLoadingKt")

package net.inspirehub.hr

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.unit.dp
import net.inspirehub.hr.ui.theme.Dark_page_background

// CSS `ease`, used by the design's fadeIn.
private val CssEase = CubicBezierEasing(0.25f, 0.1f, 0.25f, 1f)

/**
 * The Sign In loading state from the design (`.loading-full` + `.loader`): the page color at 75%
 * over the whole screen, fading in over 0.2s, with a 44dp ring (4dp, soft main color) whose top
 * quarter is the main color, turning once every 0.8s. It is removed at once when loading ends.
 *
 * This is the app's loader. Over content (Sign In, a form being saved) keep [dimBackground] so
 * the content shows through faintly; where the loader takes the content's place, pass false so
 * the same spinner sits on the screen's or sheet's own background.
 */
@Composable
fun MyLoading(dimBackground: Boolean = true) {
    val colors = appColors()
    val isDark = colors.onSecondaryColor.luminance() < 0.5f
    val pageColor = if (isDark) Dark_page_background else colors.onSecondaryColor

    val fade = remember { Animatable(0f) }
    LaunchedEffect(Unit) {
        fade.animateTo(1f, tween(durationMillis = 200, easing = CssEase))
    }

    val rotation by rememberInfiniteTransition(label = "signInLoader").animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(tween(durationMillis = 800, easing = LinearEasing), RepeatMode.Restart),
        label = "signInLoaderRotation"
    )

    Box(
        modifier = Modifier
            .fillMaxSize()
            .graphicsLayer { alpha = fade.value }
            .then(if (dimBackground) Modifier.background(pageColor.copy(alpha = 0.75f)) else Modifier),
        contentAlignment = Alignment.Center
    ) {
        Canvas(modifier = Modifier.size(44.dp)) {
            val stroke = 4.dp.toPx()
            val inset = stroke / 2
            val arcSize = Size(size.width - stroke, size.height - stroke)
            rotate(rotation) {
                // The full ring in the soft main color…
                drawCircle(
                    color = colors.onTertiary,
                    radius = (size.minDimension - stroke) / 2,
                    style = Stroke(stroke)
                )
                // …and its top quarter (the CSS top border, 45° either side of straight up) in the main color.
                drawArc(
                    color = colors.tertiaryColor,
                    startAngle = -135f,
                    sweepAngle = 90f,
                    useCenter = false,
                    topLeft = Offset(inset, inset),
                    size = arcSize,
                    style = Stroke(stroke)
                )
            }
        }
    }
}