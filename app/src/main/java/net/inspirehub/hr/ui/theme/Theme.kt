package net.inspirehub.hr.ui.theme

import android.app.Activity
import android.content.Context
import android.content.ContextWrapper
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.SideEffect
import androidx.compose.ui.platform.LocalView
import androidx.core.view.WindowCompat
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color.Companion.Black
import androidx.compose.ui.graphics.Color.Companion.White
import androidx.compose.ui.graphics.Color.Companion.LightGray


private val LightColorScheme = lightColorScheme(
    tertiary = Light_Main_color,
    onBackground = Black,
    onSecondary = White,
    primaryContainer = White,
    outline = White,
    onSecondaryContainer = Black,
    surfaceVariant = lightWeekendAndPublicColor,
    surface = LightGray,
    surfaceTint = Medium_grey,
    surfaceDim = lightBottomSheetGray,
    error = light_error,
    onError = light_error_Transparency ,
    surfaceContainerHigh = Light_Lunch_card,
    onErrorContainer = Light_yellow,
    errorContainer = Light_yellow_Transparency,
    onSurfaceVariant = lightBottomSheetGray,
    surfaceContainerLowest = LightGray,
    surfaceBright = lightWeekendAndPublicColor,
    inverseSurface = LightGray,
    outlineVariant = White,
    onTertiary = Light_Main_color_Transparency,
    secondaryFixed = light_error_Transparency_background,
    primaryFixed = Light_button_background,
    primaryFixedDim = Light_line,
    onPrimaryFixedVariant = Light_sheet_scrim,
    scrim = Light_muted_text,
    surfaceContainer = Light_sunken ,
    background = Light_secondary_text,
    onSecondaryFixed = Light_muted_background,
    secondaryFixedDim = White,
    onSecondaryFixedVariant = Light_soft_line,
    tertiaryFixedDim = Light_main_line

    )

private val DarkColorScheme = darkColorScheme(
    tertiary = Dark_Main_color,
    onBackground = White,
    onSecondary = Black,
    primaryContainer = Dark_on_main_color,
    outline = Dark_scan_frame,
    onSecondaryContainer = Black,
    surfaceVariant = darkWeekendAndPublicColor,
    surface = Dark_grey,
    surfaceTint = Dark_grey,
    surfaceDim = Dark_grey,
    error = dark_error,
    onError = Dark_error_Transparency,
    surfaceContainerHigh = Dark_Lunch_card,
    onErrorContainer = Dark_yellow,
    errorContainer = Dark_yellow_Transparency,
    onSurfaceVariant = White,
    surfaceContainerLowest = White,
    surfaceBright = Dark_Lunch_card,
    inverseSurface = darkWeekendAndPublicColor,
    outlineVariant = darkWeekendAndPublicColor,
    onTertiary = Dark_Main_color_Transparency,
    secondaryFixed = Dark_error_Transparency_background,
    primaryFixed = Dark_button_background,
    primaryFixedDim = Dark_line,
    onPrimaryFixedVariant = Dark_sheet_scrim,
    scrim = Dark_muted_text,
    surfaceContainer = Dark_sunken,
    background = Dark_secondary_text,
    onSecondaryFixed = Dark_muted_background,
    secondaryFixedDim = Dark_page_background,
    onSecondaryFixedVariant = Dark_soft_line,
    tertiaryFixedDim = Dark_main_line
)

@Composable
fun HrTheme(
    darkMode: Boolean,
    content: @Composable () -> Unit
) {
    val colorScheme = if (darkMode) DarkColorScheme else LightColorScheme

    // System bar icons follow the in-app dark mode preference, not the system one:
    // dark icons in light mode, light icons in dark mode.
    val view = LocalView.current
    if (!view.isInEditMode) {
        SideEffect {
            val window = view.context.findActivity()?.window ?: return@SideEffect
            WindowCompat.getInsetsController(window, view).apply {
                isAppearanceLightStatusBars = !darkMode
                isAppearanceLightNavigationBars = !darkMode
            }
        }
    }

    MaterialTheme(
        colorScheme = colorScheme,
        typography = Typography,
        content = content
    )
}

private tailrec fun Context.findActivity(): Activity? = when (this) {
    is Activity -> this
    is ContextWrapper -> baseContext.findActivity()
    else -> null
}