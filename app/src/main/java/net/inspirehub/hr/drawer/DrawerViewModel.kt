package net.inspirehub.hr.drawer

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import net.inspirehub.hr.notifications.data.NotificationDatabase
import net.inspirehub.hr.notifications.data.PrefsNotificationSeenStore
import net.inspirehub.hr.notifications.data.repository.NotificationsRepository

class DrawerViewModel(application: Application) : AndroidViewModel(application) {

    private val notifications = NotificationsRepository(
        dao = NotificationDatabase.getDatabase(application).notificationDao(),
        seenStore = PrefsNotificationSeenStore.getInstance(application)
    )

    val state: StateFlow<DrawerState> = notifications.observeUnreadCount()
        .map { DrawerState(unreadNotifications = it) }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), DrawerState())
}
