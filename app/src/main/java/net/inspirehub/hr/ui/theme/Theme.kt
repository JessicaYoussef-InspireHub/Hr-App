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
import androidx.compose.ui.graphics.Color.Companion.Gray
import androidx.compose.ui.graphics.Color.Companion.LightGray


private val LightColorScheme = lightColorScheme(
    tertiary = Light_Main_color,
    onBackground = Black,
    onSecondary = White,
    onSecondaryContainer = Black,
    onTertiaryContainer = White,
    surfaceVariant = lightWeekendAndPublicColor,
    inverseOnSurface = LightGray,
    surface = LightGray,
    surfaceTint = Medium_grey,
    surfaceDim = lightBottomSheetGray,
    error = light_error,
    onError = light_error_Transparency ,
    onSurface = Gray,
    surfaceContainerHigh = Light_Lunch_card,
    inversePrimary = Light_green,
    scrim = Dark_green,
    onErrorContainer = Light_yellow,
    errorContainer = Light_yellow_Transparency,
    surfaceContainer = PresentColor,
    surfaceContainerHighest = AbsentColor,
    surfaceContainerLow = LateColor,
    outline = AlertPermission,
    onSurfaceVariant = lightBottomSheetGray,
    surfaceBright = lightWeekendAndPublicColor,
    inverseSurface = LightGray,
    surfaceContainerLowest = LightGray,
    outlineVariant = White,
    onTertiaryFixed = workHoursColor,
    onTertiary = Light_Main_color_Transparency,
    secondaryFixed = light_error_Transparency_background,
    primaryFixed = Light_button_background,
    primaryFixedDim = Light_line,
    onPrimaryFixedVariant = Light_sheet_scrim


)

private val DarkColorScheme = darkColorScheme(
    tertiary = Dark_Main_color,
    onBackground = White,
    onSecondary = Black,
    onSecondaryContainer = Black,
    onTertiaryContainer = White,
    surfaceVariant = darkWeekendAndPublicColor,
    inverseOnSurface = LightGray,
    surface = Dark_grey,
    surfaceTint = Dark_grey,
    surfaceDim = Dark_grey,
    error = dark_error,
    onError = Dark_error_Transparency,
    onSurface = Gray,
    surfaceContainerHigh = Dark_Lunch_card,
    inversePrimary = Light_green,
    scrim = Dark_green,
    onErrorContainer = Dark_yellow,
    errorContainer = Dark_yellow_Transparency,
    surfaceContainer = PresentColor,
    surfaceContainerHighest = AbsentColor,
    surfaceContainerLow = LateColor,
    outline = AlertPermission,
    onSurfaceVariant = White,
    surfaceContainerLowest = White,
    surfaceBright = Dark_Lunch_card,
    inverseSurface = darkWeekendAndPublicColor,
    outlineVariant = darkWeekendAndPublicColor,
    onTertiaryFixed = workHoursColor,
    onTertiary = Dark_Main_color_Transparency,
    secondaryFixed = Dark_error_Transparency_background,
    primaryFixed = Dark_button_background,
    primaryFixedDim = Dark_line,
    onPrimaryFixedVariant = Dark_sheet_scrim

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
