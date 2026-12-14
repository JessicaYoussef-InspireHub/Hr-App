package net.inspirehub.hr.drawer

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Person
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import net.inspirehub.hr.GeneralIcon
import net.inspirehub.hr.KeyboardArrowRightIcon
import net.inspirehub.hr.MyDivider
import net.inspirehub.hr.R
import net.inspirehub.hr.SharedPrefManager
import net.inspirehub.hr.appColors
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

    // Colors of the design's profile card (.dr-prof), which sits on the drawer's top gradient:
    // a light white veil, white text, and an avatar that is white (light) or lime (dark).
    val isDark = colors.onSecondaryColor.luminance() < 0.5f
    val contentColor = DrawerHeaderContentColor
    val avatarBackground = if (isDark) colors.tertiaryColor else Color.White
    val avatarContent = if (isDark) AvatarOnLime else AvatarOnWhite

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .background(contentColor.copy(alpha = 0.12f))
            .padding(end = 8.dp, start = 28.dp)
            .padding(vertical = 24.dp)
            .clickable {
                navController.navigate("ProfileScreen") {
                    launchSingleTop = true
                }
                onClose()
            },
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {

        Row(
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(55.dp)
                    .clip(CircleShape)
                    .background(avatarBackground)
                    .border(
                        width = 3.dp,
                        color = avatarBackground,
                        shape = CircleShape
                    ),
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
                    GeneralIcon(
                        imageVector = Icons.Default.Person,
                        contentDescription = stringResource(R.string.employee),
                        tint = avatarContent,
                        modifier = Modifier.fillMaxSize()
                    )
                }
            }

            Spacer(modifier = Modifier.width(20.dp))


            Column {
                Text(
                    text = employeeFirstName,
                    color = contentColor,
                    fontSize = 17.sp,
                    fontWeight = FontWeight.Bold,
                )

                Text(
                    text = employeeEmail,
                    color = contentColor.copy(alpha = 0.75f),
                    fontSize = 12.sp
                )
            }
        }


        KeyboardArrowRightIcon( onClick = { }, tint = contentColor )
    }
    // The design has no line under the card: the gradient ends at the menu list.
    MyDivider(
        thickness = 1,
        horizontalPadding = 15,
        color = Color.Transparent
    )
}

// Avatar icon colors from the design: dark green on the white avatar (light), near-black on the lime avatar (dark).
private val AvatarOnWhite = Color(0xFF3B5039)
private val AvatarOnLime = Color(0xFF0E1A0D)