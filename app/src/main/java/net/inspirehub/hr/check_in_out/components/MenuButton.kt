package net.inspirehub.hr.check_in_out.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Menu
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import net.inspirehub.hr.appColors

@Composable
fun MenuButton(
    onClick: () -> Unit
) {

    val colors = appColors()

    Box(
        modifier = Modifier
            .size(42.dp)
            .background(
                colors.surfaceVariant,
                RoundedCornerShape(14.dp)
            )
            .border(
                1.dp, colors.surfaceColor, RoundedCornerShape(14.dp)
            )
            .clickable { onClick() },
        contentAlignment = Alignment.Center,
    ) {
        Icon(
            imageVector = Icons.Default.Menu,
            contentDescription = "Open menu",
            tint = colors.onBackgroundColor,
            modifier = Modifier.size(22.dp)
        )
    }
}