package net.inspirehub.hr

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.SnackbarData
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.inspirehub.hr.lunch.data.CustomSnackBarVisuals

@Composable
fun MySnackBar(
    snackBarData: SnackbarData,
    onViewCart: (() -> Unit)? = null,
    useOffset: Boolean
) {
    val custom = snackBarData.visuals as? CustomSnackBarVisuals
    val modifier = if (useOffset) {
        Modifier.padding(bottom = 10.dp)
    } else {
        // Scaffold already places the snackbar on top of the bottom bar (which includes the
        // system navigation inset). Lift it clear of the bar's floating profile button, which
        // rises 10dp above the bar, leaving a 10dp gap.
        Modifier.padding(bottom = 20.dp)
    }

    val colors = appColors()

    Row(
        modifier = modifier
            .fillMaxWidth()
            .shadow(
                elevation = 12.dp,
                shape =RoundedCornerShape(16.dp),
                ambientColor = colors.onSecondaryColor,
                spotColor = colors.onSecondaryColor
            )
            .background(color = colors.onBackgroundColor, shape = RoundedCornerShape(16.dp))
            .padding(horizontal = 16.dp, vertical = 14.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text(
            text = snackBarData.visuals.message,
            style = TextStyle(
                fontSize = 13.5.sp,
                lineHeight = 19.sp,
                fontWeight = FontWeight.Normal,
                letterSpacing = 0.sp,
                color = colors.onSecondaryColor
            ),
            modifier = Modifier.weight(1f)
        )

        if (custom?.showViewCart == true && onViewCart != null) {
            Text(
                text = stringResource(R.string.view_cart),
                modifier = Modifier.clickable {
                    onViewCart()
                    snackBarData.dismiss()
                },
                style = TextStyle(
                    fontSize = 13.5.sp,
                    lineHeight = 19.sp,
                    fontWeight = FontWeight.Normal,
                    letterSpacing = 0.sp,
                    color = colors.onSecondaryColor
                ).copy(
                    fontWeight = FontWeight.Bold,
                    color = colors.tertiaryColor
                )
            )
        }
    }
}