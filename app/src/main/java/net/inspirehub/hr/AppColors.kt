package net.inspirehub.hr


import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

data class AppColors(
    val tertiaryColor: Color,
    val onBackgroundColor: Color,
    val onSecondaryColor: Color,
    val surfaceVariant: Color,
    val surfaceColor : Color,
    val error : Color,
    val transparent: Color,
    val surfaceContainerHigh : Color,
    val onErrorContainer : Color,
    val errorContainer : Color,
    val onSecondaryContainer : Color,
    val surfaceDim : Color,
    val surfaceTint : Color,
    val onSurfaceVariant : Color,
    val surfaceBright : Color,
    val  inverseSurface : Color,
    val surfaceContainerLowest : Color,
    val onTertiary: Color,
    val onError: Color,
    val outlineVariant: Color,
    val secondaryFixed: Color,
    val primaryFixed: Color, // small button background
    val primaryFixedDim: Color, // thin lines and borders
    val onPrimaryFixedVariant: Color, // dim behind bottom sheets
    val scrim: Color,
    val surfaceContainer: Color,
    val background: Color,
    val primaryContainer: Color,
    val outline: Color,
    val onSecondaryFixed: Color,
    val secondaryFixedDim: Color, // page background
    val onSecondaryFixedVariant: Color, // soft dividers
    val tertiaryFixedDim: Color // faint main-color lines and rings

)

@Composable
fun appColors(): AppColors {
    return AppColors(
        tertiaryColor = MaterialTheme.colorScheme.tertiary,
        onSecondaryColor = MaterialTheme.colorScheme.onSecondary,
        onBackgroundColor = MaterialTheme.colorScheme.onBackground,
        transparent = Color.Transparent,
        surfaceVariant = MaterialTheme.colorScheme.surfaceVariant,
        surfaceColor = MaterialTheme.colorScheme.surface,
        error = MaterialTheme.colorScheme.error,
        surfaceContainerHigh = MaterialTheme.colorScheme.surfaceContainerHigh,
        onErrorContainer = MaterialTheme.colorScheme.onErrorContainer,
        errorContainer = MaterialTheme.colorScheme.errorContainer,
        onSecondaryContainer = MaterialTheme.colorScheme.onSecondaryContainer,
        surfaceDim = MaterialTheme.colorScheme.surfaceDim,
        surfaceTint = MaterialTheme.colorScheme.surfaceTint,
        onSurfaceVariant = MaterialTheme.colorScheme.onSurfaceVariant,
        surfaceBright = MaterialTheme.colorScheme.surfaceBright,
        inverseSurface = MaterialTheme.colorScheme.inverseSurface,
        surfaceContainerLowest = MaterialTheme.colorScheme.surfaceContainerLowest,
        onTertiary = MaterialTheme.colorScheme.onTertiary,
        onError = MaterialTheme.colorScheme.onError,
        outlineVariant  = MaterialTheme.colorScheme.outlineVariant,
        secondaryFixed  = MaterialTheme.colorScheme.secondaryFixed,
        primaryFixed = MaterialTheme.colorScheme.primaryFixed,
        primaryFixedDim = MaterialTheme.colorScheme.primaryFixedDim,
        onPrimaryFixedVariant = MaterialTheme.colorScheme.onPrimaryFixedVariant,
        scrim = MaterialTheme.colorScheme.scrim,
        surfaceContainer = MaterialTheme.colorScheme.surfaceContainer,
        background = MaterialTheme.colorScheme.background,
        primaryContainer = MaterialTheme.colorScheme.primaryContainer,
        outline = MaterialTheme.colorScheme.outline,
        onSecondaryFixed = MaterialTheme.colorScheme.onSecondaryFixed,
        secondaryFixedDim = MaterialTheme.colorScheme.secondaryFixedDim,
        onSecondaryFixedVariant = MaterialTheme.colorScheme.onSecondaryFixedVariant,
        tertiaryFixedDim = MaterialTheme.colorScheme.tertiaryFixedDim


    )
}
