package net.inspirehub.hr.check_in_out.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import net.inspirehub.hr.R
import net.inspirehub.hr.appColors

@Composable
fun AttendanceStatusCard(
    attendanceStatus: String,
    checkInTime: String,
    checkOutTime: String
) {
    val colors = appColors()

    Row(
        modifier = Modifier
            .padding(top = 10.dp)
            .heightIn(min = 40.dp)
        .background( colors.transparent, RoundedCornerShape(50))
        .border(1.dp, colors.tertiaryColor, RoundedCornerShape(50))
        .padding(horizontal = 16.dp),
    horizontalArrangement = Arrangement.spacedBy(10.dp),
    verticalAlignment = Alignment.CenterVertically


    ) {
        if (
            attendanceStatus == "checked_in" || attendanceStatus == "checked_out"
        ) {
            Box(
                modifier = Modifier
                    .size(8.dp)
                    .background(
                        color = colors.tertiaryColor,
                        shape = CircleShape
                    )
            )
        }

        Text(
            text = when (attendanceStatus) {
                "checked_in" -> stringResource(R.string.checked_in) + " - $checkInTime"

                "checked_out" ->  stringResource(R.string.checked_out) + " - $checkOutTime"

                else -> "..."
            },
            color = colors.tertiaryColor,
            fontSize = 14.5.sp,
            fontWeight = FontWeight.Black
        )
    }
}