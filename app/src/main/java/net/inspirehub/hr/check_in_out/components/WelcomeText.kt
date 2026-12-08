package net.inspirehub.hr.check_in_out.components

import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.inspirehub.hr.appColors

@Composable
fun WelcomeText(
    label : String
){

    val colors = appColors()

    Text(
        text = label,
        color = colors.onBackgroundColor.copy(alpha = 0.7f),
        fontSize = 14.sp,
        fontWeight = FontWeight.Normal,
        lineHeight = 20.sp,
        modifier = Modifier.padding(top = 4.dp).fillMaxWidth()
    )
}