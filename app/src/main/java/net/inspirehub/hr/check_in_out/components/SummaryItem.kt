package net.inspirehub.hr.check_in_out.components

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.inspirehub.hr.appColors

@Composable
fun SummaryItem(
    modifier: Modifier,
    title: String,
    value: String,
    highlight: Boolean
) {
    val colors = appColors()

    Column(
        modifier = modifier,
        verticalArrangement = Arrangement.spacedBy(3.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {

        Text(
            text = title,
            color = colors.onBackgroundColor.copy(alpha = 0.7f),
            fontSize = 11.5.sp,
            fontWeight = FontWeight.SemiBold
        )

        Text(
            text = value,
            color = if (highlight) colors.tertiaryColor else colors.onBackgroundColor,
            fontSize = 16.sp,
            fontWeight = FontWeight.Bold
        )
    }
}