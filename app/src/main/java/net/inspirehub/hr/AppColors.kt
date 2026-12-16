package net.inspirehub.hr


import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
data class AppColors(
    val tertiaryColor: Color,
    val onBackgroundColor: Color,
    val onSecondaryColor: Color,
    val surfaceVariant: Color,
    val inverseOnSurface: Color,
    val surfaceColor : Color,
    val error : Color,
    val transparent: Color,
    val surfaceContainerHigh : Color,
    val inversePrimary: Color,
    val scrim: Color,
    val onErrorContainer : Color,
    val errorContainer : Color,
    val onSecondaryContainer : Color,
    val surfaceDim : Color,
    val onTertiaryContainer : Color,
    val surfaceTint : Color,
    val surfaceContainer : Color,
    val surfaceContainerHighest : Color,
    val surfaceContainerLow : Color,
    val outline : Color,
    val onSurface : Color,
    val onSurfaceVariant : Color,
    val surfaceBright : Color,
    val  inverseSurface : Color,
    val surfaceContainerLowest : Color,
    val onTertiaryFixed : Color,
    val onTertiary: Color,
    val onError: Color,
    val outlineVariant: Color,
    val secondaryFixed: Color,
    val primaryFixed: Color, // small button background
    val primaryFixedDim: Color, // thin lines and borders
    val onPrimaryFixedVariant: Color // dim behind bottom sheets

)

@Composable
fun appColors(): AppColors {
    return AppColors(
        tertiaryColor = MaterialTheme.colorScheme.tertiary,
        onSecondaryColor = MaterialTheme.colorScheme.onSecondary,
        inverseOnSurface = MaterialTheme.colorScheme.inverseOnSurface,
        onBackgroundColor = MaterialTheme.colorScheme.onBackground,
        transparent = Color.Transparent,
        surfaceVariant = MaterialTheme.colorScheme.surfaceVariant,
        surfaceColor = MaterialTheme.colorScheme.surface,
        error = MaterialTheme.colorScheme.error,
        surfaceContainerHigh = MaterialTheme.colorScheme.surfaceContainerHigh,
        inversePrimary = MaterialTheme.colorScheme.inversePrimary,
        scrim = MaterialTheme.colorScheme.scrim,
        onErrorContainer = MaterialTheme.colorScheme.onErrorContainer,
        errorContainer = MaterialTheme.colorScheme.errorContainer,
        onSecondaryContainer = MaterialTheme.colorScheme.onSecondaryContainer,
        surfaceDim = MaterialTheme.colorScheme.surfaceDim,
        onTertiaryContainer = MaterialTheme.colorScheme.onTertiaryContainer,
        surfaceTint = MaterialTheme.colorScheme.surfaceTint,
        surfaceContainer = MaterialTheme.colorScheme.surfaceContainer,
        surfaceContainerHighest = MaterialTheme.colorScheme.surfaceContainerHighest,
        surfaceContainerLow = MaterialTheme.colorScheme.surfaceContainerLow,
        outline = MaterialTheme.colorScheme.outline,
        onSurface = MaterialTheme.colorScheme.onSurface,
        onSurfaceVariant = MaterialTheme.colorScheme.onSurfaceVariant,
        surfaceBright = MaterialTheme.colorScheme.surfaceBright,
        inverseSurface = MaterialTheme.colorScheme.inverseSurface,
        surfaceContainerLowest = MaterialTheme.colorScheme.surfaceContainerLowest,
        onTertiaryFixed = MaterialTheme.colorScheme.onTertiaryFixed,
        onTertiary = MaterialTheme.colorScheme.onTertiary,
        onError = MaterialTheme.colorScheme.onError,
        outlineVariant  = MaterialTheme.colorScheme.outlineVariant,
        secondaryFixed  = MaterialTheme.colorScheme.secondaryFixed,
        primaryFixed = MaterialTheme.colorScheme.primaryFixed,
        primaryFixedDim = MaterialTheme.colorScheme.primaryFixedDim,
        onPrimaryFixedVariant = MaterialTheme.colorScheme.onPrimaryFixedVariant

    )
}
