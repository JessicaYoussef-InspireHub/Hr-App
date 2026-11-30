package net.inspirehub.hr.check_in_out.components

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.VerticalDivider
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import net.inspirehub.hr.R
import net.inspirehub.hr.appColors


@Composable
fun AttendanceSummaryCard(
    attendanceStatus : String,
    checkInTime: String,
    checkOutTime: String
){

    val colors = appColors()

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(26.dp))
            .background( colors.surfaceVariant)
            .padding(vertical = 15.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {

        SummaryItem(
            modifier = Modifier.weight(1f),
            title = stringResource(R.string.check_in),
            value = checkInTime,
            highlight = false
        )

        VerticalDivider(
            thickness = 2.dp,
            modifier = Modifier.height(40.dp),
            color = colors.onBackgroundColor.copy(alpha = 0.12f)
        )

        SummaryItem(
            modifier = Modifier.weight(1f),
            title = stringResource(R.string.check_out),
            value = checkOutTime,
            highlight = false
        )

        VerticalDivider(
            thickness = 2.dp,
            modifier = Modifier.height(40.dp),
            color = colors.onBackgroundColor.copy(alpha = 0.12f)
        )

        SummaryItem(
            modifier = Modifier.weight(1f),
            title = stringResource(R.string.status),
            value = when (attendanceStatus) {
                "checked_in" -> stringResource(R.string.check_in)
                "checked_out" -> stringResource(R.string.check_out)
                else -> "..."
            },
            highlight = true
        )
    }
}