package net.inspirehub.hr.profile.data

import android.content.Context
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.platform.LocalContext
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import net.inspirehub.hr.SharedPrefManager

/**
 * Single in-memory copy of the employee photo decoded from the Employee Profile API.
 * Loaded once per signed-in account by whoever needs it first (Bottom Bar, Drawer or the
 * Profile screen), so all three stay in sync without another request. The photo is tied to
 * the account that loaded it and is hidden once that session ends (logout / session expired
 * clear the token).
 */
object EmployeeImageStore {

    private class OwnedImage(val ownerEmail: String?, val bytes: ByteArray)

    private val image = MutableStateFlow<OwnedImage?>(null)

    internal val state: StateFlow<*> get() = image.asStateFlow()

    /** App-wide scope: a load must survive screen changes (each screen hosts its own Bottom Bar). */
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    /** Account whose profile has already been fetched (with or without a photo). */
    @Volatile
    private var loadedFor: String? = null

    private var loadJob: Job? = null

    fun update(ownerEmail: String?, bytes: ByteArray?) {
        loadedFor = ownerEmail
        image.value = bytes?.let { OwnedImage(ownerEmail, it) }
    }

    /**
     * Fetches the photo for the signed-in employee unless it is already in memory for that
     * account or a fetch is in flight. A failed fetch is retried the next time this is called.
     */
    @Synchronized
    internal fun ensureLoaded(context: Context) {
        val appContext = context.applicationContext
        val sharedPref = SharedPrefManager(appContext)
        val token = sharedPref.getToken()
        if (token.isNullOrBlank()) return

        val email = sharedPref.getLoginEmail()
        if (loadedFor == email || loadJob?.isActive == true) return

        loadJob = scope.launch {
            fetchEmployeeProfile(appContext, token).onSuccess { profile ->
                // Ignore the answer if the account changed while the request was running.
                if (sharedPref.getLoginEmail() == email) update(email, profile?.imageBytes)
            }
        }
    }

    internal fun imageFor(sharedPref: SharedPrefManager): ByteArray? {
        val current = image.value ?: return null
        if (sharedPref.getToken().isNullOrBlank()) return null
        return current.bytes.takeIf { current.ownerEmail == sharedPref.getLoginEmail() }
    }
}

/**
 * The signed-in employee's photo bytes, or null when none has been loaded (show the default).
 * Starts loading the photo if no screen has loaded it yet.
 */
@Composable
fun rememberEmployeeImage(): ByteArray? {
    val context = LocalContext.current
    val sharedPref = remember { SharedPrefManager(context) }
    LaunchedEffect(Unit) { EmployeeImageStore.ensureLoaded(context) }
    val current by EmployeeImageStore.state.collectAsState()
    return remember(current) { EmployeeImageStore.imageFor(sharedPref) }
}
