package net.inspirehub.hr.utils

import androidx.compose.ui.graphics.Color

/** CSS `color-mix(in srgb, a p, b)`: mixes premultiplied colors, so translucent colors mix as in the design. */
fun colorMix(a: Color, b: Color, p: Float): Color {
    val alpha = a.alpha * p + b.alpha * (1 - p)
    if (alpha == 0f) return Color.Transparent
    fun channel(x: Float, y: Float) = (x * a.alpha * p + y * b.alpha * (1 - p)) / alpha
    return Color(channel(a.red, b.red), channel(a.green, b.green), channel(a.blue, b.blue), alpha)
}
