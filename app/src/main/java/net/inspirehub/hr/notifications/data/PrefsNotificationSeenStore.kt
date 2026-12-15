package net.inspirehub.hr.notifications.data

import android.content.Context
import androidx.core.content.edit
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.withContext

/**
 * Keeps the value in the same file and key the notifications list already reads
 * ("notif_prefs" / "last_open_time"), so existing installs keep their unread state.
 *
 * One instance for the whole app: the drawer badge and the notifications screen must share
 * the same flow, or a write from one would never reach the other.
 */
class PrefsNotificationSeenStore private constructor(context: Context) : NotificationSeenStore {

    private val prefs = context.getSharedPreferences(FILE, Context.MODE_PRIVATE)

    private val lastOpenTime = MutableStateFlow(prefs.getLong(KEY_LAST_OPEN_TIME, 0L))

    override fun observeLastOpenTime(): Flow<Long> = lastOpenTime.asStateFlow()

    override suspend fun setLastOpenTime(value: Long) {
        withContext(Dispatchers.IO) { prefs.edit { putLong(KEY_LAST_OPEN_TIME, value) } }
        lastOpenTime.value = value
    }

    companion object {
        private const val FILE = "notif_prefs"
        private const val KEY_LAST_OPEN_TIME = "last_open_time"

        @Volatile
        private var INSTANCE: PrefsNotificationSeenStore? = null

        fun getInstance(context: Context): PrefsNotificationSeenStore =
            INSTANCE ?: synchronized(this) {
                INSTANCE ?: PrefsNotificationSeenStore(context.applicationContext).also { INSTANCE = it }
            }
    }
}
