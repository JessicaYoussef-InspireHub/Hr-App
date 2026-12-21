package net.inspirehub.hr.scan_qr_code.components

import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.dropShadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.graphics.shadow.Shadow
import androidx.compose.ui.unit.DpOffset
import androidx.compose.ui.unit.dp
import net.inspirehub.hr.appColors
import net.inspirehub.hr.ui.theme.Light_shadow

/** The design's `--shadow-1`: the faint shadow under cards. */
@Composable
internal fun Modifier.surfaceShadow(
    shape: Shape
): Modifier =
    if (appColors().onSecondaryColor.luminance() < 0.5f) {
        dropShadow(shape, Shadow(radius = 2.dp, color = Color.Black.copy(alpha = 0.4f), offset = DpOffset(0.dp, 1.dp)))
    } else {
        dropShadow(shape, Shadow(radius = 14.dp, color = Light_shadow, offset = DpOffset(0.dp, 4.dp)))
            .dropShadow(shape, Shadow(radius = 2.dp, color = Light_shadow, offset = DpOffset(0.dp, 1.dp)))
    }

/** The design's `--shadow-pri`: the deeper shadow under anything filled with the main color. */
@Composable
internal fun Modifier.mainColorShadow(
    shape: Shape
): Modifier {

    val colors = appColors()
    val isDark = colors.onSecondaryColor.luminance() < 0.5f

    return dropShadow(
        shape,
        Shadow(
            radius = 22.dp,
            color = if (isDark) Color.Black.copy(alpha = 0.4f) else colors.tertiaryColor.copy(alpha = 0.25f),
            offset = DpOffset(0.dp, 10.dp)
        )
    )
}