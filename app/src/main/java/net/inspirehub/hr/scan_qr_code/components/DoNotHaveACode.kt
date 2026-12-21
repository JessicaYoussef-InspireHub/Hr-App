package net.inspirehub.hr.scan_qr_code.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.inspirehub.hr.HelpIcon
import net.inspirehub.hr.R
import net.inspirehub.hr.appColors
import net.inspirehub.hr.ui.theme.Dark_scan_frame


@Composable
fun DoNotHaveACode() {
    val colors = appColors()
    val isDark = colors.onSecondaryColor.luminance() < 0.5f


    Row(
        modifier = Modifier
            .padding(16.dp)
            .fillMaxWidth()
            .background(
                if (isDark) Dark_scan_frame else colors.onSecondaryColor,
                RoundedCornerShape(16.dp)
            )
            .border(1.dp, colors.primaryFixedDim, RoundedCornerShape(16.dp))
            .padding(horizontal = 14.dp, vertical = 12.dp),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(
            imageVector = HelpIcon,
            contentDescription = stringResource(R.string.Donot_have_a_code_ask_your_hr_administrator),
            tint = colors.tertiaryColor,
            modifier = Modifier.size(18.dp)
        )
        Text(
            text = stringResource(R.string.Donot_have_a_code_ask_your_hr_administrator),
            fontSize = 12.5.sp,
            lineHeight = 17.sp,
            fontWeight = FontWeight.Normal,
            color = colors.background
        )
    }
}