package net.inspirehub.hr.scan_qr_code.components

import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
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
import net.inspirehub.hr.ForwardIcon
import net.inspirehub.hr.FullButton
import net.inspirehub.hr.R
import net.inspirehub.hr.appColors

/**
 * The Enter Code card: emblem and title, the company code field, an example and the Continue button.
 * State and actions come from the screen, unchanged: [value], [onValueChange] and [onSubmit].
 */
@Composable
fun EnterCodeCard(
    value: String,
    onValueChange: (String) -> Unit,
    onSubmit: () -> Unit
) {
    val colors = appColors()
    val isDark = colors.onSecondaryColor.luminance() < 0.5f
    val enabled = value.isNotBlank()

    Column(
        modifier = Modifier
            .padding(16.dp)
            .fillMaxWidth()
            .surfaceShadow(RoundedCornerShape(28.dp))
            .clip(RoundedCornerShape(28.dp))
            .cardDecoration(
                surface = colors.outline,
                mainColor = colors.tertiaryColor,
                lineColor = colors.tertiaryColor.copy(alpha = if (isDark) 0.30f else 0.28f),
                showThirdSpark = false
            )
            .border(1.dp, colors.primaryFixedDim, RoundedCornerShape(28.dp))
            .padding(18.dp)
    ) {
        Row(
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            CodeEmblem()

            Column(
                modifier = Modifier.weight(1f)
            ) {
                Text(
                    text = stringResource(R.string.enter_your_company_information),
                    fontSize = 16.sp,
                    lineHeight = 21.sp,
                    fontWeight = FontWeight.Bold,
                    color = colors.onBackgroundColor
                )
                Text(
                    text = stringResource(R.string.your_hr_team_shares_this_code),
                    fontSize = 11.5.sp,
                    lineHeight = 16.sp,
                    color = colors.scrim,
                    modifier = Modifier.padding(top = 4.dp)
                )
            }
        }

        Text(
            text = stringResource(R.string.company_code),
            fontSize = 13.sp,
            lineHeight = 16.sp,
            fontWeight = FontWeight.SemiBold,
            color = colors.background,
            modifier = Modifier.padding(start = 2.dp, end = 2.dp, top = 16.dp, bottom = 8.dp)
        )

        CompanyCodeField(
            value = value,
            onValueChange = onValueChange,
            onImeAction = onSubmit
        )

        Text(
            text = stringResource(R.string.company_code_example),
            fontSize = 11.5.sp,
            lineHeight = 14.sp,
            color = colors.scrim,
            modifier = Modifier.padding(start = 4.dp, top = 8.dp)
        )

        FullButton(
            onClick = onSubmit,
            enabled = enabled,
            label = stringResource(R.string.continue_button),
            trailingIcon = ForwardIcon,
            containerColor = colors.tertiaryColor,
            contentColor = colors.primaryContainer,
            disabledContainerColor = colors.surfaceContainer,
            disabledContentColor = colors.scrim,
            modifier = Modifier
                .padding(top = 16.dp)
                .fillMaxWidth()
                .then(if (enabled) Modifier.mainColorShadow(RoundedCornerShape(16.dp)) else Modifier)
                .heightIn(min = 52.dp)
        )
    }
}
