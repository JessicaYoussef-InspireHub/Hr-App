package net.inspirehub.hr.scan_qr_code.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.inspirehub.hr.StepDoneIcon
import net.inspirehub.hr.appColors

@Composable
fun Steps(
    number: String,
    label: String,
    modifier: Modifier = Modifier,
    isCurrent: Boolean = false,
    isLast: Boolean = false,
    isDone: Boolean = false
) {
    val colors = appColors()

    Column(
        // A finished step's line leads to a step already reached, so it takes the main color.
        modifier = if (isLast) modifier else modifier.lineToNextStep(if (isDone) colors.tertiaryColor else colors.primaryFixedDim),
        verticalArrangement = Arrangement.spacedBy(6.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .drawBehind {
                    drawCircle(if (isCurrent) colors.onTertiary else colors.transparent,
                        radius = size.minDimension / 2 + 4.dp.toPx())
                }
                .background(
                    when {
                        isCurrent -> colors.tertiaryColor
                        isDone -> colors.onTertiary
                        else -> colors.outlineVariant
                    },
                    CircleShape
                )
                .border(2.dp, if (isCurrent || isDone) colors.tertiaryColor else colors.primaryFixedDim, CircleShape)
                .defaultMinSize(minWidth = 26.dp, minHeight = 26.dp)
        ) {
            if (isDone && !isCurrent) {
                Icon(
                    imageVector = StepDoneIcon,
                    contentDescription = null,
                    tint = colors.tertiaryColor,
                    modifier = Modifier.size(13.dp)
                )
            } else {
                Text(
                    text = number,
                    fontSize = 12.sp,
                    lineHeight = 12.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = if (isCurrent) colors.onSecondaryColor else colors.onBackgroundColor.copy(alpha = 0.45f)
                )
            }
        }
        Text(
            text = label,
            fontSize = 10.5.sp,
            lineHeight = 13.sp,
            fontWeight = if (isCurrent) FontWeight.ExtraBold else FontWeight.SemiBold,
            color = when {
                isCurrent -> colors.tertiaryColor
                isDone -> colors.background
                else -> colors.onBackgroundColor.copy(alpha = 0.45f)
            },
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
    }
}

/** Draws the line from this step's circle to the next one, which is one cell width away. */
private fun Modifier.lineToNextStep(color: Color): Modifier = drawBehind {
    val direction = if (layoutDirection == LayoutDirection.Ltr) 1f else -1f
    val gap = (26.dp / 2 + 2.dp).toPx()
    val y = (26.dp / 2).toPx()
    drawLine(
        color = color,
        start = Offset(center.x + direction * gap, y),
        end = Offset(center.x + direction * (size.width - gap), y),
        strokeWidth = 2.dp.toPx()
    )
}