package net.inspirehub.hr

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.dropShadow
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.graphics.shadow.Shadow
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.DpOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.flow.collectLatest
import net.inspirehub.hr.ui.theme.Dark_snackBar_background
import net.inspirehub.hr.ui.theme.Dark_snackBar_text
import net.inspirehub.hr.ui.theme.Light_snackBar_background
import net.inspirehub.hr.ui.theme.Light_snackBar_text
import net.inspirehub.hr.ui.theme.SnackShadowColor
import kotlin.time.Duration.Companion.milliseconds

/**
 * The design's app-wide snackBar (`UI.snack`). It sits above navigation, so a message shown
 * just before navigating stays on screen over the next one, as in the design.
 */
object AppSnack {
    private val _messages = MutableSharedFlow<String>(extraBufferCapacity = 1)
    val messages = _messages.asSharedFlow()

    fun show(message: String) {
        _messages.tryEmit(message)
    }
}

// CSS `ease`, the design's default transition curve.
private val CssEase = CubicBezierEasing(0.25f, 0.1f, 0.25f, 1f)


// The design's --shadow-2: 0 10px 30px rgba(20,30,20,.12).

/**
 * Draws [AppSnack] messages, as `.snack` in the design: 14dp from the sides and 16dp above the
 * navigation bar, 16dp corners, 14×16 padding, 13.5sp text. It rises 20dp and fades in over
 * 0.25s, stays 3.2s, then leaves the same way; a new message replaces the current one.
 */
@Composable
fun AppSnackHost() {
    val colors = appColors()
    val isDark = colors.onSecondaryColor.luminance() < 0.5f
    val rise = with(LocalDensity.current) { 20.dp.roundToPx() }

    var message by remember { mutableStateOf("") }
    var visible by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        AppSnack.messages.collectLatest {
            message = it
            visible = true
            delay(3200L.milliseconds)
            visible = false
        }
    }

    Box(
        modifier = Modifier.fillMaxSize(),
        contentAlignment = Alignment.BottomCenter
    ) {
        AnimatedVisibility(
            visible = visible,
            enter = fadeIn(tween(250, easing = CssEase)) +
                slideInVertically(tween(250, easing = CssEase)) { rise },
            exit = fadeOut(tween(250, easing = CssEase)) +
                slideOutVertically(tween(250, easing = CssEase)) { rise }
        ) {
            Box(
                modifier = Modifier
                    .navigationBarsPadding()
                    .padding(start = 14.dp, end = 14.dp, bottom = 16.dp)
                    .fillMaxWidth()
                    .dropShadow(
                        RoundedCornerShape(16.dp),
                        Shadow(radius = 30.dp, color = SnackShadowColor, offset = DpOffset(0.dp, 10.dp))
                    )
                    .background(
                        if (isDark) Dark_snackBar_background else Light_snackBar_background,
                        RoundedCornerShape(16.dp)
                    )
                    .padding(horizontal = 16.dp, vertical = 14.dp)
            ) {
                Text(
                    text = message,
                    style = TextStyle(
                        fontSize = 13.5.sp,
                        lineHeight = 19.sp,
                        color = if (isDark) Dark_snackBar_text else Light_snackBar_text
                    )
                )
            }
        }
    }
}
