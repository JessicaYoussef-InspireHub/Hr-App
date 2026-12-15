package net.inspirehub.hr.drawer

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AutoAwesome
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import net.inspirehub.hr.R
import net.inspirehub.hr.SharedPrefManager
import net.inspirehub.hr.appColors

@Composable
fun HeaderDrawer(
    onClose: () -> Unit,
    navController: NavController
) {
    val context = LocalContext.current
    val sharedPref = remember { SharedPrefManager(context) }
    val employeeFullName = sharedPref.getEmployeeName() ?: "User"
    val employeeFirstName = employeeFullName.split(" ").firstOrNull() ?: employeeFullName
    val color = appColors()

    Column(
        modifier = Modifier
            .drawerHeaderGradient()
            .fillMaxWidth()
            .padding(start = 15.dp, top = 40.dp, end = 15.dp, bottom = 16.dp),
        verticalArrangement = Arrangement.spacedBy(20.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .size(46.dp)
                        .background(Color(0x29FFFFFF), RoundedCornerShape(16.dp))
                        .border(1.dp, Color(0x40FFFFFF), RoundedCornerShape(16.dp)),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.Outlined.AutoAwesome,
                        contentDescription = null,
                        tint =  color.onTertiaryContainer,
                        modifier = Modifier.size(22.dp)
                    )
                }
                Column {
                    Text(
                        text = stringResource(R.string.app_name),
                        fontSize = 17.sp,
                        fontWeight = FontWeight.Bold,
                        color =  color.onTertiaryContainer
                    )

                    Text(
                        text = "${stringResource(R.string.welcome)} $employeeFirstName",
                        fontSize = 11.5.sp,
                        fontWeight = FontWeight.Normal,
                        color =  color.onTertiaryContainer.copy(alpha = 0.75f)
                    )
                }

            }

            Box(
                modifier = Modifier
                    .size(42.dp)
                    .background(Color(0x24FFFFFF), RoundedCornerShape(14.dp))
                    .border(1.dp, Color(0x38FFFFFF), RoundedCornerShape(14.dp))
                    .clickable {  onClose() },
                contentAlignment = Alignment.Center,
            ) {

                Icon(
                    imageVector = Icons.Outlined.Close,
                    contentDescription = null,
                    tint = color.onBackgroundColor,
                    modifier = Modifier.size(18.dp)
                )
            }
        }

        ProfileDrawer(
            navController = navController,
            onClose = onClose
        )
    }
}