package net.inspirehub.hr.scan_qr_code.components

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
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.selection.LocalTextSelectionColors
import androidx.compose.foundation.text.selection.TextSelectionColors
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.LocalClipboard
import androidx.compose.runtime.rememberCoroutineScope
import kotlinx.coroutines.launch
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.inspirehub.hr.BuildingIcon
import net.inspirehub.hr.PasteIcon
import net.inspirehub.hr.R
import net.inspirehub.hr.appColors

/**
 * The company code field of the Enter Code card: building icon, text, paste button.
 * Focused, it takes a main-color outline and a soft halo.
 */
@Composable
fun CompanyCodeField(
    value: String,
    onValueChange: (String) -> Unit,
    onImeAction: () -> Unit
) {
    val colors = appColors()
    val clipboard = LocalClipboard.current
    val scope = rememberCoroutineScope()
    val interactionSource = remember { MutableInteractionSource() }
    val isFocused by interactionSource.collectIsFocusedAsState()
    val shape = RoundedCornerShape(16.dp)

    val selectionColors = TextSelectionColors(
        handleColor = colors.onBackgroundColor,
        backgroundColor = colors.onBackgroundColor.copy(alpha = 0.4f)
    )

    CompositionLocalProvider(LocalTextSelectionColors provides selectionColors) {
        BasicTextField(
            value = value,
            onValueChange = onValueChange,
            singleLine = true,
            interactionSource = interactionSource,
            textStyle = TextStyle(fontSize = 15.sp, color = colors.onBackgroundColor),
            cursorBrush = SolidColor(colors.onBackgroundColor),
            keyboardOptions = KeyboardOptions(imeAction = ImeAction.Done),
            keyboardActions = KeyboardActions(onDone = { onImeAction() }),
            modifier = Modifier.fillMaxWidth(),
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
                        .background(colors.outline, shape)
                        .border(1.dp, if (isFocused) colors.tertiaryColor else colors.primaryFixedDim, shape)
                        .padding(start = 16.dp, end = 4.dp),
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = BuildingIcon,
                        contentDescription = stringResource(R.string.company_code),
                        tint = if (isFocused) colors.tertiaryColor else colors.scrim,
                        modifier = Modifier.size(20.dp)
                    )
                    Box(modifier = Modifier.weight(1f)) {
                        if (value.isEmpty()) {
                            Text(
                                text = stringResource(R.string.paste_your_company_code),
                                fontSize = 15.sp,
                                color = colors.scrim,
                                maxLines = 1
                            )
                        }
                        innerTextField()
                    }
                    IconButton(
                        onClick = {
                            scope.launch {
                                clipboard.getClipEntry()?.clipData
                                    ?.takeIf { it.itemCount > 0 }
                                    ?.getItemAt(0)?.text?.toString()
                                    ?.let(onValueChange)
                            }
                        }
                    ) {
                        Icon(
                            imageVector = PasteIcon,
                            contentDescription = stringResource(R.string.paste),
                            tint = colors.tertiaryColor,
                            modifier = Modifier.size(20.dp)
                        )
                    }
                }
            }
        )
    }
}