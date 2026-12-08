package net.inspirehub.hr

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

@Composable
fun MyDialog(
    onConfirm: () -> Unit,
    onDismiss: (() -> Unit),
    title: String,
    subtitle: String,
    confirmButtonText: String,
    dismissButtonText: String? = null,
    isLoading: Boolean = false,
    subtitleContent: (@Composable () -> Unit)? = null,
    icon: ImageVector = Icons.Default.Close,
) {

    val colors = appColors()

    AlertDialog(
        containerColor = colors.surfaceVariant,
        onDismissRequest = {
            if (!isLoading) {
                onDismiss()
            }
        },
        title = {
            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.Center,
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Box(
                    modifier = Modifier
                        .size(60.dp)
                        .clip(CircleShape)
                        .background(colors.tertiaryColor.copy(alpha = 0.14f))
                        .clickable(enabled = !isLoading) {
                            onDismiss()
                        },
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = icon,
                        contentDescription = title,
                        tint = colors.tertiaryColor,
                        modifier = Modifier.size(28.dp)
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                Text(
                    title,
                    color = colors.onBackgroundColor,
                    fontSize = 19.sp,
                    fontWeight = FontWeight.ExtraBold,
                )
            }
        },
        text = {
            if (subtitleContent != null) {
                subtitleContent()
            } else {
                Text(
                    text = subtitle,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Normal,
                    color = colors.onBackgroundColor,
                    textAlign = TextAlign.Center
                )
            }
        },
        confirmButton = {
            SmallButtons(
                onConfirm = onConfirm,
                onDismiss = onDismiss,
                confirmButtonText = confirmButtonText,
                dismissButtonText = dismissButtonText,
                isLoading = isLoading
            )
        }
    )
}