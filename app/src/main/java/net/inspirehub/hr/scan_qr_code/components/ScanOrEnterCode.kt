package net.inspirehub.hr.scan_qr_code.components

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedContentTransitionScope.SlideDirection
import androidx.compose.animation.SizeTransform
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.tween
import androidx.compose.animation.core.updateTransition
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.HorizontalDivider
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import net.inspirehub.hr.KeyIcon
import net.inspirehub.hr.R
import net.inspirehub.hr.ScanIcon
import net.inspirehub.hr.appColors

/** The "Scan QR Code" | "Enter Code" tabs and the content of the selected one, moving as one animation. */
@Composable
fun ScanOrEnterCode(
    scanContent: @Composable ColumnScope.() -> Unit,
    enterCodeContent: @Composable ColumnScope.() -> Unit
) {
    val colors = appColors()
    val isRtl = LocalLayoutDirection.current == LayoutDirection.Rtl
    var isEnterCode by rememberSaveable { mutableStateOf(false) }

    // One transition drives the indicator and the content, so they always move together.
    val transition = updateTransition(targetState = isEnterCode, label = "scanOrEnterCode")
    val indicatorPosition by transition.animateFloat(
        transitionSpec = { tween(300, easing = CubicBezierEasing(0.2f, 0.8f, 0.2f, 1f)) },
        label = "indicator"
    ) { enterCode -> if (enterCode) 1f else 0f }

    Box(
        modifier = Modifier
            .padding(top = 12.dp)
            .fillMaxWidth()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(bottom = 1.dp)
                .selectableGroup()
        ) {
            ScanOrEnterCodeTab(
                icon = ScanIcon,
                label = stringResource(R.string.scan_qr_code),
                isSelected = !isEnterCode,
                onClick = { isEnterCode = false },
                modifier = Modifier.weight(1f)
            )
            ScanOrEnterCodeTab(
                icon = KeyIcon,
                label = stringResource(R.string.enter_code),
                isSelected = isEnterCode,
                onClick = { isEnterCode = true },
                modifier = Modifier.weight(1f)
            )
        }

        HorizontalDivider(
            thickness = 1.dp,
            color = colors.primaryFixedDim,
            modifier = Modifier.align(Alignment.BottomCenter)
        )

        // Indicator: the middle 56% of the selected tab, sitting over the divider.
        Box(
            modifier = Modifier
                .align(Alignment.BottomStart)
                .fillMaxWidth(0.5f)
                .graphicsLayer {
                    translationX = size.width * indicatorPosition * (if (isRtl) -1 else 1)
                },
            contentAlignment = Alignment.Center
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth(0.56f)
                    .height(3.dp)
                    .background(colors.tertiaryColor, RoundedCornerShape(topStart = 3.dp, topEnd = 3.dp))
            )
        }
    }

    // The content follows the indicator: forward to "Enter Code", back to "Scan QR Code".
    transition.AnimatedContent(
        transitionSpec = {
            val direction = if (targetState) SlideDirection.Start else SlideDirection.End
            val slide = tween<IntOffset>(300, easing = CubicBezierEasing(0.2f, 0.8f, 0.2f, 1f))
            val fade = tween<Float>(300, easing = CubicBezierEasing(0.2f, 0.8f, 0.2f, 1f))
            (slideIntoContainer(direction, slide) + fadeIn(fade))
                .togetherWith(slideOutOfContainer(direction, slide) + fadeOut(fade))
                .using(SizeTransform(clip = false) { _, _ -> tween(300, easing = CubicBezierEasing(0.2f, 0.8f, 0.2f, 1f)) })
        },
        modifier = Modifier.fillMaxWidth()
    ) { enterCode ->
        Column(
            modifier = Modifier.fillMaxWidth(),
            content = if (enterCode) enterCodeContent else scanContent
        )
    }
}