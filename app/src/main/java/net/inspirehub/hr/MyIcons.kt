package net.inspirehub.hr

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.graphics.vector.addPathNodes
import androidx.compose.ui.unit.dp


fun outlineIcon(
    name: String,
    path: String,
    strokeWidth: Float = 1.8f,
    autoMirror: Boolean = false
): ImageVector =
    ImageVector.Builder(
        name = name,
        defaultWidth = 24.dp,
        defaultHeight = 24.dp,
        viewportWidth = 24f,
        viewportHeight = 24f,
        autoMirror = autoMirror
    ).addPath(
        pathData = addPathNodes(path),
        stroke = SolidColor(Color.Black),
        strokeLineWidth = strokeWidth,
        strokeLineCap = StrokeCap.Round,
        strokeLineJoin = StrokeJoin.Round
    ).build()


private const val SCAN_PATH =
    "M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3M7 12h10"

val ScanIcon = outlineIcon(name = "Scan", path = SCAN_PATH)

// Step icons for the "How it works" strip: drawn with a 2px stroke, as in the design.
val ScanStepIcon = outlineIcon(name = "ScanStep", path = SCAN_PATH, strokeWidth = 2f)

val UsersIcon = outlineIcon(
    name = "Users",
    path = "M5.5 8a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0" +
        "M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.5c1.9.8 3 2.6 3 5.5",
    strokeWidth = 2f
)

val LoginIcon = outlineIcon(
    name = "Login",
    path = "M15 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3",
    strokeWidth = 2f,
    autoMirror = true
)

val HelpIcon = outlineIcon(
    name = "Help",
    path = "M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0" +
        "M9.5 9a2.5 2.5 0 0 1 5 .5c0 1.7-2.5 2-2.5 3.5M12 17h.01"
)

val PasteIcon = outlineIcon(
    name = "Paste",
    path = "M9 3h6a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" +
        "M16 5h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2",
    strokeWidth = 2f
)

val QrIcon = outlineIcon(
    name = "Qr",
    path = "M4.5 3h4a1.5 1.5 0 0 1 1.5 1.5v4a1.5 1.5 0 0 1-1.5 1.5h-4a1.5 1.5 0 0 1-1.5-1.5v-4a1.5 1.5 0 0 1 1.5-1.5z" +
        "M15.5 3h4a1.5 1.5 0 0 1 1.5 1.5v4a1.5 1.5 0 0 1-1.5 1.5h-4a1.5 1.5 0 0 1-1.5-1.5v-4a1.5 1.5 0 0 1 1.5-1.5z" +
        "M4.5 14h4a1.5 1.5 0 0 1 1.5 1.5v4a1.5 1.5 0 0 1-1.5 1.5h-4a1.5 1.5 0 0 1-1.5-1.5v-4a1.5 1.5 0 0 1 1.5-1.5z" +
        "M14 14h3v3M21 14v.01M14 21h3M21 18v3h-1",
    strokeWidth = 1.5f
)

val CameraIcon = outlineIcon(
    name = "Camera",
    path = "M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM8.5 13.5a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0"
)

val GlobeIcon = outlineIcon(
    name = "Globe",
    path = "M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0" +
        "M3 12h18M12 3c2.6 2.8 3.8 6 3.8 9s-1.2 6.2-3.8 9c-2.6-2.8-3.8-6-3.8-9S9.4 5.8 12 3z"
)

private const val KEY_PATH = "M4 15a4 4 0 1 0 8 0a4 4 0 1 0-8 0M11 12l9-9M17 6l3 3M15 8l2 2"

val KeyIcon = outlineIcon(name = "Key", path = KEY_PATH)

// The key inside the Enter Code card's emblem, drawn with a 2px stroke as in the design.
val KeyEmblemIcon = outlineIcon(name = "KeyEmblem", path = KEY_PATH, strokeWidth = 2f)

val BuildingIcon = outlineIcon(
    name = "Building",
    path = "M3 21h18M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M15 9h2a2 2 0 0 1 2 2v10M9 7h2M9 11h2M9 15h2"
)

val ForwardIcon = outlineIcon(
    name = "Forward",
    path = "M5 12h14M13 6l6 6-6 6",
    autoMirror = true
)