package net.inspirehub.hr.check_in_out.components

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ShareLocation
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import net.inspirehub.hr.R
import net.inspirehub.hr.appColors

@Composable
fun OutSideCompany(
    attendanceStatus : String
){

    val colors = appColors()


    Column (
        modifier = Modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ){
        Icon(
            Icons.Default.ShareLocation,
            contentDescription = attendanceStatus,
            modifier = Modifier.size(30.dp),
            tint = colors.error
        )

        Spacer(modifier = Modifier.height(6.dp))

        Text(
            text = stringResource(R.string.outside_company_range) + " " +
                    when (attendanceStatus) {
                        "checked_in" -> stringResource(R.string.check_out)
                        "checked_out" -> stringResource(R.string.check_in)
                        else -> "..."
                    },
            color = colors.error,
            textAlign = TextAlign.Center
        )
        Spacer(modifier = Modifier.height(10.dp))
    }
}