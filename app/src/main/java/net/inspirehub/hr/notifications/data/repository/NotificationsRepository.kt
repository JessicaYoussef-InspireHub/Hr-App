package net.inspirehub.hr.notifications.data.repository

import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flatMapLatest
import net.inspirehub.hr.notifications.data.NotificationDao
import net.inspirehub.hr.notifications.data.NotificationSeenStore

class NotificationsRepository(
    private val dao: NotificationDao,
    private val seenStore: NotificationSeenStore
) {

    /**
     * Notifications that arrived after the employee last left the notifications screen —
     * the same rule the list uses to mark an item as new.
     */
    @OptIn(ExperimentalCoroutinesApi::class)
    fun observeUnreadCount(): Flow<Int> =
        seenStore.observeLastOpenTime().flatMapLatest { since -> dao.observeCountNewerThan(since) }

    suspend fun markAllAsSeen(now: Long = System.currentTimeMillis()) {
        seenStore.setLastOpenTime(now)
    }
}
