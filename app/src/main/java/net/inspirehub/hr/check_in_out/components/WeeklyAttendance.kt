package net.inspirehub.hr.check_in_out.components

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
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
import java.util.Calendar

@Composable
fun WeeklyAttendance() {

    val colors = appColors()
    val days = listOf(
        R.string.sun,
        R.string.mon,
        R.string.tue,
        R.string.wed,
        R.string.thu
    ).map { stringResource(it) }

    // Get current day: Sunday = 0, Monday = 1, etc.
    val todayIndex = Calendar.getInstance().get(Calendar.DAY_OF_WEEK) - 1


    Row (
        modifier = Modifier
            .padding(top = 20.dp).fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ){
        Text(
            stringResource(R.string.this_week),
            fontSize = 11.5.sp,
            fontWeight = FontWeight.Bold,
            letterSpacing = 1.1.sp,
            color = colors.onBackgroundColor.copy(alpha = 0.55f)
        )
        Row(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.Top
        ) {
            days.forEachIndexed { index, day ->

                val isToday = index == todayIndex
                val isPastDay = index < todayIndex

                val indicatorColor = when {
                    isToday -> colors.onBackgroundColor
                    isPastDay -> colors.tertiaryColor
                    else -> colors.tertiaryColor.copy(alpha = 0.30f)
                }

                Column(
                    verticalArrangement = Arrangement.spacedBy(3.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Box(
                        modifier = Modifier
                            .width(28.dp)
                            .height(5.dp)
                            .background(indicatorColor , shape = RoundedCornerShape(50.dp)),
                    )

                    Text(
                        text = day,
                        color = if (isToday) colors.onBackgroundColor else colors.onBackgroundColor.copy(alpha = 0.7f),
                        fontSize = 10.5.sp,
                        fontWeight = if (isToday)
                            FontWeight.ExtraBold
                        else
                            FontWeight.SemiBold
                    )
                }
            }
        }
    }
}