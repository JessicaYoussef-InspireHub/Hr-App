package net.inspirehub.hr.protection.presentation

import androidx.activity.compose.BackHandler
import androidx.biometric.BiometricManager
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavController
import kotlinx.coroutines.delay
import net.inspirehub.hr.ForwardBoldIcon
import net.inspirehub.hr.FingerprintOptionIcon
import net.inspirehub.hr.FullButton
import net.inspirehub.hr.PinLockIcon
import net.inspirehub.hr.R
import net.inspirehub.hr.SharedPrefManager
import net.inspirehub.hr.UnlockIcon
import net.inspirehub.hr.appColors
import net.inspirehub.hr.protection.components.ProtectionChoice
import net.inspirehub.hr.protection.components.ProtectionEmblemCard
import net.inspirehub.hr.protection.components.ProtectionOption
import net.inspirehub.hr.protection.components.ProtectionTitle
import net.inspirehub.hr.protection.components.ProtectionTopBar
import net.inspirehub.hr.protection.components.WarningCard
import net.inspirehub.hr.protection.data.ProtectionViewModel
import net.inspirehub.hr.scan_qr_code.components.Steps
import net.inspirehub.hr.utils.formatNumber
import kotlin.system.exitProcess
import kotlin.time.Duration.Companion.milliseconds

@Composable
fun ChooseProtectionScreen(
    navController: NavController,
    viewModel: ProtectionViewModel = viewModel(),
    numberToBack: Int = 0
) {
    val colors = appColors()
    val context = LocalContext.current
    val sharedPrefManager = remember { SharedPrefManager(context) }
    var notShowAgainChecked by remember { mutableStateOf(false) }
    val biometricManager = remember { BiometricManager.from(context) }
    val biometricStatus = biometricManager.canAuthenticate(
        BiometricManager.Authenticators.BIOMETRIC_STRONG
    )

    val isFingerprintHardwareAvailable = biometricStatus != BiometricManager.BIOMETRIC_ERROR_NO_HARDWARE

    val language = LocalConfiguration.current.locales[0].language
    val scrollState = rememberScrollState()

    // As in the design: fingerprint is preselected when the phone has a sensor, otherwise PIN.
    var choice by rememberSaveable {
        mutableStateOf(if (isFingerprintHardwareAvailable) ProtectionChoice.Fingerprint else ProtectionChoice.PinCode)
    }
    val none = choice == ProtectionChoice.None

    // Listen to navigation instructions
    LaunchedEffect(Unit) {
        viewModel.navigateTo.collect { route ->
            navController.navigate(route)
        }
    }

    BackHandler(enabled = true) {
        exitProcess(0)
    }

    // Choosing "No protection" scrolls its warning into view, as in the design.
    LaunchedEffect(choice) {
        if (choice == ProtectionChoice.None) {
            delay(60.milliseconds)
            scrollState.scrollTo(scrollState.maxValue)
        }
    }

    // The same actions as before, now run from the Continue button.
    val onContinue: () -> Unit = {
        when (choice) {
            ProtectionChoice.Fingerprint -> viewModel.onFingerprintSelected()
            ProtectionChoice.PinCode -> viewModel.onPinCodeSelected()
            ProtectionChoice.None -> {
                if (notShowAgainChecked) {
                    sharedPrefManager.setProtectionSkipped(true)
                }
                viewModel.onSkipSelected()
                sharedPrefManager.saveProtectionMethod(3)
            }
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(colors.secondaryFixedDim)
            .padding(WindowInsets.navigationBars.asPaddingValues())
    ) {
        Column(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .verticalScroll(scrollState)
                .statusBarsPadding()
                .padding(start = 20.dp, end = 20.dp, bottom = 40.dp)
        ) {
            if (numberToBack == 1) {
                // Opened from Settings: back button and an "App security" chip.
                ProtectionTopBar(
                    onBackClick = {
                        navController.popBackStack()
                    }
                )
            } else {
                // First sign-in: step 3 of 3.
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(60.dp)
                        .padding(top = 4.dp),
                    contentAlignment = Alignment.TopCenter
                ) {
                    Row(modifier = Modifier
                        .widthIn(max = 86.dp * 3)
                        .fillMaxWidth()) {
                        Steps(formatNumber("1", language), stringResource(R.string.scan_qr), isDone = true, modifier = Modifier.weight(1f))
                        Steps(formatNumber("2", language), stringResource(R.string.sign_in), isDone = true, modifier = Modifier.weight(1f))
                        Steps(formatNumber("3", language), stringResource(R.string.protection), isCurrent = true, isLast = true, modifier = Modifier.weight(1f))
                    }
                }
            }

            ProtectionTitle()

            ProtectionEmblemCard( choice = choice )

            Column(
                modifier = Modifier.padding(top = 16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                if (isFingerprintHardwareAvailable) {
                    ProtectionOption(
                        icon = FingerprintOptionIcon,
                        title = stringResource(R.string.use_fingerprint),
                        description = stringResource(R.string.unlock_instantly_with_your_fingerprint),
                        tag = stringResource(R.string.fast),
                        selected = choice == ProtectionChoice.Fingerprint,
                        onClick = { choice = ProtectionChoice.Fingerprint }
                    )
                }
                ProtectionOption(
                    icon = PinLockIcon,
                    title = stringResource(R.string.use_pin_code),
                    description = stringResource(R.string.create_a_4_digit_ode_to_unlock_the_app),
                    selected = choice == ProtectionChoice.PinCode,
                    onClick = { choice = ProtectionChoice.PinCode }
                )
            }


            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = 18.dp, bottom = 12.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(modifier = Modifier
                    .weight(1f)
                    .height(1.dp)
                    .background(colors.primaryFixedDim))
                Text(text = stringResource(R.string.or), fontSize = 12.5.sp, color = colors.scrim)
                Box(modifier = Modifier
                    .weight(1f)
                    .height(1.dp)
                    .background(colors.primaryFixedDim))
            }

            ProtectionOption(
                icon = UnlockIcon,
                iconSize = 24.dp,
                title = stringResource(R.string.no_protection),
                description = stringResource(R.string.open_the_app_without_a_lock),
                selected = none,
                isSkip = true,
                onClick = { choice = ProtectionChoice.None }
            )

            if (none) {
                WarningCard(
                    notShowAgainChecked = notShowAgainChecked,
                    onNotShowAgainChange = {
                        notShowAgainChecked = it
                    }
                )
            }
        }

        // The fixed footer with the one Continue button (`.pr-foot`).
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(colors.secondaryFixedDim)
                .drawBehind {
                    drawLine(
                        colors.onSecondaryFixedVariant,
                        Offset(0f, 0f),
                        Offset(size.width, 0f),
                        1.dp.toPx()
                    )
                }
                .navigationBarsPadding()
                .padding(start = 20.dp, end = 20.dp, top = 10.dp, bottom = 6.dp)
        ) {

            FullButton(
                onClick = { onContinue() },
                label = stringResource(
                    when (choice) {
                        ProtectionChoice.Fingerprint -> R.string.continue_with_fingerprint
                        ProtectionChoice.PinCode -> R.string.continue_with_pin_code
                        ProtectionChoice.None -> R.string.continue_without_protection
                    }
                ),
                containerColor = if (none) colors.outline else colors.tertiaryColor,
                contentColor = if (none) colors.onBackgroundColor else colors.primaryContainer,
                border = BorderStroke(1.5.dp, if (none) colors.scrim else colors.transparent),
                trailingIcon = ForwardBoldIcon,
            )
        }
    }
}