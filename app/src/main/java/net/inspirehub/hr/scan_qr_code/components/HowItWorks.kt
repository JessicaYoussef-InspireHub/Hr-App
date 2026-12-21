package net.inspirehub.hr.scan_qr_code.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.inspirehub.hr.LoginIcon
import net.inspirehub.hr.PasteIcon
import net.inspirehub.hr.R
import net.inspirehub.hr.ScanStepIcon
import net.inspirehub.hr.UsersIcon
import net.inspirehub.hr.appColors
import net.inspirehub.hr.ui.theme.Dark_scan_frame


@Composable
fun HowItWorks(
    isEnterCode: Boolean,
    modifier: Modifier = Modifier
) {
    val colors = appColors()
    val isDark = colors.onSecondaryColor.luminance() < 0.5f

    val steps = if (isEnterCode) {
        listOf(
            UsersIcon to stringResource(R.string.get_the_code_from_hr),
            PasteIcon to stringResource(R.string.paste_or_type_it_here),
            LoginIcon to stringResource(R.string.sign_in_to_your_account)
        )
    } else {
        listOf(
            UsersIcon to stringResource(R.string.get_the_qr_code_from_hr),
            ScanStepIcon to stringResource(R.string.scan_it_with_your_camera),
            LoginIcon to stringResource(R.string.sign_in_to_your_account)
        )
    }

    Column(
        modifier = modifier
            .fillMaxWidth()
            .background(
                if (isDark) Dark_scan_frame else colors.onSecondaryColor,
                RoundedCornerShape(24.dp)
            )
            .border(1.dp, colors.primaryFixedDim,  RoundedCornerShape(24.dp))
            .padding(start = 12.dp, end = 12.dp, top = 14.dp, bottom = 12.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(
            text = stringResource(R.string.how_it_works).uppercase(),
            fontSize = 11.5.sp,
            fontWeight = FontWeight.Bold,
            letterSpacing = 0.6.sp,
            color = colors.scrim,
            textAlign = TextAlign.Center,
            modifier = Modifier.fillMaxWidth()
        )

        Row(
            modifier = Modifier
                .padding(top = 12.dp)
                .fillMaxWidth()
                .dashedLineThroughTiles(
                    colors.tertiaryColor.copy(alpha = if (isDark) 0.30f else 0.28f)
                ),
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            steps.forEachIndexed { index, (icon, label) ->
                HowItWorksStep(
                    icon = icon,
                    label = label,
                    isCurrent = index == 0,
                    modifier = Modifier.weight(1f)
                )
            }
        }
    }
}