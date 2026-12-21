package net.inspirehub.hr.scan_qr_code.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import net.inspirehub.hr.KeyEmblemIcon
import net.inspirehub.hr.R
import net.inspirehub.hr.appColors

/** The key emblem of the Enter Code card: two rings around a tilted key tile. */
@Composable
fun CodeEmblem() {
    val colors = appColors()
    val isDark = colors.onSecondaryColor.luminance() < 0.5f


    Box(
        modifier = Modifier.size(64.dp),
        contentAlignment = Alignment.Center
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val stroke = 1.5.dp.toPx()
            // Outer ring: a faint fill with a solid outline.
            drawCircle(
                colors.tertiaryColor.copy(alpha = 0.06f),
                radius = size.minDimension / 2
            )
            drawCircle(
                colors.tertiaryColor.copy(alpha = if (isDark) 0.30f else 0.28f),
                radius = size.minDimension / 2 - stroke / 2, style = Stroke(stroke)
            )
            // Inner ring, 8dp in: dashed.
            drawCircle(
                colors.tertiaryColor.copy(alpha = if (isDark) 0.30f else 0.28f),
                radius = size.minDimension / 2 - 8.dp.toPx() - stroke / 2,
                style = Stroke(
                    width = stroke,
                    pathEffect = PathEffect.dashPathEffect(floatArrayOf(4.dp.toPx(), 3.dp.toPx()))
                )
            )
        }

        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .rotate(-8f)
                .mainColorShadow(RoundedCornerShape(13.dp))
                .size(40.dp)
                .background(colors.tertiaryColor, RoundedCornerShape(13.dp))
        ) {
            Icon(
                imageVector = KeyEmblemIcon,
                contentDescription = stringResource(R.string.enter_your_company_information),
                tint = colors.primaryContainer,
                modifier = Modifier.size(22.dp)
            )
        }
    }
}
