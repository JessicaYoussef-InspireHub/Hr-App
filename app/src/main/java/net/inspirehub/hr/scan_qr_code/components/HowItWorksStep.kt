package net.inspirehub.hr.scan_qr_code.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.inspirehub.hr.appColors
import net.inspirehub.hr.ui.theme.Dark_on_main_color


@Composable
fun HowItWorksStep(
    icon: ImageVector,
    label: String,
    isCurrent: Boolean,
    modifier: Modifier = Modifier
) {
    val colors = appColors()
    val isDark = colors.onSecondaryColor.luminance() < 0.5f

    Column(
        modifier = modifier,
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .drawBehind {
                    if (isCurrent) {
                        // 4dp soft halo around the highlighted tile.
                        val ring = 4.dp.toPx()
                        drawRoundRect(
                            color = colors.onTertiary,
                            topLeft = Offset(-ring, -ring),
                            size = Size(size.width + ring * 2, size.height + ring * 2),
                            cornerRadius = CornerRadius(12.dp.toPx() + ring)
                        )
                    }
                }
                .size(34.dp)
                .background(
                    if ( isCurrent ) colors.tertiaryColor else colors.surfaceContainer,
                    RoundedCornerShape(12.dp)
                )
                .border(
                    1.dp,
                    if (isCurrent) colors.tertiaryColor else colors.primaryFixedDim,
                    RoundedCornerShape(12.dp)
                )
        ) {
            Icon(
                imageVector = icon,
                contentDescription = label,
                tint = when {
                    isCurrent -> if (isDark) Dark_on_main_color else colors.onSecondaryColor
                    else -> colors.scrim
                },
                modifier = Modifier.size(15.dp)
            )
        }

        Text(
            text = label,
            fontSize = 12.sp,
            lineHeight = 15.sp,
            fontWeight = FontWeight.SemiBold,
            textAlign = TextAlign.Center,
            color = when {
                isCurrent -> colors.onBackgroundColor
                else -> colors.background
            },
            modifier = Modifier.widthIn(max = 96.dp)
        )
    }
}