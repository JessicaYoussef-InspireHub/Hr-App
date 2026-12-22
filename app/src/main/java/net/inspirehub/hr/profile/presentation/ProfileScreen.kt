package net.inspirehub.hr.profile.presentation

import android.os.Build
import androidx.annotation.RequiresApi
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ErrorOutline
import androidx.compose.material.icons.filled.PersonOff
import androidx.compose.material3.Icon
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavController
import net.inspirehub.hr.FullButton
import net.inspirehub.hr.MyLoading
import net.inspirehub.hr.MyAppBar
import net.inspirehub.hr.R
import net.inspirehub.hr.appColors
import net.inspirehub.hr.bottom_app_bar.BottomBar
import net.inspirehub.hr.profile.components.HeaderCard
import net.inspirehub.hr.profile.components.PersonalInformationCard
import net.inspirehub.hr.profile.components.WorkInformationCard
import net.inspirehub.hr.profile.components.WorkLocationCard
import net.inspirehub.hr.profile.data.EmployeeProfile
import net.inspirehub.hr.profile.data.ProfileUiState
import net.inspirehub.hr.profile.data.ProfileViewModel


@RequiresApi(Build.VERSION_CODES.O)
@Composable
fun ProfileScreen(
    navController: NavController,
    onMenuClick: () -> Unit,
    viewModel: ProfileViewModel = viewModel()
) {
    val colors = appColors()
    val uiState by viewModel.uiState.collectAsState()

    Scaffold(
        containerColor = colors.onSecondaryColor,
        topBar = {
            MyAppBar(
                label = stringResource(R.string.my_profile),
                onBackClick = { navController.popBackStack() },
                onMenuClick = onMenuClick
            )
        },
        bottomBar = {
            BottomBar(navController = navController)
        }
    ) { innerPadding ->

        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(colors.onSecondaryColor)
                .padding(innerPadding)
        ) {
            when (val state = uiState) {
                ProfileUiState.Loading -> MyLoading(dimBackground = false)

                is ProfileUiState.Error -> ProfileMessageState(
                    icon = Icons.Default.ErrorOutline,
                    title = stringResource(R.string.profile_load_failed),
                    message = state.message ?: stringResource(R.string.profile_load_failed_message),
                    onRetry = viewModel::loadProfile
                )

                is ProfileUiState.Empty -> ProfileMessageState(
                    icon = Icons.Default.PersonOff,
                    title = stringResource(R.string.profile_not_found),
                    message = state.message ?: stringResource(R.string.profile_not_found_message),
                    onRetry = viewModel::loadProfile
                )

                is ProfileUiState.Success -> ProfileContent(profile = state.profile)
            }
        }
    }
}

@RequiresApi(Build.VERSION_CODES.O)
@Composable
private fun ProfileContent(profile: EmployeeProfile) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(vertical = 5.dp, horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Spacer(modifier = Modifier.height(4.dp))

        HeaderCard(profile = profile)

        PersonalInformationCard(
            title = stringResource(R.string.personal_information),
            profile = profile
        )
        WorkInformationCard(
            title = stringResource(R.string.work_information),
            profile = profile
        )
        WorkLocationCard(
            title = stringResource(R.string.work_locations),
            locations = profile.allowedLocations
        )

        Spacer(modifier = Modifier.height(24.dp))
    }
}

/** Shared layout for the error and empty states. */
@Composable
private fun ProfileMessageState(
    icon: ImageVector,
    title: String,
    message: String,
    onRetry: () -> Unit
) {
    val colors = appColors()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        Box(
            modifier = Modifier
                .size(72.dp)
                .clip(RoundedCornerShape(22.dp))
                .background(colors.tertiaryColor.copy(alpha = 0.12f)),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = colors.tertiaryColor,
                modifier = Modifier.size(34.dp)
            )
        }

        Spacer(modifier = Modifier.height(16.dp))

        Text(
            text = title,
            fontSize = 18.sp,
            fontWeight = FontWeight.Bold,
            color = colors.onBackgroundColor,
            textAlign = TextAlign.Center
        )

        Spacer(modifier = Modifier.height(6.dp))

        Text(
            text = message,
            fontSize = 14.sp,
            color = colors.onBackgroundColor.copy(alpha = 0.7f),
            textAlign = TextAlign.Center
        )

        Spacer(modifier = Modifier.height(24.dp))

        FullButton(
            modifier = Modifier
                .fillMaxWidth()
                .height(52.dp),
            label = stringResource(R.string.retry),
            onClick = onRetry
        )
    }
}
