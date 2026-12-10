package net.inspirehub.hr.check_in_out.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Info
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.inspirehub.hr.R
import net.inspirehub.hr.appColors

@Composable
fun SubTitleBatteryOptimization(){

    val colors = appColors()

    Column(
        modifier = Modifier.fillMaxWidth()
    ) {
        Text(
            text = stringResource(R.string.battery_optimization_message),
            fontSize = 14.sp,
            fontWeight = FontWeight.Normal,
            lineHeight = 21.sp,
            color = colors.onBackgroundColor.copy(alpha = 0.7f),
            modifier = Modifier.fillMaxWidth()
        )

        Card(
            modifier = Modifier.padding(top = 12.dp) .fillMaxWidth(),
            shape = RoundedCornerShape(14.dp),
            colors = CardDefaults.cardColors(containerColor = colors.transparent),
            border = BorderStroke(1.dp, colors.surfaceColor),
            elevation = CardDefaults.cardElevation(defaultElevation = 0.dp)
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 14.dp, vertical = 12.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalAlignment = Alignment.Top
            ) {

                Icon(
                    imageVector = Icons.Outlined.Info,
                    contentDescription = stringResource(R.string.battery_optimization),
                    tint = colors.tertiaryColor,
                    modifier = Modifier.size(16.dp)
                )
                Text(
                    stringResource(R.string.battery_optimization_note),
                    color = colors.onBackgroundColor.copy(alpha = 0.7f),
                    fontSize = 12.5.sp,
                    fontWeight = FontWeight.Normal,
                    lineHeight = 18.sp
                )
            }
        }
    }
}