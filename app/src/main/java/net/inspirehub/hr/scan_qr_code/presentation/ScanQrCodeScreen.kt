package net.inspirehub.hr.scan_qr_code.presentation

import android.annotation.SuppressLint
import android.util.Log
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.compose.foundation.Image
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.journeyapps.barcodescanner.ScanContract
import com.journeyapps.barcodescanner.ScanOptions
import androidx.navigation.NavController
import net.inspirehub.hr.FullButton
import net.inspirehub.hr.MyDialog
import net.inspirehub.hr.R
import net.inspirehub.hr.appColors
import net.inspirehub.hr.scan_qr_code.components.LanguageButton
import net.inspirehub.hr.scan_qr_code.components.ScanOrEnterCode
import net.inspirehub.hr.scan_qr_code.components.Steps
import net.inspirehub.hr.scan_qr_code.components.TittleScanQrCode
import net.inspirehub.hr.scan_qr_code.components.scanQrBackground
import net.inspirehub.hr.scan_qr_code.data.AppConfig
import net.inspirehub.hr.scan_qr_code.data.Middleware
import net.inspirehub.hr.scan_qr_code.data.PortraitCaptureActivity
import net.inspirehub.hr.scan_qr_code.data.ScanQrCodeViewModel
import net.inspirehub.hr.sign_in.components.InputFields
import net.inspirehub.hr.utils.formatNumber
import kotlin.system.exitProcess

@SuppressLint("LocalContextGetResourceValueCall")
@Composable
fun ScanQrCodeScreen(
    viewModel: ScanQrCodeViewModel,
    navController: NavController
) {

    var str by rememberSaveable { mutableStateOf("") }
    var middleware by remember { mutableStateOf<Middleware?>(null) }
    var showErrorDialog by remember { mutableStateOf(false) }
    var errorMessage by remember { mutableStateOf("") }
    val language = LocalConfiguration.current.locales[0].language
    val context = LocalContext.current

    val scanLauncher = rememberLauncherForActivityResult(
        contract = ScanContract()
    ) { result ->
        if (result.contents != null) {
            viewModel.updateScannedText(result.contents)


            try {
                val middleware = Middleware.initialize(result.contents)
                AppConfig.setBaseUrl(
                    middleware.baseUrl.replace("http://", "https://"),
                    context
                )

                navController.navigate("SignInScreen/${middleware.companyId}/${middleware.apiKey}")
            } catch (e: Exception) {
                println("test ERROR: ${e.message}")
            }
        }
    }

    BackHandler(enabled = true) { exitProcess(0) }
    val colors = appColors()

    fun handleCompanyInput() {
        if (str.isBlank()) {
            errorMessage = "Please enter your company information."
            showErrorDialog = true
            return
        }
        try {

            Log.d("ScanQrCode", "📌 Raw Input: '$str'")
            Log.d("ScanQrCode", "📌 Length: ${str.length}")

            val cleanInput = str.trim()

            Log.d("ScanQrCode", "📌 Clean Input: '$cleanInput'")
            Log.d("ScanQrCode", "📌 Clean Length: ${cleanInput.length}")

            Log.d("ScanQrCode", "📌 Input: $str")
            middleware = Middleware.initialize(cleanInput, forceUpdate = true)
            println("Full decryption result: $middleware")
            println("Company ID: ${middleware!!.companyId}")
            println("API Key: ${middleware!!.apiKey}")
            println("Base URL: ${middleware!!.baseUrl}")

            AppConfig.setBaseUrl(
                middleware!!.baseUrl.replace("http://", "https://"),
                context
            )

            navController.navigate("SignInScreen/${middleware!!.companyId}/${middleware!!.apiKey}")
        } catch (e: Exception) {
            e.printStackTrace()

           Log.e("ScanQrCode", "❌ Error occurred", e)

            errorMessage = """
        Error: ${e.message}
        
        Type: ${e::class.java.simpleName}
        
        Cause: ${e.cause?.message ?: "No cause"}
    """.trimIndent()

            showErrorDialog = true
        }
    }

    Column (
        modifier = Modifier
            .fillMaxSize()
            .scanQrBackground()
            .padding(start = 20.dp, end = 20.dp, bottom = 40.dp)
            .verticalScroll(rememberScrollState())
            .padding(WindowInsets.navigationBars.asPaddingValues())
            .padding(WindowInsets.statusBars.asPaddingValues()),
        verticalArrangement = Arrangement.Top,
        horizontalAlignment = Alignment.Start
    ){
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .height(58.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier.weight(1f).padding(top = 2.dp),
                contentAlignment = Alignment.TopCenter
            ) {
                // Three equal cells keep every step visible; the cap keeps them together on wide screens.
                Row(
                    modifier = Modifier.widthIn(max = 86.dp * 3).fillMaxWidth()
                ) {
                    Steps(formatNumber("1", language), stringResource(R.string.scan_qr), isCurrent = true, modifier = Modifier.weight(1f))
                    Steps(formatNumber("2", language), stringResource(R.string.sign_in), modifier = Modifier.weight(1f))
                    Steps(formatNumber("3", language), stringResource(R.string.protection), isLast = true, modifier = Modifier.weight(1f))
                }
            }

            LanguageButton()

        }

        TittleScanQrCode()

        ScanOrEnterCode(
            scanContent = {
                Image(
                    painter = painterResource(R.drawable.scan_qr_code),
                    contentDescription = stringResource(R.string.scan_a_qr_code),
                    modifier = Modifier
                        .fillMaxWidth(0.7f)
                        .border(
                            width = 1.dp,
                            color = colors.tertiaryColor,
                            shape = RoundedCornerShape(8.dp)
                        )
                        .clickable {
                            scanLauncher.launch(ScanOptions().apply {
                                setPrompt(context.getString(R.string.scan_a_qr_code))
                                setBeepEnabled(true)
                                setOrientationLocked(true)
                                setCaptureActivity(PortraitCaptureActivity::class.java)
                            })
                        }
                )
            },
            enterCodeContent = {
                Text(stringResource(R.string.enter_your_company_information),
                    color = colors.onBackgroundColor,
                    fontWeight = FontWeight.Medium ,
                    fontSize = 15.sp)
                Spacer(modifier = Modifier.height(10.dp))

                InputFields(
                    value = str,
                    onValueChange = { str = it },
                    label = stringResource(R.string.enter_your_company_information),
                    imeAction = ImeAction.Done,
                    onImeAction = { handleCompanyInput() }
                )
                Spacer(modifier = Modifier.height(10.dp))

                FullButton(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(56.dp),
                    enabled = str.isNotBlank(),
                    onClick = { handleCompanyInput() },
                    label = stringResource(R.string.next)
                )
            }
        )

        if (showErrorDialog) {
            MyDialog(
                onConfirm = { showErrorDialog = false },
                onDismiss = { showErrorDialog = false },
                title =  stringResource(R.string.invalid_request) ,
                subtitle = errorMessage,
                confirmButtonText = stringResource(R.string.ok)
            )
        }
    }
}