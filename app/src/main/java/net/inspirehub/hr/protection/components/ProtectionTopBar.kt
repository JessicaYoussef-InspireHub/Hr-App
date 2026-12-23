package net.inspirehub.hr.protection.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.res.stringResource
import net.inspirehub.hr.R
import net.inspirehub.hr.ShieldIcon
import net.inspirehub.hr.appColors
import net.inspirehub.hr.sign_in.components.SignInBackButton

@Composable
fun ProtectionTopBar(
    onBackClick: () -> Unit
) {
    val colors = appColors()
    val badgeShape = RoundedCornerShape(17.dp)

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .height(52.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        SignInBackButton(onClick = onBackClick)

        Row(
            modifier = Modifier
                .height(30.dp)
                .background(colors.outline, badgeShape)
                .border(1.dp, colors.primaryFixedDim, badgeShape)
                .padding(horizontal = 14.dp),
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(
                imageVector = ShieldIcon,
                contentDescription = stringResource(R.string.app_security),
                tint = colors.tertiaryColor,
                modifier = Modifier.size(14.dp)
            )

            Text(
                text = stringResource(R.string.app_security),
                fontSize = 13.sp,
                fontWeight = FontWeight.SemiBold,
                color = colors.background,
                maxLines = 1
            )
        }
    }
}
