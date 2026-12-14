package net.inspirehub.hr.check_in_out.components

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import net.inspirehub.hr.appColors

@Composable
fun SummaryItem(
    modifier: Modifier,
    title: String,
    value: String,
    highlight: Boolean,
    /** Line shown just above [value] (e.g. its date). "" keeps the space so rows stay aligned; null omits it. */
    subtitle: String? = null
) {
    val colors = appColors()

    Column(
        modifier = modifier,
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {

        Text(
            text = title,
            color = colors.onBackgroundColor.copy(alpha = 0.55f),
            fontSize = 11.5.sp,
            fontWeight = FontWeight.SemiBold
        )

        if (subtitle != null) {
            Text(
                text = subtitle,
                color = colors.onBackgroundColor.copy(alpha = 0.55f),
                fontSize = 11.sp,
                fontWeight = FontWeight.Medium,
                maxLines = 1
            )
        }

        Text(
            text = value,
            color = if (highlight) colors.tertiaryColor else colors.onBackgroundColor,
            fontSize = 16.sp,
            fontWeight = FontWeight.Bold
        )
    }
}