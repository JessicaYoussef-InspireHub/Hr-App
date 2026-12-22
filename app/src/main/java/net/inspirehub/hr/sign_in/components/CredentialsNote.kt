package net.inspirehub.hr.sign_in.components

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
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.inspirehub.hr.InfoIcon
import net.inspirehub.hr.R
import net.inspirehub.hr.appColors

@Composable
fun CredentialsNote(){

    val colors = appColors()

    Row(
        modifier = Modifier
            .padding(top = 12.dp)
            .fillMaxWidth()
            .background(colors.onSecondaryFixed, RoundedCornerShape(16.dp))
            .border(1.dp, colors.primaryFixedDim, RoundedCornerShape(16.dp))
            .padding(horizontal = 14.dp, vertical = 12.dp),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(
            imageVector = InfoIcon,
            contentDescription = null,
            tint = colors.tertiaryColor,
            modifier = Modifier.size(18.dp)
        )
        Text(
            text = stringResource(R.string.use_the_email_and_password_provided_by_your_hr_team),
            fontSize = 12.5.sp,
            lineHeight = 17.sp,
            color = colors.background
        )
    }
}