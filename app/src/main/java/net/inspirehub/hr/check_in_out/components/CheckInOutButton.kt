package net.inspirehub.hr.check_in_out.components

import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.filled.Check
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.inspirehub.hr.R
import net.inspirehub.hr.appColors

// CSS "ease-out", used by the mockup's ring pulse.
private val EaseOut = CubicBezierEasing(0f, 0f, 0.58f, 1f)

@Composable
fun CheckInOutButton(
    onClick: () -> Unit,
    isLoading: Boolean = false,
    enabled: Boolean = true,
    attendanceStatus : String
) {

    val colors = appColors()
    val isCheckedIn = attendanceStatus == "checked_in"
    val isActive = enabled && !isLoading
    val isDark = colors.onSecondaryColor.luminance() < 0.5f

    // Ring: thin brand-colored outline with a soft brand fill 10dp inside it.
    val ringLine =
        if (isActive) colors.tertiaryColor.copy(alpha = 0.30f)
        else colors.onBackgroundColor.copy(alpha = 0.10f)
    val ringFill =
        if (isActive) colors.tertiaryColor.copy(alpha = 0.13f)
        else Color.Transparent

    // Core: dark (light) disc to check in, brand disc to check out, muted when disabled.
    val coreColor = if (isCheckedIn) colors.tertiaryColor else colors.onBackgroundColor
    val coreContent = colors.onSecondaryColor
    val disabledCore = colors.onBackgroundColor.copy(alpha = 0.06f)
    val disabledContent = colors.onBackgroundColor.copy(alpha = 0.45f)
    val shadowColor = when {
        isCheckedIn && !isDark -> colors.tertiaryColor.copy(alpha = 0.25f)
        isCheckedIn -> Color.Black.copy(alpha = 0.40f)
        else -> Color.Black.copy(alpha = 0.22f)
    }

    // Ring pulse: scale 0.92 → 1.04 and fade 1 → 0.5 every 2.4s, only while active.
    val pulse = rememberInfiniteTransition(label = "checkInOutPulse")
    val pulseProgress by pulse.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 2400, easing = EaseOut),
            repeatMode = RepeatMode.Restart
        ),
        label = "checkInOutPulseProgress"
    )
    val ringScale = if (isActive) 0.92f + 0.12f * pulseProgress else 1f
    val ringAlpha = if (isActive) 1f - 0.5f * pulseProgress else 1f

    // Core presses down slightly while touched.
    val interactionSource = remember { MutableInteractionSource() }
    val isPressed by interactionSource.collectIsPressedAsState()
    val coreScale by animateFloatAsState(
        targetValue = if (isPressed) 0.95f else 1f,
        animationSpec = tween(durationMillis = 120),
        label = "checkInOutPress"
    )

    Box(
        modifier = Modifier.size(150.dp),
        contentAlignment = Alignment.Center
    ) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .graphicsLayer {
                    scaleX = ringScale
                    scaleY = ringScale
                    alpha = ringAlpha
                }
                .border(1.5.dp, ringLine, CircleShape)
                .padding(10.dp)
                .background(ringFill, CircleShape)
        )

        Button(
            onClick = onClick,
            enabled = enabled && !isLoading,
            interactionSource = interactionSource,
            modifier = Modifier
                .size(116.dp)
                .graphicsLayer {
                    scaleX = coreScale
                    scaleY = coreScale
                }
                .then(
                    if (isActive) Modifier.shadow(
                        elevation = 14.dp,
                        shape = CircleShape,
                        ambientColor = shadowColor,
                        spotColor = shadowColor
                    ) else Modifier
                ),
            shape = CircleShape,
            contentPadding = PaddingValues(0.dp),
            elevation = ButtonDefaults.buttonElevation(
                defaultElevation = 0.dp,
                pressedElevation = 0.dp,
                focusedElevation = 0.dp,
                hoveredElevation = 0.dp,
                disabledElevation = 0.dp
            ),
            colors = ButtonDefaults.buttonColors(
                containerColor = coreColor,
                contentColor = coreContent,
                disabledContainerColor = disabledCore,
                disabledContentColor = disabledContent
            )
        ) {
            if (isLoading) {
                CheckInOutSpinner(
                    arcColor = colors.tertiaryColor,
                    trackColor = colors.tertiaryColor.copy(alpha = 0.13f)
                )
            } else {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center
                ) {
                    Icon(
                        imageVector = if (isCheckedIn)
                            Icons.AutoMirrored.Filled.Logout
                        else
                            Icons.Default.Check,
                        contentDescription = attendanceStatus,
                        modifier = Modifier.size(32.dp)
                    )

                    Spacer(modifier = Modifier.height(6.dp))

                    Text(
                        text = when (attendanceStatus) {
                            "checked_in" -> stringResource(R.string.check_out)
                            "checked_out" -> stringResource(R.string.check_in)
                            else -> "..."
                        },
                        fontSize = 13.5.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            }
        }
    }
}

// The mockup's loader: a 34dp ring with a quarter arc spinning every 0.8s.
@Composable
private fun CheckInOutSpinner(arcColor: Color, trackColor: Color) {
    val spin = rememberInfiniteTransition(label = "checkInOutSpinner")
    val angle by spin.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 800, easing = LinearEasing)
        ),
        label = "checkInOutSpinnerAngle"
    )
    Canvas(
        modifier = Modifier
            .size(34.dp)
            .rotate(angle)
    ) {
        val stroke = 3.dp.toPx()
        val inset = stroke / 2
        val arcSize = Size(size.width - stroke, size.height - stroke)
        val topLeft = Offset(inset, inset)
        drawArc(trackColor, 0f, 360f, false, topLeft, arcSize, style = Stroke(stroke))
        drawArc(
            arcColor, -135f, 90f, false, topLeft, arcSize,
            style = Stroke(stroke, cap = StrokeCap.Butt)
        )
    }
}