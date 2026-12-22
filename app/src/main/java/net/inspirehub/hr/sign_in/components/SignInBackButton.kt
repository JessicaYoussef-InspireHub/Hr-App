package net.inspirehub.hr.sign_in.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import net.inspirehub.hr.BackArrowIcon
import net.inspirehub.hr.appColors

@Composable
fun SignInBackButton(
    onClick: () -> Unit
) {
    val colors = appColors()

    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
            .size(42.dp)
            .clip(RoundedCornerShape(13.dp))
            .background(colors.primaryFixed, RoundedCornerShape(13.dp))
            .border(1.dp, colors.primaryFixedDim, RoundedCornerShape(13.dp))
            .clickable(role = Role.Button, onClick = onClick)
    ) {
        BackArrowIcon(
            tint = colors.onBackgroundColor,
            contentDescription = "Back",
            modifier = Modifier.size(20.dp)
        )
    }
}