package net.inspirehub.hr.splash.presentation

import android.content.Intent
import android.widget.ImageView
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.viewinterop.AndroidView
import androidx.navigation.NavController
import com.bumptech.glide.Glide
import net.inspirehub.hr.R
import androidx.compose.foundation.background
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Download
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.core.net.toUri
import com.bumptech.glide.load.resource.gif.GifDrawable
import com.bumptech.glide.request.target.ImageViewTarget
import androidx.vectordrawable.graphics.drawable.Animatable2Compat
import com.google.android.play.core.appupdate.AppUpdateManagerFactory
import com.google.android.play.core.install.model.UpdateAvailability
import com.google.android.play.core.ktx.requestAppUpdateInfo
import androidx.compose.runtime.LaunchedEffect
import kotlinx.coroutines.withTimeoutOrNull
import kotlin.coroutines.cancellation.CancellationException
import net.inspirehub.hr.MyDialog
import net.inspirehub.hr.appColors
import kotlin.time.Duration.Companion.milliseconds

// Longest the splash waits for the Play update check. The GIF itself lasts ~3 s,
// so a slow check can delay navigation by at most ~1 s.
private const val UPDATE_CHECK_TIMEOUT_MS = 4_000L

@Composable
fun SplashScreen(
    navController: NavController,
    nextDestination: String,
) {
    val colors = appColors()
    val context = LocalContext.current
    var showUpdateDialog by remember { mutableStateOf(false) }
    var updateCheckDone by remember { mutableStateOf(false) }
    var gifFinished by remember { mutableStateOf(false) }

    // Fix 1: check for an update once per splash, not on every recomposition.
    LaunchedEffect(Unit) {
        val appUpdateInfo = try {
            withTimeoutOrNull(UPDATE_CHECK_TIMEOUT_MS.milliseconds) {
                AppUpdateManagerFactory.create(context).requestAppUpdateInfo()
            }
        } catch (e: CancellationException) {
            throw e
        } catch (_: Exception) {
            null // Check failed (no Play Store, not installed from Play, offline…): just continue.
        }

        if (appUpdateInfo?.updateAvailability() == UpdateAvailability.UPDATE_AVAILABLE) {
            showUpdateDialog = true
        }
        updateCheckDone = true
    }

    // Fix 2: leave the splash only when the GIF has finished, the update check has finished
    // (or timed out), and the update dialog is not open, so it is never pulled away mid-read.
    LaunchedEffect(gifFinished, updateCheckDone, showUpdateDialog) {
        if (gifFinished && updateCheckDone && !showUpdateDialog &&
            nextDestination != "NotificationsScreen"
        ) {
            navController.navigate(nextDestination) {
                popUpTo("SplashScreen") { inclusive = true }
            }
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(colors.onSecondaryColor)
    ) {
        AndroidView(
            factory = { imageViewContext ->
                ImageView(imageViewContext).apply {
                    scaleType = ImageView.ScaleType.FIT_CENTER

                    val target = object : ImageViewTarget<GifDrawable>(this) {
                        override fun setResource(resource: GifDrawable?) {
                            resource?.let { gifDrawable ->
                                gifDrawable.setLoopCount(1)
                                setImageDrawable(gifDrawable)

                                // Callback is executed when the animation is finished.
                                gifDrawable.registerAnimationCallback(
                                    object : Animatable2Compat.AnimationCallback() {
                                        override fun onAnimationEnd(drawable: android.graphics.drawable.Drawable?) {
                                            super.onAnimationEnd(drawable)

                                            // Navigation is handled by the LaunchedEffect above.
                                            gifFinished = true
                                        }
                                    }
                                )

                                gifDrawable.start()
                            }
                        }
                    }

                    Glide.with(context)
                        .asGif()
                        .load(R.drawable.inspire_hub_logo)
                        .into(target)
                }
            },
            modifier = Modifier.fillMaxSize()
        )
    }

    if (showUpdateDialog) {
        MyDialog(
            onConfirm = {
                showUpdateDialog = false

                try {
                    val intent = Intent(
                        Intent.ACTION_VIEW,
                        "market://details?id=${context.packageName}".toUri()
                    )
                    context.startActivity(intent)
                } catch (_: Exception) {
                    // Fix 3: the HTTPS fallback can also fail (no app can open the link,
                    // e.g. no browser in a restricted profile): ignore it instead of crashing.
                    // The dialog is already closed, so the splash continues to the next screen.
                    try {
                        val intent = Intent(
                            Intent.ACTION_VIEW,
                            "https://play.google.com/store/apps/details?id=${context.packageName}".toUri()
                        )
                        context.startActivity(intent)
                    } catch (_: Exception) {
                    }
                }
            },
            onDismiss = {
                showUpdateDialog = false
            },
            title = stringResource(R.string.update_available),
            subtitle = stringResource(
                R.string.a_new_version_is_available_You_can_update_now_or_continue_using_the_app
            ),
            confirmButtonText = stringResource(R.string.update),
            dismissButtonText = stringResource(R.string.later),
            icon = Icons.Rounded.Download,
            iconColor = colors.tertiaryColor,
            backgroundIconColor = colors.tertiaryColor.copy(alpha = 0.14f)
        )
    }
}