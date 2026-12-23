package net.inspirehub.hr.scan_qr_code.components

import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.compositeOver
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp

fun Modifier.cardDecoration(
    surface: Color,
    mainColor: Color,
    lineColor: Color,
    showThirdSpark: Boolean = true,
    // The glow: tint strength, ellipse height (share of the card) and where it fades out.
    glowAlpha: Float = 0.14f,
    glowHeight: Float = 0.7f,
    glowFadeStop: Float = 0.62f
): Modifier = drawBehind {
    fun fromStart(x: Float) = if (layoutDirection == LayoutDirection.Ltr) x else size.width - x
    fun fromEnd(x: Float) = fromStart(size.width - x)
    // Positions in the design are measured from inside the 1dp border.
    val border = 1.dp.toPx()

    // An ellipse of 120% of the width by [glowHeight] of the height, fading out at [glowFadeStop].
    val radiusX = size.width * 1.2f
    val radiusY = size.height * glowHeight
    scale(scaleX = 1f, scaleY = radiusY / radiusX, pivot = Offset.Zero) {
        drawRect(
            brush = Brush.radialGradient(
                0f to mainColor.copy(alpha = glowAlpha).compositeOver(surface),
                glowFadeStop to surface,
                center = Offset(size.width / 2, 0f),
                radius = radiusX
            ),
            size = Size(size.width, size.height * radiusX / radiusY)
        )
    }

    drawCircle(
        color = mainColor.copy(alpha = 0.07f),
        radius = 95.dp.toPx(),
        center = Offset(fromStart(border + 15.dp.toPx()), size.height - border - 5.dp.toPx())
    )
    drawCircle(
        color = lineColor,
        radius = 64.5.dp.toPx(),
        center = Offset(fromEnd(border + 21.dp.toPx()), border + 21.dp.toPx()),
        style = Stroke(1.dp.toPx())
    )

    drawCircle(mainColor.copy(alpha = 0.35f), 4.dp.toPx(), Offset(fromStart(border + 42.dp.toPx()), border + 62.dp.toPx()))
    drawCircle(mainColor.copy(alpha = 0.35f), 3.dp.toPx(), Offset(fromEnd(border + 47.dp.toPx()), border + 153.dp.toPx()))
    if (showThirdSpark) {
        drawCircle(mainColor.copy(alpha = 0.25f), 2.5.dp.toPx(), Offset(fromStart(border + 66.5.dp.toPx()), border + 198.5.dp.toPx()))
    }
}

