package net.inspirehub.hr.utils

import android.util.Log
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccessTime
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.PersonOff
import androidx.compose.material.icons.filled.WorkHistory
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.stringResource
import net.inspirehub.hr.R
import net.inspirehub.hr.appColors
import net.inspirehub.hr.attendance.presentation.DayStatus
import androidx.core.graphics.toColorInt

data class AttendanceStatusUi(
    val color: Color,
    val text: String,
    val icon: ImageVector
)

fun String.toComposeColor(): Color {
    return try {
        Color(this.toColorInt())
    } catch (e: Exception) {
        Log.d("attendance color" , "error $e")
        Color.Gray
    }
}

@Composable
fun DayStatus.toUi(): AttendanceStatusUi {

    val colors = appColors()

    return when (this) {

        DayStatus.PRESENT -> AttendanceStatusUi(
            color = colors.surfaceContainer,
            text = stringResource(R.string.present),
            icon = Icons.Default.Person
        )

        DayStatus.LATE -> AttendanceStatusUi(
            color = colors.surfaceContainerLow,
            text = stringResource(R.string.late),
            icon = Icons.Default.AccessTime
        )

        DayStatus.ABSENT -> AttendanceStatusUi(
            color = colors.surfaceContainerHighest,
            text = stringResource(R.string.absent),
            icon = Icons.Default.PersonOff
        )

        DayStatus.IN_PROGRESS -> AttendanceStatusUi(
            color = colors.onTertiaryFixed,
            text = stringResource(R.string.in_progress),
            icon = Icons.Default.WorkHistory
        )
    }
}