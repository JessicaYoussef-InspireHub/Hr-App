package net.inspirehub.hr.scan_qr_code.components

import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import net.inspirehub.hr.appColors

/** The design's neutral colors for the Scan QR header and language picker, which the app theme has no equivalent for. */
data class ScanQrHeaderColors(
    val line: Color,
    val stepBackground: Color,
    val stepText: Color,
    val currentStepText: Color,
    val buttonBackground: Color,
    val buttonIcon: Color,
    val sheetBackground: Color,
    val sheetText: Color,
    val scrim: Color
)

@Composable
fun scanQrHeaderColors(): ScanQrHeaderColors =
    if (appColors().onSecondaryColor.luminance() < 0.5f) DarkHeaderColors else LightHeaderColors

private val LightHeaderColors = ScanQrHeaderColors(
    line = Color(0xFFE4E7E1),
    stepBackground = Color.White,
    stepText = Color(0xFF8E938A),
    currentStepText = Color.White,
    buttonBackground = Color(0xFFF5F5F5),
    buttonIcon = Color(0xFF151714),
    sheetBackground = Color.White,
    sheetText = Color(0xFF151714),
    scrim = Color(0x7A0C120C)
)

private val DarkHeaderColors = ScanQrHeaderColors(
    line = Color(0xFF2A302A),
    stepBackground = Color(0xFF161A16),
    stepText = Color(0xFF737B70),
    currentStepText = Color(0xFF0E1A0D),
    buttonBackground = Color(0xFF1E231E),
    buttonIcon = Color(0xFFECF1EA),
    sheetBackground = Color(0xFF161A16),
    sheetText = Color(0xFFECF1EA),
    scrim = Color(0x99000000)
)
