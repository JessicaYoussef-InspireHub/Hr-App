package net.inspirehub.hr.scan_qr_code.components

import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.dp
import kotlin.math.PI
import kotlin.math.roundToInt

fun Modifier.scanRings(mainColor: Color, ringColor: Color): Modifier = drawBehind {
    val strokeWidth = 1.5.dp.toPx()
    val outerRadius = size.minDimension / 2
    drawCircle(mainColor.copy(alpha = 0.05f), outerRadius)
    drawCircle(ringColor, outerRadius - strokeWidth / 2, style = Stroke(strokeWidth))

    // Dashes are 3x the width with 2x gaps, as browsers draw them; the gap is adjusted to close the circle evenly.
    val dashedRadius = outerRadius - 20.dp.toPx() - strokeWidth / 2
    val circumference = 2 * PI.toFloat() * dashedRadius
    val dash = strokeWidth * 3
    val dashCount = (circumference / (strokeWidth * 5)).roundToInt()
    val gap = circumference / dashCount - dash
    drawCircle(
        color = ringColor,
        radius = dashedRadius,
        style = Stroke(strokeWidth, pathEffect = PathEffect.dashPathEffect(floatArrayOf(dash, gap)))
    )
}