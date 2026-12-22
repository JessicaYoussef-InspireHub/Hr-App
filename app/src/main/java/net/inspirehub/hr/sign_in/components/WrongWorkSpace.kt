package net.inspirehub.hr.sign_in.components

import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.LinkAnnotation
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextLinkStyles
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.withLink
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.inspirehub.hr.R
import net.inspirehub.hr.appColors

@Composable
fun WrongWorkSpace(
    onScanAgain: () -> Unit
){

    val colors = appColors()

    Text(
        text = buildAnnotatedString {
            append(stringResource(R.string.wrong_workspace))
            append(" ")
            withLink(
                LinkAnnotation.Clickable(
                    tag = "scan_again",
                    styles = TextLinkStyles(
                        SpanStyle(
                            color = colors.tertiaryColor,
                            fontWeight = FontWeight.Bold
                        )
                    ),
                    linkInteractionListener = {
                        onScanAgain()
                    }  )
            ) {
                append( stringResource(R.string.scan_qr_code_again) )
            }
        },
        fontSize = 12.5.sp,
        lineHeight = 18.sp,
        color = colors.background,
        textAlign = TextAlign.Center,
        modifier = Modifier.fillMaxWidth()
            .padding(top = 16.dp)
    )
}