package net.inspirehub.hr.sign_in.components

import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.inspirehub.hr.R
import net.inspirehub.hr.appColors

@Composable
fun SignInTitle(){

    val colors = appColors()

    Text(
        text = stringResource(R.string.welcome),
        fontSize = 24.sp,
        lineHeight = 30.sp,
        letterSpacing = (-0.4).sp,
        fontWeight = FontWeight.ExtraBold,
        color = colors.onBackgroundColor,
        textAlign = TextAlign.Center,
        modifier = Modifier.fillMaxWidth()
            .padding(top = 8.dp)
    )
    Text(
        text = stringResource(R.string.sign_in_with_your_work_account_to_continue),
        fontSize = 14.sp,
        lineHeight = 20.sp,
        color = colors.background,
        textAlign = TextAlign.Center,
        modifier = Modifier.fillMaxWidth()
            .padding(top = 6.dp)
    )
}