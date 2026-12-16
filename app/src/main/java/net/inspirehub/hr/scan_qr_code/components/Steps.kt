package net.inspirehub.hr.scan_qr_code.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.inspirehub.hr.R
import net.inspirehub.hr.appColors
import androidx.compose.ui.platform.LocalConfiguration
import net.inspirehub.hr.utils.formatNumber

/** Onboarding progress: 1 Scan QR (current) → 2 Sign In → 3 Protection. */
@Composable
fun Steps(
    modifier: Modifier
) {
    val language = LocalConfiguration.current.locales[0].language

    Box(
        modifier = modifier.padding(top = 2.dp),
        contentAlignment = Alignment.TopCenter
    ) {
        // Three equal cells keep every step visible; the cap keeps them together on wide screens.
        Row(
            modifier = Modifier.widthIn(max = 86.dp * 3).fillMaxWidth()
        ) {
            Step(formatNumber("1", language), stringResource(R.string.scan_qr), isCurrent = true, modifier = Modifier.weight(1f))
            Step(formatNumber("2", language), stringResource(R.string.sign_in), modifier = Modifier.weight(1f))
            Step(formatNumber("3", language), stringResource(R.string.protection), isLast = true, modifier = Modifier.weight(1f))
        }
    }
}

@Composable
private fun Step(
    number: String,
    label: String,
    modifier: Modifier = Modifier,
    isCurrent: Boolean = false,
    isLast: Boolean = false
) {
    val colors = appColors()
    val headerColors = scanQrHeaderColors()
    val ringColor = if (isCurrent) colors.onTertiary else colors.transparent

    Column(
        modifier = if (isLast) modifier else modifier.lineToNextStep(headerColors.line),
        verticalArrangement = Arrangement.spacedBy(6.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .drawBehind { drawCircle(ringColor, radius = size.minDimension / 2 + 4.dp.toPx()) }
                .background(if (isCurrent) colors.tertiaryColor else headerColors.stepBackground, CircleShape)
                .border(2.dp, if (isCurrent) colors.tertiaryColor else headerColors.line, CircleShape)
                .defaultMinSize(minWidth = 26.dp, minHeight = 26.dp)
        ) {
            Text(
                text = number,
                fontSize = 12.sp,
                lineHeight = 12.sp,
                fontWeight = FontWeight.ExtraBold,
                color = if (isCurrent) headerColors.currentStepText else headerColors.stepText
            )
        }
        Text(
            text = label,
            fontSize = 10.5.sp,
            lineHeight = 13.sp,
            fontWeight = if (isCurrent) FontWeight.ExtraBold else FontWeight.SemiBold,
            color = if (isCurrent) colors.tertiaryColor else headerColors.stepText,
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