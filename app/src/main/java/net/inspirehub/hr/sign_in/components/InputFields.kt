package net.inspirehub.hr.sign_in.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.selection.LocalTextSelectionColors
import androidx.compose.foundation.text.selection.TextSelectionColors
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.focus.FocusDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.inspirehub.hr.appColors
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import net.inspirehub.hr.EyeIcon
import net.inspirehub.hr.EyeOffIcon
import net.inspirehub.hr.LockIcon
import net.inspirehub.hr.MailIcon


/**
 * A Sign In field as in the design (`.qr-code .field`): leading mail or lock icon, surface fill,
 * line border; focused, it takes a main-color outline and a soft halo. [label] is the placeholder.
 */
@Composable
fun InputFields(
    value: String,
    onValueChange: (String) -> Unit,
    label: String,
    imeAction: ImeAction = ImeAction.Next,
    onImeAction: () -> Unit = {},
    isPassword: Boolean = false,
    isError: Boolean = false
) {
    val colors = appColors()
    val customTextSelectionColors = TextSelectionColors(
        handleColor = colors.onBackgroundColor,
        backgroundColor = colors.onBackgroundColor.copy(alpha = 0.4f)
    )

    val focusManager = LocalFocusManager.current
    val passwordVisible = remember { mutableStateOf(false) }
    val interactionSource = remember { MutableInteractionSource() }
    val isFocused by interactionSource.collectIsFocusedAsState()
    val shape = RoundedCornerShape(16.dp)



    CompositionLocalProvider(LocalTextSelectionColors provides customTextSelectionColors) {
        BasicTextField(
            value = value,
            onValueChange = onValueChange,
            modifier = Modifier.fillMaxWidth(),
            singleLine = true,
            maxLines = 1,
            interactionSource = interactionSource,
            textStyle = TextStyle(fontSize = 15.sp, color = colors.onBackgroundColor),
            cursorBrush = SolidColor(colors.onBackgroundColor),
            visualTransformation = if (isPassword && !passwordVisible.value)
                PasswordVisualTransformation()
            else
                VisualTransformation.None,

            keyboardOptions = KeyboardOptions.Default.copy(
                imeAction = imeAction,
                keyboardType = if (isPassword) KeyboardType.Password else KeyboardType.Email
            ),
            keyboardActions = KeyboardActions(
                onNext = {
                    focusManager.moveFocus(FocusDirection.Down)
                    onImeAction()
                },
                onDone = {
                    focusManager.clearFocus()
                    onImeAction()
                }
            ),
            decorationBox = { innerTextField ->
                Row(
                    modifier = Modifier
                        .drawBehind {
                            if (isFocused) {
                                // 4dp soft halo around the focused field.
                                val ring = 4.dp.toPx()
                                drawRoundRect(
                                    color = colors.onTertiary,
                                    topLeft = Offset(-ring, -ring),
                                    size = Size(size.width + ring * 2, size.height + ring * 2),
                                    cornerRadius = CornerRadius(16.dp.toPx() + ring)
                                )
                            }
                        }
                        .fillMaxWidth()
                        .heightIn(min = 54.dp)
                        // As in the design: an error tints the field red; focus still takes the main-color outline.
                        .background(if (isError) colors.onError else colors.outline, shape)
                        .border(
                            1.dp,
                            when {
                                isFocused -> colors.tertiaryColor
                                isError -> colors.error
                                else -> colors.primaryFixedDim
                            },
                            shape
                        )
                        // The eye button's own padding brings its icon to 16dp from the edge.
                        .padding(start = 16.dp, end = if (isPassword) 2.dp else 16.dp),
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = if (isPassword) LockIcon else MailIcon,
                        contentDescription = null,
                        tint = if (isFocused) colors.tertiaryColor else colors.scrim,
                        modifier = Modifier.size(20.dp)
                    )
                    Box(modifier = Modifier.weight(1f)) {
                        if (value.isEmpty()) {
                            Text(
                                text = label,
                                fontSize = 15.sp,
                                color = colors.scrim,
                                maxLines = 1
                            )
                        }
                        innerTextField()
                    }
                    if (isPassword) {
                        IconButton(onClick = { passwordVisible.value = !passwordVisible.value }) {
                            Icon(
                                imageVector = if (passwordVisible.value) EyeOffIcon else EyeIcon,
                                contentDescription = if (passwordVisible.value) "Hide password" else "Show password",
                                tint = colors.background,
                                modifier = Modifier.size(20.dp)
                            )
                        }
                    }
                }
            }
        )
    }
}
