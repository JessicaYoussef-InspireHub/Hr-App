package net.inspirehub.hr.sign_in.presentation

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.navigation.NavController
import net.inspirehub.hr.SharedPrefManager
import net.inspirehub.hr.sign_in.components.SignInBackButton
import net.inspirehub.hr.scan_qr_code.components.Steps
import net.inspirehub.hr.sign_in.data.SignInViewModel
import net.inspirehub.hr.sign_in.data.SignInUiState
import net.inspirehub.hr.sign_in.data.SignInFailedException
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.res.stringResource
import androidx.lifecycle.viewmodel.compose.viewModel
import net.inspirehub.hr.ForwardIcon
import net.inspirehub.hr.FullButton
import net.inspirehub.hr.sign_in.components.SignInLoading
import net.inspirehub.hr.MyDialog
import net.inspirehub.hr.R
import net.inspirehub.hr.WarningIcon
import net.inspirehub.hr.appColors
import net.inspirehub.hr.scan_qr_code.components.scanQrBackground
import net.inspirehub.hr.sign_in.components.CredentialsNote
import net.inspirehub.hr.sign_in.components.SignInCard
import net.inspirehub.hr.sign_in.components.SignInTitle
import net.inspirehub.hr.sign_in.components.WrongWorkSpace
import net.inspirehub.hr.utils.formatNumber
import kotlin.system.exitProcess

@Composable
fun SignInScreen(
    navController: NavController,
    companyId: String,
    apiKey: String,
    viewModel: SignInViewModel = viewModel(),
) {
    val colors = appColors()
    val emailState = remember { mutableStateOf("") }
    val passwordState = remember { mutableStateOf("") }

    val uiState by viewModel.uiState.collectAsState()
    val sharedPref = SharedPrefManager(LocalContext.current)
    val protectionSkipped = sharedPref.isProtectionSkipped()
    val token = sharedPref.getToken()
    val language = LocalConfiguration.current.locales[0].language

    val isFormValid = emailState.value.isNotBlank() && passwordState.value.isNotBlank()
    val showDialog = remember { mutableStateOf(false) }
    val dialogMessage = remember { mutableStateOf("") }

    val errorMessage: String? = if (uiState is SignInUiState.Error) {
        val msg = (uiState as SignInUiState.Error).message
        val code = (uiState as SignInUiState.Error).errorCode

        when {
            code == SignInFailedException.DEVICE_LIMIT_REACHED -> {
                stringResource(R.string.device_limit_reached)
            }

            msg.contains("No company found", ignoreCase = true) -> {
                dialogMessage.value = stringResource(R.string.company_id_or_api_key_is_incorrect)
                showDialog.value = true
                null
            }

            msg.contains("Employee not found", ignoreCase = true) -> {
                stringResource(R.string.email_or_password_is_incorrect)
            }

            else -> {
                (uiState as SignInUiState.Error).message
            }
        }
    } else null

    // Wrong email or password: as in the design, both fields turn red along with the message.
    val isCredentialError = uiState is SignInUiState.Error &&
        (uiState as SignInUiState.Error).errorCode != SignInFailedException.DEVICE_LIMIT_REACHED &&
        !(uiState as SignInUiState.Error).message.contains("No company found", ignoreCase = true) &&
        (uiState as SignInUiState.Error).message.contains("Employee not found", ignoreCase = true)

    // As in the design, the inline error stays on screen while the user edits the fields or a
    // retry is loading; only the next failed attempt replaces it. "No company found" opens the
    // dialog instead and leaves the inline error as it was.
    val shownError = remember { mutableStateOf<String?>(null) }

    val shownCredentialError = remember { mutableStateOf(false) }

    LaunchedEffect(uiState) {
        if (uiState is SignInUiState.Error && errorMessage != null) {
            shownError.value = errorMessage
            shownCredentialError.value = isCredentialError
        }
    }

    BackHandler(enabled = true) {
        if (token.isNullOrEmpty()) {
            navController.navigate("ScanQrCodeScreen") {
                popUpTo("SignInScreen") { inclusive = true }
            }
        } else {
            exitProcess(0)
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .scanQrBackground()
            .padding(WindowInsets.navigationBars.asPaddingValues())
    ) {
        // The scroll area is at least as tall as the screen, so the Sign-In button sits at the
        // bottom when there is room and scrolls with the form when there is not.
        BoxWithConstraints(
            modifier = Modifier.weight(1f).fillMaxWidth()
        ) {
            val viewportHeight = maxHeight

            Column(
                modifier = Modifier.fillMaxWidth()
                    .verticalScroll(rememberScrollState())
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(min = viewportHeight)
                        .padding(WindowInsets.statusBars.asPaddingValues())
                        .padding(start = 20.dp, end = 20.dp, bottom = 16.dp),
                    verticalArrangement = Arrangement.SpaceBetween
                ) {
                    Column(
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(60.dp),
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            SignInBackButton(
                                onClick = { navController.navigate("ScanQrCodeScreen") }
                            )

                            Box(
                                modifier = Modifier.weight(1f).padding(top = 4.dp),
                                contentAlignment = Alignment.TopCenter
                            ) {
                                // Three equal cells keep every step visible; the cap keeps them together on wide screens.
                                Row(
                                    modifier = Modifier.widthIn(max = 86.dp * 3).fillMaxWidth()
                                ) {
                                    Steps(formatNumber("1", language), stringResource(R.string.scan_qr), isDone = true, modifier = Modifier.weight(1f))
                                    Steps(formatNumber("2", language), stringResource(R.string.sign_in), isCurrent = true, modifier = Modifier.weight(1f))
                                    Steps(formatNumber("3", language), stringResource(R.string.protection), isLast = true, modifier = Modifier.weight(1f))
                                }
                            }
                        }

                        SignInTitle()

                        SignInCard(
                            email = emailState.value,
                            onEmailChange = { emailState.value = it },
                            password = passwordState.value,
                            onPasswordChange = { passwordState.value = it },
                            onPasswordImeAction = {
                                if (isFormValid) {
                                    viewModel.signIn(
                                        emailState.value,
                                        passwordState.value,
                                        companyId,
                                        apiKey
                                    )
                                }
                            },
                            errorMessage = shownError.value,
                            isCredentialError = shownCredentialError.value
                        )

                        CredentialsNote()

                    }

                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(top = 24.dp)
                    ) {
                        FullButton(
                            onClick = {
                                val trimmedEmail = emailState.value.trim()
                                val trimmedPassword = passwordState.value.trim()
                                if (trimmedEmail.isNotEmpty() && trimmedPassword.isNotEmpty()) {
                                    viewModel.signIn(
                                        trimmedEmail,
                                        trimmedPassword,
                                        companyId,
                                        apiKey
                                    )
                                }
                            },
                            enabled = isFormValid,
                            trailingIcon = ForwardIcon,
                            containerColor = colors.tertiaryColor,
                            contentColor = colors.primaryContainer,
                            disabledContainerColor = colors.surfaceContainer,
                            disabledContentColor = colors.scrim,
                            label = stringResource(R.string.sign_in)
                        )


                        WrongWorkSpace(
                            onScanAgain = {
                                navController.navigate("ScanQrCodeScreen")
                            }
                        )


                        if (showDialog.value) {
                            MyDialog(
                                onConfirm = {
                                    showDialog.value = false
                                    viewModel.resetState()
                                    navController.navigate("ScanQrCodeScreen")
                                },
                                onDismiss = { showDialog.value = false },
                                title = stringResource(R.string.attention),
                                subtitle = dialogMessage.value,
                                confirmButtonText = stringResource(R.string.scan_qr_code_again),
                                icon = WarningIcon,
                                iconColor = colors.onErrorContainer,
                                backgroundIconColor = colors.errorContainer
                            )
                        }



                        when (uiState) {
                            is SignInUiState.Success -> {
                                Text(stringResource(R.string.login_successful))

                                LaunchedEffect(Unit) {
                                    // Save login credentials only after successful sign-in
                                    sharedPref.saveLoginEmail(emailState.value.trim())

                                    sharedPref.saveLoginPassword(passwordState.value.trim())
                                    if (protectionSkipped) {
                                        navController.navigate("CheckInOutScreen")
                                    } else {
                                        navController.navigate("ProtectionScreen/0") {
                                            popUpTo("ScanQrCodeScreen") { inclusive = true }
                                        }
                                    }
                                    viewModel.resetState()
                                }
                            }

                            else -> {}
                        }
                    }
                }
            }
        }
    }


    if (uiState is SignInUiState.Loading) {
        SignInLoading()
    }
}