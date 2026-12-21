package net.inspirehub.hr.scan_qr_code.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import net.inspirehub.hr.QrIcon
import net.inspirehub.hr.R
import net.inspirehub.hr.appColors
import net.inspirehub.hr.ui.theme.Dark_on_main_color
import net.inspirehub.hr.ui.theme.Dark_scan_frame

/**
 * The QR scanning square, as in the design's `.qr-stage`: two rings around a framed box with
 * corner brackets, the QR mark and a moving scan line. Appearance only; [onClick] opens the scanner.
 */
@Composable
fun QrScanFrame(
    onClick: () -> Unit
) {
    val colors = appColors()
    val isDark = colors.onSecondaryColor.luminance() < 0.5f

    Box(
        modifier = Modifier
            .size(180.dp)
            .scanRings(
                colors.tertiaryColor,
                colors.tertiaryColor.copy(alpha = if (isDark) 0.30f else 0.28f))
            .clip(CircleShape)
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center
    ) {
        Box(
            modifier = Modifier
                .size(132.dp)
                .surfaceShadow(RoundedCornerShape(24.dp))
                .background(
                    if (isDark) Dark_scan_frame else colors.onSecondaryColor,
                    RoundedCornerShape(24.dp)
                )
                .border(
                    1.dp,
                    colors.primaryFixedDim,
                    RoundedCornerShape(24.dp)
                )
                .clip(RoundedCornerShape(24.dp))
                .cornerBrackets(colors.tertiaryColor),
            contentAlignment = Alignment.Center
        ) {
            Box(
                modifier = Modifier
                    .size(70.dp)
                    .mainColorShadow(RoundedCornerShape(20.dp))
                    .background(
                        colors.tertiaryColor,
                        RoundedCornerShape(20.dp)
                    ),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = QrIcon,
                    contentDescription = stringResource(R.string.scan_a_qr_code),
                    tint = if (isDark) Dark_on_main_color else colors.onSecondaryColor,
                    modifier = Modifier.size(52.dp)
                )
            }

            ScanLine(
                modifier = Modifier.align(Alignment.TopCenter)
            )
        }
    }
}