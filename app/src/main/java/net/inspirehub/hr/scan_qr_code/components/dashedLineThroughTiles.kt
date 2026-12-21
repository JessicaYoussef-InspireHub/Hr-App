package net.inspirehub.hr.scan_qr_code.components

import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.unit.dp

fun Modifier.dashedLineThroughTiles(
    color: Color
): Modifier = drawBehind {
    val y = (34.dp / 2).toPx()
    drawLine(
        color = color,
        start = Offset(size.width * 0.166f, y),
        end = Offset(size.width * 0.834f, y),
        strokeWidth = 1.5.dp.toPx(),
        pathEffect = PathEffect.dashPathEffect(floatArrayOf(4.dp.toPx(), 3.dp.toPx()))
    )
}