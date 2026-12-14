package net.inspirehub.hr.check_in_out.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.WarningAmber
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.inspirehub.hr.R
import net.inspirehub.hr.appColors

@Composable
fun BatteryWarningCard(
    onActionClick: () -> Unit,
) {
    val colors = appColors()

    Row(
        modifier = Modifier
            .padding(top = 12.dp)
            .fillMaxWidth()
            .background(colors.secondaryFixed, RoundedCornerShape(16.dp))
            .border(1.dp, colors.error.copy(alpha = 0.2f), RoundedCornerShape(16.dp))
            .clickable { onActionClick() }
            .padding(horizontal = 12.dp, vertical = 10.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {

        Surface(
            modifier = Modifier.size(36.dp),
            shape = RoundedCornerShape(12.dp),
            color = colors.onError
        ) {

            Box(
                modifier = Modifier.fillMaxSize(),
                contentAlignment = Alignment.Center
            ) {

                Icon(
                    imageVector = Icons.Outlined.WarningAmber,
                    contentDescription = null,
                    tint = colors.error,
                    modifier = Modifier.size(19.dp)
                )
            }
        }

        Column(
            modifier = Modifier.weight(1f),
            verticalArrangement = Arrangement.spacedBy(4.dp)
        ) {

            Text(
                text = stringResource(R.string.battery_optimization_warning_title),
                color = colors.error,
                fontSize = 13.5.sp,
                fontWeight = FontWeight.Bold,
            )


            Text(
                text = stringResource(R.string.battery_optimization_warning_message),
                color = colors.onBackgroundColor.copy(alpha = 0.7f),
                fontSize = 11.5.sp,
                fontWeight = FontWeight.Normal,
                lineHeight = 16.sp,
                modifier = Modifier
                    .padding(top = 4.dp).fillMaxWidth()
            )
        }

        Text(
            text = stringResource(R.string.battery_optimization_allow),
            color = colors.tertiaryColor,
            fontSize = 13.sp,
            fontWeight = FontWeight.Bold,
            textAlign = TextAlign.Center
        )
    }
}