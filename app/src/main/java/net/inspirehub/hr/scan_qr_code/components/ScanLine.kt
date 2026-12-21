package net.inspirehub.hr.scan_qr_code.components

import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.dropShadow
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.shadow.Shadow
import androidx.compose.ui.unit.dp
import net.inspirehub.hr.appColors


@Composable
fun ScanLine(
    modifier: Modifier = Modifier
) {

    val colors = appColors()

    val position = rememberInfiniteTransition(label = "scanLine").animateFloat(
        initialValue = 0.3f,
        targetValue = 0.7f,
        animationSpec = infiniteRepeatable(
            animation = tween(1100, easing = CubicBezierEasing(0.42f, 0f, 0.58f, 1f)),
            repeatMode = RepeatMode.Reverse
        ),
        label = "scanLinePosition"
    )

    Box(
        modifier = modifier
            // The frame is 130dp tall inside its 1dp border.
            .graphicsLayer { translationY = 1.dp.toPx() + 130.dp.toPx() * position.value }
            .padding(horizontal = 21.dp)
            .fillMaxWidth()
            .height(2.dp)
            .dropShadow(
                RoundedCornerShape(0.dp),
                Shadow(
                    radius = 12.dp,
                    spread = 3.dp,
                    color = colors.tertiaryColor.copy(alpha = 0.5f))
            )
            .background(color = colors.tertiaryColor)
    )
}