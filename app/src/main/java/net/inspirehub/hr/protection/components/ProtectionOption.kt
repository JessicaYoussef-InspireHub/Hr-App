package net.inspirehub.hr.protection.components

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.scale
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.inspirehub.hr.utils.colorMix
import net.inspirehub.hr.BadgeCheckIcon
import net.inspirehub.hr.appColors
import net.inspirehub.hr.scan_qr_code.components.surfaceShadow

/**
 * One protection choice (`.pr-opt`): icon tile, name (with an optional tag), description and a
 * round check. Selected, it takes the main color; the "no protection" choice ([isSkip]) is dashed
 * and turns to the warning color when selected.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun ProtectionOption(
    icon: ImageVector,
    title: String,
    description: String,
    selected: Boolean,
    onClick: () -> Unit,
    iconSize: Dp = 26.dp,
    tag: String? = null,
    isSkip: Boolean = false
) {
    val colors = appColors()

    val interaction = remember { MutableInteractionSource() }
    val pressed by interaction.collectIsPressedAsState()
    // :active { transform: scale(.985) } over 0.1s
    val pressScale by animateFloatAsState(if (pressed) 0.985f else 1f, tween(100), label = "press")

    val background = when {
        isSkip && selected -> colors.errorContainer
        isSkip -> colors.transparent
        selected -> colorMix(colors.onTertiary, colors.outline, 0.6f)
        else -> colors.outline
    }
    val borderColor =
        if (selected)
            if (isSkip) colors.onErrorContainer else colors.tertiaryColor
        else colors.primaryFixedDim


    Row(
        modifier = Modifier
            .scale(pressScale)
            .fillMaxWidth()
            .then(
                if (selected && !isSkip)
                    Modifier.surfaceShadow(
                        RoundedCornerShape(20.dp)
                    ) else Modifier
            )
            .clip(RoundedCornerShape(20.dp))
            .background(background, RoundedCornerShape(20.dp))
            .then(
                if (isSkip && !selected) {
                    Modifier.drawBehind {
                        val w = 1.5.dp.toPx()
                        drawRoundRect(
                            color = borderColor,
                            topLeft = Offset(w / 2, w / 2),
                            size = Size(size.width - w, size.height - w),
                            cornerRadius = CornerRadius(20.dp.toPx() - w / 2),
                            style = Stroke(
                                w,
                                pathEffect = PathEffect.dashPathEffect(
                                    floatArrayOf(
                                        4.dp.toPx(),
                                        3.dp.toPx()
                                    )
                                )
                            )
                        )
                    }
                } else {
                    Modifier.border(1.5.dp, borderColor, RoundedCornerShape(20.dp))
                }
            )
            .selectable(
                selected = selected,
                interactionSource = interaction,
                indication = null,
                role = Role.RadioButton,
                onClick = onClick
            )
            .padding(14.dp),
        horizontalArrangement = Arrangement.spacedBy(14.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .size(48.dp)
                .background(
                    if (isSkip) colors.errorContainer else colors.onTertiary,
                    RoundedCornerShape(15.dp)
                )
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = if (isSkip) colors.onErrorContainer else colors.tertiaryColor,
                modifier = Modifier.size(iconSize)
            )
        }

        Column(
            modifier = Modifier.weight(1f)
        ) {
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp),
                itemVerticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = title,
                    fontSize = 16.sp,
                    lineHeight = 21.sp,
                    fontWeight = FontWeight.Bold,
                    color = colors.onBackgroundColor
                )
                if (tag != null) {
                    Box(
                        contentAlignment = Alignment.Center,
                        modifier = Modifier
                            .height(20.dp)
                            .background(colors.tertiaryColor, RoundedCornerShape(10.dp))
                            .padding(horizontal = 8.dp)
                    ) {
                        Text(
                            text = tag,
                            fontSize = 10.5.sp,
                            lineHeight = 12.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = colors.primaryContainer
                        )
                    }
                }
            }
            Text(
                text = description,
                fontSize = 13.sp,
                lineHeight = 18.sp,
                color = colors.background,
                modifier = Modifier.padding(top = 2.dp)
            )
        }

        // The round check (`.pr-radio`).
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .size(24.dp)
                .background(
                    if (selected)
                               if (isSkip) colors.onErrorContainer else colors.tertiaryColor
                    else colors.transparent,
                    CircleShape
                )
                .border(
                    2.dp,
                    if (selected)
                                if (isSkip) colors.onErrorContainer else colors.tertiaryColor
                    else colors.scrim,
                    CircleShape
                )
        ) {
            if (selected) {
                Icon(
                    imageVector = BadgeCheckIcon,
                    contentDescription = null,
                    tint = colors.primaryContainer,
                    modifier = Modifier.size(13.dp)
                )
            }
        }
    }
}
