package net.inspirehub.hr.notifications.data

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import kotlinx.coroutines.flow.Flow

@Dao
interface NotificationDao {
    @Insert(onConflict = OnConflictStrategy.IGNORE)
    suspend fun insert(notification: NotificationEntity)

    @Query("SELECT * FROM notifications ORDER BY timestamp DESC")
    fun getAllNotifications(): Flow<List<NotificationEntity>>

    // Add this function to get the list directly
    @Query("SELECT * FROM notifications ORDER BY timestamp DESC")
    suspend fun getAllNotificationsList(): List<NotificationEntity>

    // Re-emits whenever the table changes, so added or removed notifications update the count.
    @Query("SELECT COUNT(*) FROM notifications WHERE timestamp > :since")
    fun observeCountNewerThan(since: Long): Flow<Int>

}