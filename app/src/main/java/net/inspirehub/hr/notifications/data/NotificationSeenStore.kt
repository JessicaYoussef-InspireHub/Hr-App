package net.inspirehub.hr.notifications.data

import kotlinx.coroutines.flow.Flow

/**
 * When the employee last left the notifications screen. A notification that arrived after
 * this moment counts as unread.
 */
interface NotificationSeenStore {

    fun observeLastOpenTime(): Flow<Long>
    suspend fun setLastOpenTime(value: Long)
}
