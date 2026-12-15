package net.inspirehub.hr.drawer

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.ui.Modifier
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.platform.LocalContext
import androidx.navigation.NavController
import androidx.lifecycle.viewmodel.compose.viewModel
import net.inspirehub.hr.LogOutDialog
import net.inspirehub.hr.SharedPrefManager
import net.inspirehub.hr.settings.data.SettingsViewModel

@Composable
fun DrawerContent(
    currentRoute: String?,
    onNavigate: (String) -> Unit,
    onClose: () -> Unit,
    navController: NavController,
    viewModel: SettingsViewModel = viewModel(),
    drawerViewModel: DrawerViewModel = viewModel()
) {
    val drawerState by drawerViewModel.state.collectAsState()

    val context = LocalContext.current
    val sharedPref = remember { SharedPrefManager(context) }
    var showLogoutDialog by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.Top,
        horizontalAlignment = Alignment.Start
    ) {

        HeaderDrawer(
            navController = navController,
            onClose = onClose
        )

        Column(
            modifier = Modifier.weight(1f)
        ) {
            MenuItemsDrawer(
                currentRoute = currentRoute,
                onNavigate = onNavigate,
                unreadNotifications = drawerState.unreadNotifications
            )
        }

        FooterDrawer(
            onLogoutClick = {
                showLogoutDialog = true
            }
        )


        if (showLogoutDialog) {
            LogOutDialog(
                onConfirm = {
                    showLogoutDialog = false
                    onClose()
                    viewModel.logout()
                    val companyId = sharedPref.getCompanyId() ?: ""
                    val apiKey = sharedPref.getApiKey() ?: ""
                    sharedPref.setProtectionSkipped(false)
                    navController.navigate("SignInScreen/$companyId/$apiKey") {
                        popUpTo(0) {
                            inclusive = true
                        }
                        launchSingleTop = true
                    }
                },
                onDismiss = { showLogoutDialog = false }
            )
        }
    }
}