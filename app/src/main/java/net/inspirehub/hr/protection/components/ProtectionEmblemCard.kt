package net.inspirehub.hr.protection.components

import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp
import net.inspirehub.hr.appColors
import net.inspirehub.hr.scan_qr_code.components.cardDecoration
import net.inspirehub.hr.scan_qr_code.components.surfaceShadow

/** The three protection choices, in the design's order. */
enum class ProtectionChoice { Fingerprint, PinCode, None }


/**
 * The illustrated card at the top of the protection screen (`.pr3-card`): an emblem that mirrors
 * the selected method, and a pill naming it. "No protection" turns everything to the warning color.
 */
@Composable
fun ProtectionEmblemCard(
    choice: ProtectionChoice
) {
    val colors = appColors()
    val none = choice == ProtectionChoice.None
    val accent = if (none) colors.onErrorContainer else colors.tertiaryColor
    val accentLine = if (none) colors.onErrorContainer.copy(alpha = 0.30f) else colors.tertiaryFixedDim

    Column(
        modifier = Modifier
            .padding(top = 14.dp)
            .fillMaxWidth()
            .surfaceShadow(RoundedCornerShape(28.dp))
            .clip(RoundedCornerShape(28.dp))
            .cardDecoration(
                surface = colors.outline,
                mainColor = if (none) colors.onErrorContainer else colors.tertiaryColor,
                lineColor = if (none) colors.onErrorContainer.copy(alpha = 0.30f) else colors.tertiaryFixedDim,
                showThirdSpark = true,
                glowAlpha = if (none) 0.12f else 0.14f,
                glowHeight = 0.75f,
                glowFadeStop = 0.64f
            )
            .border(1.dp, colors.primaryFixedDim, RoundedCornerShape(28.dp))
            .padding(start = 18.dp, end = 18.dp, top = 14.dp, bottom = 14.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        ProtectionEmblem(
            choice = choice,
            accent = accent,
            accentLine = accentLine
        )

        // The state pill (`.pr3-state`).
        StateRow(
            choice = choice,
            accent = accent,
            accentLine = accentLine
        )
    }
}
