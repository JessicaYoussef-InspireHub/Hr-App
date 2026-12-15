package net.inspirehub.hr

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import android.annotation.SuppressLint
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.LocalRippleConfiguration
import androidx.compose.runtime.CompositionLocalProvider


@Composable
fun SmallButtons(
    onConfirm: () -> Unit,
    onDismiss: (() -> Unit)? = null,
    confirmButtonText: String,
    dismissButtonText: String? = null,
    isLoading: Boolean = false,
    @SuppressLint("ModifierParameter") modifier: Modifier = Modifier,
    differentSizeButton : Boolean = false
) {
    val colors = appColors()

    // No ripple on either button; clicks still work.
    CompositionLocalProvider(LocalRippleConfiguration provides null) {
        Row(
            modifier = modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.Center
        ) {
            Button(
                // Stays enabled while loading so its colors don't switch to the disabled
                // palette; the click is ignored instead.
                onClick = { if (!isLoading) onConfirm() },
                modifier = if ( differentSizeButton )
                    Modifier.height(48.dp).weight(1.5f)
                            else
                    Modifier.height(48.dp).weight(1f),
                colors = ButtonDefaults.buttonColors(
                    contentColor = colors.onSecondaryColor,
                    containerColor = colors.tertiaryColor
                ),
                contentPadding = PaddingValues(horizontal = 20.dp, vertical = 0.dp),

                shape = RoundedCornerShape(16.dp)
            ) {
                if (isLoading) {
                    // In place of the label. SmallLoading() can't be used here: its 40dp
                    // padding leaves no room inside a 48dp button, and its tertiary color
                    // matches this button's background.
                    CircularProgressIndicator(
                        modifier = Modifier.size(22.dp),
                        color = colors.onSecondaryColor,
                        strokeWidth = 2.5.dp
                    )
                } else {
                    Text(
                        confirmButtonText,
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            }

            if (dismissButtonText != null) {
                Spacer(modifier = Modifier.width(8.dp))
                Button(
                    onClick = { onDismiss?.invoke() },
                    modifier = Modifier.height(48.dp).weight(1f),
                    border = BorderStroke(1.5.dp, colors.surfaceColor),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = colors.surfaceVariant,
                        contentColor = colors.onBackgroundColor
                    ),
                    shape = RoundedCornerShape(16.dp)
                ) {
                    Text(
                        dismissButtonText,
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            }
        }
    }
}

@Composable
fun FullButton(
    modifier: Modifier = Modifier,
    onClick: () -> Unit,
    label: String,
    isLoading: Boolean = false,
    enabled: Boolean = true,
    containerColor: Color = appColors().tertiaryColor,
    contentColor: Color = appColors().onSecondaryColor,
    border: BorderStroke? = null
) {

    Button(
        onClick = onClick,
        enabled = enabled && !isLoading,
        modifier = modifier.fillMaxWidth(),
        border = border,
        colors = ButtonDefaults.buttonColors(
            containerColor = containerColor,
            contentColor = contentColor
        ),
        shape = RoundedCornerShape(8.dp)

    ) {
        Text(
            text = label,
            fontSize = 15.sp,
            fontWeight = FontWeight.Bold
        )
    }
}