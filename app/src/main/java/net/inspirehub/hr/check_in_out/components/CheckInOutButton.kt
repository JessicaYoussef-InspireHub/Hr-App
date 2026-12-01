package net.inspirehub.hr.check_in_out.components

import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.filled.Check
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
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
fun CheckInOutButton(
    onClick: () -> Unit,
    isLoading: Boolean = false,
    enabled: Boolean = true,
    attendanceStatus : String
) {

    val colors = appColors()
    val ringColor =
        if (enabled && !isLoading)
            colors.tertiaryColor.copy(alpha = 0.45f)
    else
        colors.onBackgroundColor.copy(alpha = .12f)


    Box(
        modifier = Modifier
            .size(132.dp)
            .border(1.5.dp, ringColor, CircleShape),
        contentAlignment = Alignment.Center
    ) {
        Button(
            onClick = onClick,
            enabled = enabled && !isLoading,
            modifier = Modifier.size(108.dp),
            shape = CircleShape,
            contentPadding = PaddingValues(0.dp),
            colors = ButtonDefaults.buttonColors(
                containerColor = if (attendanceStatus == "checked_in") colors.tertiaryColor else colors.onSecondaryColor ,
                contentColor =  if (attendanceStatus == "checked_in") colors.onSecondaryColor else colors.tertiaryColor
            )
        ) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Center
            ) {
                Icon(
                    imageVector = if (attendanceStatus == "checked_in")
                        Icons.AutoMirrored.Filled.Logout
                    else
                        Icons.Default.Check,
                    contentDescription = attendanceStatus,
                    modifier = Modifier.size(30.dp)
                )

                Spacer(modifier = Modifier.height(6.dp))

                Text(
                    text = when (attendanceStatus) {
                            "checked_in" -> stringResource(R.string.check_out)
                            "checked_out" -> stringResource(R.string.check_in)
                            else -> "..."
                        },
                    fontSize = 13.sp,
                    fontWeight = FontWeight.SemiBold
                )
            }
        }
    }
}