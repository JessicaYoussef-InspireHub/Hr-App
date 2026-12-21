package net.inspirehub.hr.scan_qr_code.components

import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.unit.dp


fun  Modifier.cornerBrackets(
    color: Color
): Modifier = drawBehind {

    val thickness = 4.dp.toPx()
    val start = 11.dp.toPx()
    val end = start + 34.dp.toPx()
    val line = start + thickness / 2
    val arcSize = (14.dp.toPx() - thickness / 2) * 2

    val bracket = Path().apply {
        moveTo(line, end)
        arcTo(Rect(line, line, line + arcSize, line + arcSize), 180f, 90f, forceMoveTo = false)
        lineTo(end, line)
    }

    repeat(4) { corner ->
        rotate(90f * corner) { drawPath(bracket, color, style = Stroke(thickness)) }
    }
}