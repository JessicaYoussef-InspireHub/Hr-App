package net.inspirehub.hr.notifications.data


import android.annotation.SuppressLint
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Intent
import android.os.Build
import android.util.Log
import androidx.core.app.NotificationCompat
import androidx.localbroadcastmanager.content.LocalBroadcastManager
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import net.inspirehub.hr.MainActivity
import net.inspirehub.hr.R
import net.inspirehub.hr.SharedPrefManager
import net.inspirehub.hr.check_in_out.data.AttendanceCache
import net.inspirehub.hr.check_in_out.data.fetchAttendanceStatus
import net.inspirehub.hr.check_in_out.data.refreshCompanyLocations
import net.inspirehub.hr.check_in_out.data.refreshTrackingConfig

@SuppressLint("MissingFirebaseInstanceTokenRefresh")
class MyFirebaseMessagingService : FirebaseMessagingService() {

    private fun sendBroadcast(title: String, message: String) {
        val intent = Intent("net.inspirehub.hr.NEW_NOTIFICATION")
        intent.putExtra("title", title)
        intent.putExtra("message", message)

        val lbm = LocalBroadcastManager.getInstance(applicationContext)
        lbm.sendBroadcast(intent)
    }

    fun saveNotificationToRoom(title: String, message: String) {
        val db = NotificationDatabase.getDatabase(applicationContext)
        val notification = NotificationEntity(
            title = title,
            message = message,
            timestamp = System.currentTimeMillis()
        )

        // Using Coroutines correctly
        CoroutineScope(Dispatchers.IO).launch {
            try {
                db.notificationDao().insert(notification)
                Log.d("FCM_DEBUG", "✅ Notification saved: $title")
            } catch (e: Exception) {
                Log.e("FCM_DEBUG", "❌ Failed to save: ${e.message}")
            }
        }
    }

    /**
     * Every push passes here first, before Firebase decides whether to show it itself
     * or to call onMessageReceived(). Only logs, then hands the message on unchanged.
     */
    override fun handleIntent(intent: Intent) {

        PushLogger.logRaw(intent)

        super.handleIntent(intent)
    }

    override fun onDeletedMessages() {
        super.onDeletedMessages()

        PushLogger.logDeleted()
    }

    override fun onMessageReceived(remoteMessage: RemoteMessage) {
        super.onMessageReceived(remoteMessage)

        PushLogger.logMessage(remoteMessage)

        val type = remoteMessage.data["type"]

        /*
         * A work site moved, or the employee may now use other sites. The sites come
         * from their own address, not from the tracking config, so this push asks for
         * them. Silent, like the config push.
         */
        if (type == "company_location_update") {

            Log.d("TEST FCM_LOCATIONS", "📩 Company locations changed → fetching the new ones")

            val token = SharedPrefManager(applicationContext).getToken()

            if (token.isNullOrBlank()) {
                Log.e("TEST FCM_LOCATIONS", "❌ Employee token is null")
                return
            }

            CoroutineScope(Dispatchers.IO).launch {

                val saved = refreshCompanyLocations(
                    context = applicationContext,
                    token = token
                )

                Log.d("TEST FCM_LOCATIONS", "Company locations saved = $saved")
            }

            return
        }

        if (type == "location_tracking_config_update") {

            Log.d("TEST FCM_CONFIG", "📩 Tracking config changed → fetching latest config")

            val sharedPref = SharedPrefManager(applicationContext)

            val token = sharedPref.getToken()

            if (token.isNullOrBlank()) {
                Log.e( "TEST FCM_CONFIG", "❌ Employee token is null")
                return
            }

            CoroutineScope(Dispatchers.IO).launch {

                refreshTrackingConfig(
                    context = applicationContext,
                    token = token
                )
            }

            return

        }

        /*
         * A punch recorded somewhere else - web, kiosk, HR. Unlike the config push
         * this one is also a real notification for the employee, so it is handled
         * here and then falls through to the Room save / notification / broadcast
         * below.
         */
        if (type == "attendance_mode_alert") {

            handleAttendanceModeAlert(remoteMessage)
        }

        //  Extract data from data payload instead of notification
        val title = remoteMessage.data["title"] ?: remoteMessage.notification?.title ?: "New notification"
        val message = remoteMessage.data["body"] ?: remoteMessage.notification?.body
        ?: "You have a new notification"
        Log.e("FCM_CHECK", "notification = ${remoteMessage.notification}")
        Log.e("FCM_CHECK", "data = ${remoteMessage.data}")

        // Save in Room
        saveNotificationToRoom(title, message)

        // View notification
        sendNotification(title, message)

        //  sendBroadcast
        sendBroadcast(title, message)
    }


    /**
     * point_type says which way the punch went, so the check in/out button can flip
     * before anything touches the network. The screen polls only when it is opened,
     * so without this an employee sitting on it after a manual check-out keeps seeing
     * a CheckOut button that the server has already refused.
     */
    private fun handleAttendanceModeAlert(remoteMessage: RemoteMessage) {

        val pointType = remoteMessage.data["point_type"]

        val pushedStatus = when (pointType) {
            "check_in" -> "checked_in"
            "check_out" -> "checked_out"
            else -> null
        }

        if (pushedStatus == null) {

            Log.w(
                "TEST FCM_ATTENDANCE",
                "❌ Unknown point_type=$pointType → attendance left untouched"
            )

            return
        }

        val sharedPref = SharedPrefManager(applicationContext)

        /*
         * Written before the network call: the punch already happened, so the screen
         * must flip even when the device is offline or the status endpoint is slow.
         */
        sharedPref.saveAttendanceAlert(pushedStatus)

        Log.d(
            "TEST FCM_ATTENDANCE",
            "📩 ${remoteMessage.data["mode_label"]} $pointType → $pushedStatus"
        )

        val token = sharedPref.getToken()

        if (token.isNullOrBlank()) {

            Log.e("TEST FCM_ATTENDANCE", "❌ Employee token is null → keeping the pushed status")

            return
        }

        /*
         * The push carries the direction of the punch but not its time, so the real
         * times still have to come from the server. They go into the cache the screen
         * falls back on while it is offline.
         */
        CoroutineScope(Dispatchers.IO).launch {

            try {

                val result = fetchAttendanceStatus(
                    context = applicationContext,
                    token = token
                )

                if (result == null) {

                    Log.w(
                        "TEST FCM_ATTENDANCE",
                        "⚠️ Status endpoint returned nothing → keeping the pushed status"
                    )

                    return@launch
                }

                val serverStatus = result.attendance_status ?: pushedStatus

                val cache = AttendanceCache(applicationContext)

                cache.saveStatus(
                    status = serverStatus,
                    // An answer without a check-in time leaves the cached one in place.
                    checkIn = listOf(result.checkInTime, result.lastCheckIn)
                        .firstOrNull { !it.isNullOrBlank() && !it.equals("false", ignoreCase = true) }
                        ?: cache.getStatus().second,
                    checkOut = result.lastCheckOut
                )

                sharedPref.saveAttendanceAlert(serverStatus)

                Log.d(
                    "TEST FCM_ATTENDANCE",
                    "✅ Attendance refreshed from the server → $serverStatus"
                )

            } catch (e: Exception) {

                Log.e("TEST FCM_ATTENDANCE", "❌ Failed to refresh attendance status", e)
            }
        }
    }

    private fun sendNotification(title: String?, message: String?) {
        val channelId = "default_channel"
        val notificationManager = getSystemService(NOTIFICATION_SERVICE) as NotificationManager

        // Create a notification channel for Android 8+
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                channelId,
                "Default Channel",
                NotificationManager.IMPORTANCE_HIGH
            )
            notificationManager.createNotificationChannel(channel)
        }

        val intent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or
                    Intent.FLAG_ACTIVITY_CLEAR_TOP
            putExtra("navigateTo", "NotificationsScreen")
        }


        val pendingIntent = PendingIntent.getActivity(
            this,
            0,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )


        val notification = NotificationCompat.Builder(this, channelId)
            .setContentTitle(title)
            .setContentText(message)
            .setSmallIcon(R.drawable.ic_launcher_foreground)
            .setAutoCancel(true)
            .setContentIntent(pendingIntent)
            .build()

        notificationManager.notify(System.currentTimeMillis().toInt(), notification)

    }

    override fun onNewToken(token: String) {
        super.onNewToken(token)
        //Here you can send the token to the server

        Log.d("TEST_FCM_TOKEN_new", "🔥 NEW FCM TOKEN = $token")
    }
}