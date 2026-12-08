package net.inspirehub.hr.bottom_app_bar

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.inspirehub.hr.appColors


@Composable
fun BottomBarItem(
    modifier: Modifier = Modifier,
    icon: @Composable () -> Unit,
    label: String,
    selected: Boolean,
    onClick: () -> Unit
) {
    val color = appColors()
    val tint = if (selected) color.tertiaryColor else  color.surfaceColor
    val background = if (selected) color.tertiaryColor.copy(alpha = 0.30f) else  color.transparent

    Column(
        modifier = modifier
            .heightIn(min = 56.dp)
            .clickable(onClick = onClick),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        CompositionLocalProvider(
            LocalContentColor provides tint
        ) {
            Box (
                modifier = Modifier
                    .width(50.dp)
                    .height(30.dp)
                    .background(background, RoundedCornerShape(50)),
                contentAlignment = Alignment.Center
            ){
                icon()
            }
        }

        Text(
            text = label,
            color = tint,
            fontSize = 10.5.sp,
            maxLines = 1,
            fontWeight = FontWeight.SemiBold
        )
    }
}