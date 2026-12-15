package net.inspirehub.hr.drawer

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationDrawerItem
import androidx.compose.material3.NavigationDrawerItemDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.inspirehub.hr.appColors
import net.inspirehub.hr.utils.convertToArabicDigits


@Composable
fun DrawerItem(
    label: String,
    icon: ImageVector,
    selected: Boolean,
    onClick: () -> Unit,
    badgeCount: Int = 0
) {
    val colors = appColors()

    NavigationDrawerItem(
        label = {
            Text(
            text = label,
            fontSize = 15.sp,
            fontWeight = FontWeight.SemiBold
        ) },
        icon = {
            Box(
                modifier = Modifier
                    .size(36.dp)
                    .background(
                        if (selected) colors.tertiaryColor else colors.onTertiary,
                        RoundedCornerShape(12.dp)),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    icon,
                    contentDescription = label,
                    modifier = Modifier.size(19.dp)
                )
            }
        },
        // Shown at the end of the row, after the label, only while there is something to count.
        badge = if (badgeCount > 0) {
            { DrawerItemBadge(count = badgeCount) }
        } else null,
        selected = selected,
        onClick = onClick,
        modifier = Modifier
            .fillMaxWidth().padding(horizontal = 8.dp)
            .heightIn(min = 52.dp),
        shape = RoundedCornerShape(16.dp),
        colors = NavigationDrawerItemDefaults.colors(
            selectedContainerColor = colors.onTertiary,
            unselectedContainerColor = colors.transparent,
            selectedIconColor = colors.onSecondaryColor,
            selectedTextColor = colors.tertiaryColor,
            unselectedIconColor = colors.tertiaryColor,
            unselectedTextColor = colors.onBackgroundColor
        )
    )
}

/** The design's `.badge.pri`: brand-tinted pill with the count in the brand color. */
@Composable
private fun DrawerItemBadge(count: Int) {
    val colors = appColors()
    val isArabic = LocalConfiguration.current.locales[0].language == "ar"
    val text = if (isArabic) convertToArabicDigits(count.toString()) else count.toString()

    Box(
        modifier = Modifier
            .heightIn(min = 24.dp)
            .background(colors.onTertiary, RoundedCornerShape(8.dp))
            .padding(horizontal = 9.dp),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = text,
            color = colors.tertiaryColor,
            fontSize = 11.5.sp,
            fontWeight = FontWeight.Bold,
            maxLines = 1
        )
    }
}
