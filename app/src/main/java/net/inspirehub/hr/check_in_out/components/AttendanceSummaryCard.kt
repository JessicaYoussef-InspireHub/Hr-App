package net.inspirehub.hr.check_in_out.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import net.inspirehub.hr.R
import net.inspirehub.hr.appColors


@Composable
fun AttendanceSummaryCard(
    attendanceStatus: String,
    checkInTime: String,
    checkOutTime: String,
    /** Relative date of the API check-in timestamp ("Today", "Yesterday", "3 days ago"…); null when there is none. */
    checkInDate: String? = null,
    /** Relative date of the API check-out timestamp; null when there is none. */
    checkOutDate: String? = null
) {

    val colors = appColors()

    /*
     * Visibility only: while the employee is checked in, the API's last check-out belongs to an
     * earlier session, so it is not shown. The data itself is left untouched in the ViewModel.
     */
    val showCheckOut = attendanceStatus != "checked_in"

    Card(
        modifier = Modifier
            .padding(top = 20.dp).fillMaxWidth(),
        shape = RoundedCornerShape(20.dp),
        colors = CardDefaults.cardColors(containerColor = colors.surfaceVariant),
        border = BorderStroke(1.dp, colors.surfaceColor),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 8.dp, vertical = 14.dp),
            horizontalArrangement = Arrangement.Start,
            verticalAlignment = Alignment.CenterVertically

        ) {

            SummaryItem(
                modifier = Modifier.weight(1f),
                title = stringResource(R.string.check_in),
                subtitle = checkInDate.orEmpty(),
                value = checkInTime,
                highlight = false
            )

            Box(
                modifier = Modifier
                    .width(1.dp)
                    .height(42.dp)
                    .background(colors.surfaceColor)
            )

            SummaryItem(
                modifier = Modifier.weight(1f),
                title = stringResource(R.string.check_out),
                subtitle = if (showCheckOut) checkOutDate.orEmpty() else "",
                value = if (showCheckOut) checkOutTime else "-- : --",
                highlight = false
            )

            Box(
                modifier = Modifier
                    .width(1.dp)
                    .height(42.dp)
                    .background(colors.surfaceColor)
            )

            SummaryItem(
                modifier = Modifier.weight(1f),
                title = stringResource(R.string.status),
                subtitle = "", // keeps the status in line with the two times

                value = when (attendanceStatus) {
                    "checked_in" -> stringResource(R.string.check_in)
                    "checked_out" -> stringResource(R.string.check_out)
                    else -> "..."
                },
                highlight = true
            )
        }
    }
}