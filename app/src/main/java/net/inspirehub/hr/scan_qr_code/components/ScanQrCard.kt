package net.inspirehub.hr.scan_qr_code.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.inspirehub.hr.CameraIcon
import net.inspirehub.hr.FullButton
import net.inspirehub.hr.R
import net.inspirehub.hr.ScanIcon
import net.inspirehub.hr.appColors
import net.inspirehub.hr.ui.theme.Dark_on_main_color
import net.inspirehub.hr.ui.theme.Dark_scan_frame

@Composable
fun ScanQrCard(
    onOpenCamera: () -> Unit
) {
    val colors = appColors()
    val isDark = colors.onSecondaryColor.luminance() < 0.5f

    Column(
        modifier = Modifier
            .padding(16.dp)
            .fillMaxWidth()
            .surfaceShadow(
                RoundedCornerShape(28.dp)
            )
            .clip(
                RoundedCornerShape(28.dp)
            )
            .cardDecoration(
                surface = if (isDark) Dark_scan_frame else colors.onSecondaryColor,
                mainColor = colors.tertiaryColor,
                lineColor = colors.tertiaryColor.copy(alpha = if (isDark) 0.30f else 0.28f)
            )
            .border(
                1.dp,
                colors.primaryFixedDim,
                RoundedCornerShape(28.dp)
            )
            .padding(start = 19.dp, end = 19.dp, top = 9.dp, bottom = 17.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        QrScanFrame(onClick = onOpenCamera)

        Row(
            modifier = Modifier
                .padding(top = 6.dp)
                .background(
                    colors.onTertiary,
                    RoundedCornerShape(15.dp)
                )
                .border(
                    1.dp,
                    colors.tertiaryColor.copy(alpha = if (isDark) 0.30f else 0.28f),
                    RoundedCornerShape(15.dp)
                )
                .heightIn(min = 30.dp)
                .padding(horizontal = 14.dp),
            horizontalArrangement = Arrangement.spacedBy(7.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(
                imageVector = CameraIcon,
                contentDescription = null,
                tint = colors.tertiaryColor,
                modifier = Modifier.size(15.dp)
            )
            Text(
                text = stringResource(R.string.point_your_camera_at_the_qr_code),
                fontSize = 12.5.sp,
                lineHeight = 16.sp,
                letterSpacing = 0.sp,
                fontWeight = FontWeight.Bold,
                color = colors.tertiaryColor
            )
        }

        Row(
            modifier = Modifier.padding(top = 8.dp),
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(8.dp)
                    .background(
                        colors.tertiaryColor,
                        CircleShape
                    )
            )
            Text(
                text = stringResource(R.string.camera_access_is_needed_to_scan),
                fontSize = 11.5.sp,
                lineHeight = 14.sp,
                letterSpacing = 0.sp,
                color = colors.onBackgroundColor.copy(alpha = 0.45f)
            )
        }

        FullButton(
            onClick = onOpenCamera,
            containerColor = colors.tertiaryColor,
            contentColor = if (isDark) Dark_on_main_color else colors.onSecondaryColor,
            modifier = Modifier
                .padding(top = 16.dp)
                .fillMaxWidth()
                .mainColorShadow(RoundedCornerShape(16.dp))
                .heightIn(min = 52.dp),
                icon = ScanIcon,
            label = stringResource(R.string.open_camera)
        )
    }
}