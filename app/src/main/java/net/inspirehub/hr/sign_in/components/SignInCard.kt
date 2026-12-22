package net.inspirehub.hr.sign_in.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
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
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.inspirehub.hr.UserEmblemIcon
import net.inspirehub.hr.scan_qr_code.components.CodeEmblem
import net.inspirehub.hr.AlertCircleIcon
import net.inspirehub.hr.CheckCircleIcon
import net.inspirehub.hr.R
import net.inspirehub.hr.appColors
import net.inspirehub.hr.scan_qr_code.components.cardDecoration
import net.inspirehub.hr.scan_qr_code.components.surfaceShadow

@Composable
fun SignInCard(
    email: String,
    onEmailChange: (String) -> Unit,
    password: String,
    onPasswordChange: (String) -> Unit,
    onPasswordImeAction: () -> Unit,
    errorMessage: String?,
    isCredentialError: Boolean = false
){

    val colors = appColors()
    val isDark = colors.onSecondaryColor.luminance() < 0.5f


    Column(
        modifier = Modifier
            .padding(top = 16.dp)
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

            CodeEmblem(icon = UserEmblemIcon)

            Row(
                modifier = Modifier
                    .height(26.dp)
                    .background(colors.onTertiary, RoundedCornerShape(13.dp))
                    .padding(horizontal = 10.dp),
                horizontalArrangement = Arrangement.spacedBy(5.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(
                    imageVector = CheckCircleIcon,
                    contentDescription = null,
                    tint = colors.tertiaryColor,
                    modifier = Modifier.size(14.dp)
                )
                Text(
                    text = stringResource(R.string.workspace_connected),
                    fontSize = 11.5.sp,
                    lineHeight = 14.sp,
                    fontWeight = FontWeight.Bold,
                    color = colors.tertiaryColor,
                    maxLines = 1
                )
            }
        }

        Text(
            text = stringResource(R.string.email),
            fontSize = 13.sp,
            lineHeight = 16.sp,
            fontWeight = FontWeight.SemiBold,
            color = colors.background,
            modifier = Modifier.padding(start = 2.dp, end = 2.dp, top = 16.dp, bottom = 8.dp)
        )

        InputFields(
            value = email,
            onValueChange = onEmailChange,
            label = stringResource(R.string.name_company_com),
            imeAction = ImeAction.Next,
            onImeAction = { },
            isError = isCredentialError
        )

        Text(
            text = stringResource(R.string.password),
            fontSize = 13.sp,
            lineHeight = 16.sp,
            fontWeight = FontWeight.SemiBold,
            color = colors.background,
            modifier = Modifier.padding(start = 2.dp, end = 2.dp, top = 16.dp, bottom = 8.dp)
        )

        InputFields(
            value = password,
            onValueChange = onPasswordChange,
            label = stringResource(R.string.enter_your_password),
            imeAction = ImeAction.Done,
            onImeAction = onPasswordImeAction,
            isPassword = true,
            isError = isCredentialError
        )

        if (errorMessage != null) {
            Row(
                modifier = Modifier.padding(start = 4.dp, end = 4.dp, top = 6.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(
                    imageVector = AlertCircleIcon,
                    contentDescription = null,
                    tint = colors.error,
                    modifier = Modifier.size(15.dp)
                )
                Text(
                    text = errorMessage,
                    color = colors.error,
                    fontSize = 12.5.sp,
                    lineHeight = 16.sp,
                    fontWeight = FontWeight.SemiBold
                )
            }
        }
    }
}