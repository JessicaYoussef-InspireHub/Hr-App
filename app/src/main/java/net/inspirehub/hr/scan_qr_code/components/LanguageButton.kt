package net.inspirehub.hr.scan_qr_code.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Public
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import net.inspirehub.hr.R
import net.inspirehub.hr.appColors

@Composable
fun LanguageButton(){

    val colors = appColors()
    var showLanguagePicker by remember { mutableStateOf(false) }

    Button(
        onClick = { showLanguagePicker = true },
        shape = RoundedCornerShape(14.dp),
        colors = ButtonDefaults.buttonColors(
            containerColor = colors.primaryFixed,
            contentColor = colors.onBackgroundColor.copy(alpha = 0.92f)
        ),
        border = BorderStroke(1.dp, colors.primaryFixedDim),
        contentPadding = PaddingValues(horizontal = 0.dp, vertical = 0.dp),
        modifier = Modifier.size(42.dp)
    ) {
        Icon(
            imageVector = Icons.Outlined.Public,
            contentDescription = stringResource(R.string.language),
            tint = colors.onBackgroundColor.copy(alpha = 0.92f),
            modifier = Modifier.size(20.dp)
        )
    }

    if (showLanguagePicker) {
        LanguagePickerSheet(onDismiss = { showLanguagePicker = false })
    }
}