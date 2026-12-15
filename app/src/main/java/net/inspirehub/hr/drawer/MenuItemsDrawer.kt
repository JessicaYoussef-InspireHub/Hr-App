package net.inspirehub.hr.drawer

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccessTime
import androidx.compose.material.icons.outlined.AccountBalanceWallet
import androidx.compose.material.icons.outlined.BeachAccess
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.HourglassEmpty
import androidx.compose.material.icons.outlined.Notifications
import androidx.compose.material.icons.outlined.Restaurant
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.ui.Alignment
import androidx.compose.ui.res.stringResource
import net.inspirehub.hr.R

@Composable
fun MenuItemsDrawer(
    currentRoute: String?,
    onNavigate: (String) -> Unit,
    unreadNotifications: Int = 0
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .verticalScroll(rememberScrollState()),
        verticalArrangement = Arrangement.spacedBy(4.dp),
        horizontalAlignment = Alignment.Start
    ) {
        Spacer(modifier = Modifier.height(8.dp))

        DrawerItem(
            label = stringResource(R.string.home),
            icon = Icons.Outlined.Home,
            selected = currentRoute == "CheckInOutScreen",
            onClick = { onNavigate("CheckInOutScreen") }
        )

        DrawerItem(
            label = stringResource(R.string.time_off),
            icon = Icons.Outlined.BeachAccess,
            selected = currentRoute == "TimeOffScreen",
            onClick = { onNavigate("TimeOffScreen") }
        )

        DrawerItem(
            label = stringResource(R.string.attendanceHistory),
            icon = Icons.Default.AccessTime,
            selected = currentRoute == "AttendanceScreen",
            onClick = { onNavigate("AttendanceScreen") }
        )

        DrawerItem(
            label = stringResource(R.string.deduction),
            icon = Icons.Outlined.HourglassEmpty,
            selected = currentRoute == "DeductionScreen",
            onClick = { onNavigate("DeductionScreen") }
        )

        DrawerItem(
            label = stringResource(R.string.expenses),
            icon = Icons.Outlined.AccountBalanceWallet,
            selected = currentRoute == "ExpensesScreen",
            onClick = { onNavigate("ExpensesScreen") }
        )

        DrawerItem(
            label = stringResource(R.string.lunch),
            icon = Icons.Outlined.Restaurant,
            selected = currentRoute == "LunchScreen",
            onClick = { onNavigate("LunchScreen") }
        )

        DrawerItem(
            label = stringResource(R.string.notification),
            icon = Icons.Outlined.Notifications,
            selected = currentRoute == "NotificationsScreen",
            onClick = { onNavigate("NotificationsScreen") },
            badgeCount = unreadNotifications
        )

        DrawerItem(
            label = stringResource(R.string.settings),
            icon = Icons.Outlined.Settings,
            selected = currentRoute == "SettingsScreen",
            onClick = { onNavigate("SettingsScreen") }
        )
    }
}