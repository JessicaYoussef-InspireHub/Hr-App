package net.inspirehub.hr.profile.data

import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.platform.LocalContext
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import net.inspirehub.hr.SharedPrefManager

/**
 * Single in-memory copy of the employee photo decoded from the Employee Profile API.
 * The Profile screen writes it; the Drawer and Bottom Bar only read it, so all three stay
 * in sync without another request. The photo is tied to the account that loaded it and is
 * hidden once that session ends (logout / session expired clear the token).
 */
object EmployeeImageStore {

    private class OwnedImage(val ownerEmail: String?, val bytes: ByteArray)

    private val image = MutableStateFlow<OwnedImage?>(null)

    internal val state: StateFlow<*> get() = image.asStateFlow()

    fun update(ownerEmail: String?, bytes: ByteArray?) {
        image.value = bytes?.let { OwnedImage(ownerEmail, it) }
    }

    internal fun imageFor(sharedPref: SharedPrefManager): ByteArray? {
        val current = image.value ?: return null
        if (sharedPref.getToken().isNullOrBlank()) return null
        return current.bytes.takeIf { current.ownerEmail == sharedPref.getLoginEmail() }
    }
}

/** The signed-in employee's photo bytes, or null when none has been loaded (show the default). */
@Composable
fun rememberEmployeeImage(): ByteArray? {
    val context = LocalContext.current
    val sharedPref = remember { SharedPrefManager(context) }
    val current by EmployeeImageStore.state.collectAsState()
    return remember(current) { EmployeeImageStore.imageFor(sharedPref) }
}
