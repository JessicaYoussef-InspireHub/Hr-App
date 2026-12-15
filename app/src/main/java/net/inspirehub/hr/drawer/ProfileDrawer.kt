package net.inspirehub.hr.drawer

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.filled.Person
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import androidx.navigation.compose.currentBackStackEntryAsState
import net.inspirehub.hr.R
import net.inspirehub.hr.SharedPrefManager
import net.inspirehub.hr.appColors
import net.inspirehub.hr.bottom_app_bar.employeeInitials
import net.inspirehub.hr.profile.components.EmployeeImage
import net.inspirehub.hr.profile.data.rememberEmployeeImage

@Composable
fun ProfileDrawer(
    navController : NavController,
    onClose: () -> Unit,
) {

    val colors = appColors()
    val context = LocalContext.current
    val sharedPref = remember { SharedPrefManager(context) }
    val employeeEmail = sharedPref.getLoginEmail() ?: ".."
    val employeeFullName = sharedPref.getEmployeeName() ?: "User"
    val employeeFirstName = employeeFullName.split(" ").firstOrNull() ?: employeeFullName
    val employeeImage = rememberEmployeeImage()
    val employeeInitials = remember { employeeInitials(SharedPrefManager(context).getEmployeeName()) }
    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = navBackStackEntry?.destination?.route

    Row(
        modifier = Modifier
            .padding(top = 20.dp).fillMaxWidth()
            .background(colors.onTertiaryContainer.copy(alpha = 0.12f), RoundedCornerShape(20.dp))
            .border(1.dp, Color(0x2EFFFFFF), RoundedCornerShape(20.dp))
            .clickable { navController.navigate("ProfileScreen") {
                    launchSingleTop = true
                }
                onClose()
            }
            .padding(12.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier
                .size(48.dp)
                .clip(CircleShape)
                .background(
                    color = if (currentRoute == "ProfileScreen") {
                    colors.tertiaryColor
                } else {
                    colors.onBackgroundColor
                }),
            contentAlignment = Alignment.Center
        ) {
            // Photo from the Employee Profile API; keeps the person icon when there is none.
            EmployeeImage(
                imageBytes = employeeImage,
                contentDescription = stringResource(R.string.employee),
                modifier = Modifier
                    .padding(3.dp)
                    .clip(CircleShape)
            ) {
                if (employeeInitials != null) {
                    Box(
                        modifier = Modifier.fillMaxSize(),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = employeeInitials,
                            color = colors.onSecondaryColor,
                            fontSize = 17.sp,
                            fontWeight = FontWeight.Bold,
                            maxLines = 1,
                            textAlign = TextAlign.Center
                        )
                    }
                } else {
                    // No usable name: neutral placeholder instead of guessed letters.
                    Icon(
                        imageVector = Icons.Default.Person,
                        contentDescription = stringResource(R.string.profile),
                        tint = colors.onSecondaryColor,
                        modifier = Modifier.size(29.dp)
                    )
                }
            }
        }

        Column(
            modifier = Modifier.weight(1f)
        ) {
            Text(
                text = employeeFirstName,
                color = colors.onTertiaryContainer,
                fontSize = 16.sp,
                fontWeight = FontWeight.Bold,
            )
            Text(
                text = employeeEmail,
                color = colors.onTertiaryContainer.copy(alpha = 0.75f),
                fontSize = 11.5.sp,
                fontWeight = FontWeight.Normal,
                modifier = Modifier.fillMaxWidth()
            )
        }
        Icon(
            imageVector = Icons.AutoMirrored.Filled.KeyboardArrowRight,
            contentDescription = null,
            tint = colors.onTertiaryContainer,
            modifier = Modifier.size(18.dp)
        )
    }
}