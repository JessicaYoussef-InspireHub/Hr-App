package net.inspirehub.hr

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp

@Composable
fun ButtonClose(
    onClick: () -> Unit
){
    val colors = appColors()

    Button(
        onClick = onClick,
        shape = RoundedCornerShape(14.dp),
        colors = ButtonDefaults.buttonColors(
            containerColor = colors.primaryFixed,
            contentColor =  colors.onBackgroundColor.copy(alpha = 0.92f)
        ),
        border = BorderStroke(1.dp, colors.primaryFixedDim),
        contentPadding = PaddingValues(0.dp),
        modifier = Modifier.size(42.dp)
    ) {
        Icon(
            imageVector = Icons.Default.Close,
            contentDescription = stringResource(R.string.close),
            modifier = Modifier.size(18.dp)
        )
    }
}