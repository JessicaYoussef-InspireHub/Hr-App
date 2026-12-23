package net.inspirehub.hr.protection.components

import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.absoluteOffset
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.AbsoluteAlignment
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.unit.dp
import net.inspirehub.hr.BadgeCheckIcon
import net.inspirehub.hr.BadgeWarningIcon
import net.inspirehub.hr.FingerprintIcon
import net.inspirehub.hr.PinLockIcon
import net.inspirehub.hr.UnlockIcon
import net.inspirehub.hr.appColors
import net.inspirehub.hr.scan_qr_code.components.mainColorShadow
import net.inspirehub.hr.scan_qr_code.components.surfaceShadow
import net.inspirehub.hr.utils.colorMix


/** `.pr3-emb`: two rings, a turning arc, four ticks and the tilted, gently floating method tile. */
@Composable
fun ProtectionEmblem(
    choice: ProtectionChoice,
    accent: Color,
    accentLine: Color
) {
    val colors = appColors()

    val none = choice == ProtectionChoice.None
    val transition = rememberInfiniteTransition(label = "protectionEmblem")
    // fxSpin: one turn every 6s.
    val arcTurn by transition.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(tween(6000, easing = LinearEasing), RepeatMode.Restart),
        label = "arc"
    )
    // esFloat: 3.6s there and back, ease-in-out each way.
    val float by transition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(tween(1800,
            easing = CubicBezierEasing(0.42f, 0f, 0.58f, 1f)), RepeatMode.Reverse),
        label = "float"
    )

    Box(
        modifier = Modifier.size(136.dp),
        contentAlignment = Alignment.Center
    ) {
        Canvas(
            modifier = Modifier.fillMaxSize()
        ) {
            val stroke = 1.5.dp.toPx()
            val outer = size.minDimension / 2
            // r1: faint fill, solid outline.
            drawCircle(accent.copy(alpha = 0.06f), radius = outer)
            drawCircle(accentLine, radius = outer - stroke / 2, style = Stroke(stroke))
            // r2: 19dp in, dashed.
            drawCircle(
                accentLine,
                radius = outer - 19.dp.toPx() - stroke / 2,
                style = Stroke(stroke, pathEffect = PathEffect.dashPathEffect(floatArrayOf(4.dp.toPx(), 3.dp.toPx())))
            )
            // fx-arc: a 3dp band 9dp in, a comet tail brightening to the main color; hidden for "none".
            if (!none) {
                val band = 3.dp.toPx()
                rotate(arcTurn - 90f) {
                    drawCircle(
                        brush = Brush.sweepGradient(
                            0f to colors.tertiaryColor.copy(alpha = 0f),
                            0.62f to colors.tertiaryColor.copy(alpha = 0f),
                            0.88f to colors.tertiaryColor.copy(alpha = 0.7f),
                            0.90f to colors.tertiaryColor,
                            0.905f to colors.tertiaryColor.copy(alpha = 0f),
                            1f to colors.tertiaryColor.copy(alpha = 0f),
                            center = center
                        ),
                        radius = outer - 9.dp.toPx() - band / 2,
                        style = Stroke(band)
                    )
                }
            }
            // fx-tick: four 8dp dots on the outer ring.
            val tickRadius = 4.dp.toPx()
            val tickStroke = 2.dp.toPx()
            listOf(
                Offset(center.x, 0f), Offset(center.x, size.height),
                Offset(0f, center.y), Offset(size.width, center.y)
            ).forEach { at ->
                drawCircle(colors.outline, radius = tickRadius, center = at)
                drawCircle(accent, radius = tickRadius - tickStroke / 2, center = at, style = Stroke(tickStroke))
            }
        }

        // The tile, tilted -8° and floating between -8° and -5° while rising 4dp.
        val tileShape = RoundedCornerShape(23.dp)
        Box(
            modifier = Modifier
                .graphicsLayer {
                    rotationZ = -8f + 3f * float
                    translationY = -4.dp.toPx() * float
                }
                .size(72.dp)
        ) {
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .fillMaxSize()
                    .then(if (none) Modifier.surfaceShadow(tileShape) else Modifier.mainColorShadow(tileShape))
                    .then(
                        if (none) {
                            Modifier
                                .background(colors.errorContainer, tileShape)
                                .border(2.dp, colors.onErrorContainer.copy(alpha = 0.40f), tileShape)
                        } else {
                            Modifier.drawBehind {
                                // linear-gradient(150deg, pri 88% + white, pri)
                                val dx = 0.5f
                                val dy = 0.866f
                                val half = (size.width * 0.5f + size.height * 0.866f) / 2
                                drawRoundRect(
                                    brush = Brush.linearGradient(
                                        colors = listOf(colorMix(colors.tertiaryColor, Color.White, 0.88f), colors.tertiaryColor),
                                        start = Offset(center.x - dx * half, center.y - dy * half),
                                        end = Offset(center.x + dx * half, center.y + dy * half)
                                    ),
                                    cornerRadius = androidx.compose.ui.geometry.CornerRadius(23.dp.toPx())
                                )
                            }
                        }
                    )
            ) {
                Icon(
                    imageVector = when (choice) {
                        ProtectionChoice.Fingerprint -> FingerprintIcon
                        ProtectionChoice.PinCode -> PinLockIcon
                        ProtectionChoice.None -> UnlockIcon
                    },
                    contentDescription = null,
                    tint = if (none) colors.onErrorContainer else colors.primaryContainer,
                    modifier = Modifier.size(38.dp)
                )
            }

            // The badge, 7dp past the tile's top-right corner, kept upright.
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .align(AbsoluteAlignment.TopRight)
                    .absoluteOffset(x = 7.dp, y = (-7).dp)
                    .rotate(8f)
                    .size(26.dp)
                    .background(colors.outline, CircleShape)
                    .border(2.dp, accent, CircleShape)
            ) {
                Icon(
                    imageVector = if (none) BadgeWarningIcon else BadgeCheckIcon,
                    contentDescription = null,
                    tint = accent,
                    modifier = Modifier.size(11.dp)
                )
            }
        }
    }
}
