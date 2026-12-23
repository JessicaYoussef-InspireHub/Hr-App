package net.inspirehub.hr.protection.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.inspirehub.hr.R
import net.inspirehub.hr.appColors

@Composable
fun StateRow(
    choice: ProtectionChoice,
    accent: Color,
    accentLine: Color
){

    val colors = appColors()
    val none = choice == ProtectionChoice.None

    Row(
        modifier = Modifier
            .padding(top = 8.dp)
            .height(30.dp)
            .background(if (none) colors.errorContainer else colors.onTertiary, RoundedCornerShape(15.dp))
            .border(1.dp, accentLine, RoundedCornerShape(15.dp))
            .padding(horizontal = 13.dp),
        horizontalArrangement = Arrangement.spacedBy(7.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier
                .size(8.dp)
                .drawBehind {
                    if (!none) drawCircle(colors.onTertiary, radius = size.minDimension / 2 + 3.dp.toPx())
                    drawCircle(accent)
                }
        )
        Text(
            text = stringResource(
                when (choice) {
                    ProtectionChoice.Fingerprint -> R.string.fingerprint_selected
                    ProtectionChoice.PinCode -> R.string.pin_code_selected
                    ProtectionChoice.None -> R.string.not_protected
                }
            ),
            fontSize = 12.5.sp,
            lineHeight = 16.sp,
            fontWeight = FontWeight.Bold,
            color = accent,
            maxLines = 1
        )
    }
}