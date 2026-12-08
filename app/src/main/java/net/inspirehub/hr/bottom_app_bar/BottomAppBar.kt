package net.inspirehub.hr.bottom_app_bar

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccessTime
import androidx.compose.material.icons.filled.BeachAccess
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.Person
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.navigation.NavController
import androidx.navigation.compose.currentBackStackEntryAsState
import net.inspirehub.hr.R
import net.inspirehub.hr.appColors
import net.inspirehub.hr.profile.components.EmployeeImage
import net.inspirehub.hr.profile.data.rememberEmployeeImage


@Composable
fun BottomBar(
    navController: NavController
) {
    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = navBackStackEntry?.destination?.route

    val colors = appColors()
    val employeeImage = rememberEmployeeImage()

    Box(
        modifier = Modifier
            .fillMaxWidth()
            .navigationBarsPadding()
            .height(98.dp)
    ) {
        // Bottom Bar Background
        Card(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .height(68.dp),
            shape = RoundedCornerShape(24.dp),
            colors = CardDefaults.cardColors(
                containerColor = colors.surfaceVariant
            ),
            border = BorderStroke(1.dp, colors.surfaceColor),
            elevation = CardDefaults.cardElevation(defaultElevation = 12.dp)
        ) {
            Row(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(horizontal = 6.dp),
                horizontalArrangement = Arrangement.SpaceAround,
                verticalAlignment = Alignment.CenterVertically
            ) {
                // Home
                BottomBarItem(
                    modifier = Modifier.weight(1f),
                    icon = {
                        Icon(
                            Icons.Default.Home,
                            contentDescription = stringResource(R.string.home),
                            Modifier.size(22.dp)
                        )
                    },
                    label = stringResource(R.string.home),
                    selected = currentRoute == "CheckInOutScreen"
                ) {
                    navigateTo(navController, "CheckInOutScreen")
                }

                // Time Off
                BottomBarItem(
                    modifier = Modifier.weight(1f),
                    icon = {
                        Icon(
                            Icons.Default.BeachAccess,
                            contentDescription = stringResource(R.string.time_off),
                            Modifier.size(22.dp)
                        )
                    },
                    label = stringResource(R.string.time_off),
                    selected = currentRoute == "TimeOffScreen"
                ) {
                    navigateTo(navController, "TimeOffScreen")
                }

                // Empty space for the floating Profile button
                Spacer(
                    modifier = Modifier.weight(1f)
                )

                // Notifications
                BottomBarItem(
                    modifier = Modifier.weight(1f),
                    icon = {
                        Icon(
                            Icons.Default.Notifications,
                            contentDescription = stringResource(R.string.notification),
                            Modifier.size(22.dp)
                        )
                    },
                    label = stringResource(R.string.notification),
                    selected = currentRoute == "NotificationsScreen"
                ) {
                    navigateTo(navController, "NotificationsScreen")
                }

                // Attend
                Box(
                    modifier = Modifier.weight(1f),
                    contentAlignment = Alignment.Center
                ) {
                    BottomBarItem(
                        modifier = Modifier,
                        icon = {
                            Icon(
                                Icons.Default.AccessTime,
                                contentDescription = stringResource(R.string.attend),
                                Modifier.size(22.dp)
                            )
                        },
                        label = stringResource(R.string.attend),
                        selected = currentRoute == "AttendanceScreen"
                    ) {
                        navigateTo(navController, "AttendanceScreen")
                    }
                }
            }
        }

        // Floating Center Profile Button
        Box(
            modifier = Modifier
                .align(Alignment.Center)
                .size(58.dp)
                .background(
                    color = if (currentRoute == "ProfileScreen") {
                        colors.tertiaryColor
                    } else {
                        colors.inverseOnSurface
                    },
                    shape = RoundedCornerShape(20.dp)
                )
                .border(
                    width = 2.dp,
                    color = colors.onSecondaryColor,
                    shape = RoundedCornerShape(20.dp)
                )
                .clickable {
                    navigateTo(navController, "ProfileScreen")
                },
            contentAlignment = Alignment.Center
        ) {
            EmployeeImage(
                imageBytes = employeeImage,
                contentDescription = stringResource(R.string.profile),
                modifier = Modifier
                    .padding(7.dp)
                    .clip(CircleShape)
            ) {
                Icon(
                    imageVector = Icons.Default.Person,
                    contentDescription = stringResource(R.string.profile),
                    tint = colors.onSecondaryColor,
                    modifier = Modifier.size(29.dp)
                )
            }
        }
    }
}

private fun navigateTo(
    navController: NavController,
    route: String
) {
    navController.navigate(route) {
        launchSingleTop = true
    }
}