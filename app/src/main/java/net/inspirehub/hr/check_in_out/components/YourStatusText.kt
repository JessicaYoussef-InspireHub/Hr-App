package net.inspirehub.hr.check_in_out.components

import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.sp
import net.inspirehub.hr.R
import net.inspirehub.hr.appColors

@Composable
fun YourStatusText(
    attendanceStatus: String
) {

    val colors = appColors()

    Text(
        text = buildAnnotatedString {

            withStyle(SpanStyle(color = colors.tertiaryColor)) {
                append(
                    when (attendanceStatus) {
                        "checked_in" -> stringResource(R.string.you_are_in_first_line)
                        "checked_out" -> stringResource(R.string.Day)
                        else -> stringResource(R.string.loading)
                    }
                )
            }
            append("\n")
            append(
                when (attendanceStatus) {
                    "checked_in" ->   stringResource(R.string.you_are_in_second_line)
                    "checked_out" ->  stringResource(R.string.done)
                    else -> " "
                })
        },
        color = colors.onBackgroundColor,
        fontSize = if (attendanceStatus == "checked_in" || attendanceStatus == "checked_out") 120.sp else 90.sp,
        lineHeight = if ( attendanceStatus == "checked_out" ) 110.sp else 100.sp,
        fontWeight = FontWeight.ExtraBold
    )
}