package net.inspirehub.hr

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.LayoutDirection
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
    autoMirror: Boolean = false,
    strokeCap: StrokeCap = StrokeCap.Round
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
        strokeLineCap = strokeCap,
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
/**
 * The boxed back button's arrow, drawn on a Canvas as in the design (`M19 12H5M11 6l-6 6 6 6`
 * on a 24 grid, 1.8 stroke, round ends and corners). Mirrored for Arabic.
 */
@Composable
fun BackArrowIcon(
    tint: Color,
    modifier: Modifier = Modifier,
    contentDescription: String? = null
) {
    val isRtl = LocalLayoutDirection.current == LayoutDirection.Rtl

    Canvas(
        modifier = modifier
            .size(24.dp)
            .then(
                if (contentDescription != null) {
                    Modifier.semantics { this.contentDescription = contentDescription }
                } else Modifier
            )
    ) {
        // Everything is measured on the design's 24×24 grid, then scaled to the real size.
        val unit = size.minDimension / 24f
        val arrow = Path().apply {
            // Shaft
            moveTo(19f * unit, 12f * unit)
            lineTo(5f * unit, 12f * unit)
            // Head
            moveTo(11f * unit, 6f * unit)
            lineTo(5f * unit, 12f * unit)
            lineTo(11f * unit, 18f * unit)
        }
        scale(scaleX = if (isRtl) -1f else 1f, scaleY = 1f) {
            drawPath(
                path = arrow,
                color = tint,
                style = Stroke(
                    width = 1.8f * unit,
                    cap = StrokeCap.Round,
                    join = StrokeJoin.Round
                )
            )
        }
    }
}

// The check inside a completed onboarding step, drawn with a 3px stroke as in the design.
val StepDoneIcon = outlineIcon(
    name = "StepDone",
    path = "M5 12.5l4.5 4.5L19 7.5",
    strokeWidth = 3f
)

private const val CIRCLE_PATH = "M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0"

// The user inside the Sign In card's emblem, drawn with a 2px stroke as in the design.
val UserEmblemIcon = outlineIcon(
    name = "UserEmblem",
    path = "M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7",
    strokeWidth = 2f
)

val MailIcon = outlineIcon(
    name = "Mail",
    path = "M6 5h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM4 7l8 6 8-6"
)

val LockIcon = outlineIcon(
    name = "Lock",
    path = "M7 10h10a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-5a3 3 0 0 1 3-3z" +
        "M8 10V7a4 4 0 0 1 8 0v3M10.8 15.5a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0"
)

val EyeIcon = outlineIcon(
    name = "Eye",
    path = "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0"
)

val EyeOffIcon = outlineIcon(
    name = "EyeOff",
    path = "M9.9 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-2.8 3.6" +
        "M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6M3 3l18 18M9.9 9.9a3 3 0 0 0 4.2 4.2"
)

val InfoIcon = outlineIcon(name = "Info", path = CIRCLE_PATH + "M12 11v6M12 7.5v.1")

val AlertCircleIcon = outlineIcon(name = "AlertCircle", path = CIRCLE_PATH + "M12 7.5v5.5M12 16.5v.1")

// The check in the "Workspace connected" badge, drawn with a 2.2px stroke as in the design.
val CheckCircleIcon = outlineIcon(
    name = "CheckCircle",
    path = CIRCLE_PATH + "M8.5 12.3l2.3 2.3 4.7-4.8",
    strokeWidth = 2.2f
)

// Material's ErrorOutline redrawn as an outline: a ring from radius 8 to 10 (radius 9, 2 wide),
// a 2×6 bar from y 7 to 13 and a 2×2 dot from y 15 to 17, with square ends like the original.
val ErrorIcon = outlineIcon(
    name = "Error",
    path = CIRCLE_PATH + "M12 7V13M12 15V17",
    strokeWidth = 2f,
    strokeCap = StrokeCap.Butt
)

// The check beside the selected option in a picker, drawn with a 2.4px stroke as in the design.
val SelectedCheckIcon = outlineIcon(
    name = "SelectedCheck",
    path = "M5 12.5l4.5 4.5L19 7.5",
    strokeWidth = 2.4f
)

// The warning triangle of an attention dialog, as in the design.
val WarningIcon = outlineIcon(
    name = "Warning",
    path = "M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"
)

// Protection screen icons, as in the design.
private const val FINGERPRINT_PATH =
    "M6.5 6.8A7.5 7.5 0 0 1 19.5 12v1.5M4.6 10a7.6 7.6 0 0 0-.1 1.5c0 2 .4 3.7 1.1 5.2" +
        "M8.3 19.5c-.9-2-1.3-4.3-1.3-7.5a5 5 0 0 1 10 0c0 2.6-.2 4.6-.6 6.3" +
        "M12 12c0 3.4.5 6 1.4 8M9.5 12a2.5 2.5 0 0 1 5 0c0 1.2 0 2.4-.1 3.5M19.3 16.5c-.2 1-.5 2-.8 2.8"

// In the fingerprint option's tile (1.7 stroke) and in the protection emblem (1.8 stroke).
val FingerprintOptionIcon = outlineIcon(name = "FingerprintOption", path = FINGERPRINT_PATH, strokeWidth = 1.7f)
val FingerprintIcon = outlineIcon(name = "Fingerprint", path = FINGERPRINT_PATH)

val PinLockIcon = outlineIcon(
    name = "PinLock",
    path = "M7 10h10a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-5a3 3 0 0 1 3-3z" +
        "M8 10V7a4 4 0 0 1 8 0v3M9 15.5h.01M12 15.5h.01M15 15.5h.01"
)

val UnlockIcon = outlineIcon(
    name = "Unlock",
    path = "M7 10h10a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-5a3 3 0 0 1 3-3zM8 10V7a4 4 0 0 1 7.7-1.5"
)

// The shield in the "App security" chip, drawn with a 2.2px stroke as in the design.
val ShieldIcon = outlineIcon(name = "Shield", path = "M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z", strokeWidth = 2.2f)

// The small check and warning in the protection emblem's badge and the option's radio (3.2 stroke).
val BadgeCheckIcon = outlineIcon(name = "BadgeCheck", path = "M5 12.5l4.5 4.5L19 7.5", strokeWidth = 3.2f)
val BadgeWarningIcon = outlineIcon(
    name = "BadgeWarning",
    path = "M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01",
    strokeWidth = 3.2f
)

// The arrow on the protection screen's Continue button (2.2 stroke); mirrored for Arabic.
val ForwardBoldIcon = outlineIcon(name = "ForwardBold", path = "M5 12h14M13 6l6 6-6 6", strokeWidth = 2.2f, autoMirror = true)
