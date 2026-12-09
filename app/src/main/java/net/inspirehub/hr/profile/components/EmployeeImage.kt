package net.inspirehub.hr.profile.components

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import coil.compose.AsyncImage
import coil.decode.SvgDecoder
import coil.request.ImageRequest

/**
 * Draws the employee photo decoded from the Employee Profile API, or [fallback] when there is
 * no photo, or it cannot be decoded. Shared by the Profile header, Drawer and Bottom Bar.
 */
@Composable
fun EmployeeImage(
    imageBytes: ByteArray?,
    contentDescription: String?,
    modifier: Modifier = Modifier,
    fallback: @Composable () -> Unit
) {
    val context = LocalContext.current
    var imageFailed by remember(imageBytes) { mutableStateOf(false) }

    val imageRequest = remember(imageBytes) {
        imageBytes?.let { bytes ->
            ImageRequest.Builder(context)
                .data(bytes)
                .apply { if (bytes.looksLikeSvg()) decoderFactory(SvgDecoder.Factory()) }
                .crossfade(true)
                .build()
        }
    }

    if (imageRequest != null && !imageFailed) {
        AsyncImage(
            model = imageRequest,
            contentDescription = contentDescription,
            contentScale = ContentScale.Crop,
            onError = { imageFailed = true },
            modifier = modifier.fillMaxSize()
        )
    } else {
        fallback()
    }
}

/** Odoo returns an SVG placeholder when the employee has no photo. */
private fun ByteArray.looksLikeSvg(): Boolean {
    val head = String(this, 0, minOf(size, 1024), Charsets.UTF_8).trimStart()
    return head.startsWith("<svg", ignoreCase = true) ||
            (head.startsWith("<?xml", ignoreCase = true) && head.contains("<svg", ignoreCase = true))
}
