package net.inspirehub.hr

import androidx.compose.ui.Modifier
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.Box
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.Bundle
import android.util.Log
import androidx.activity.compose.setContent
import androidx.appcompat.app.AppCompatActivity
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.activity.enableEdgeToEdge
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.localbroadcastmanager.content.LocalBroadcastManager
import androidx.navigation.compose.rememberNavController
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import net.inspirehub.hr.notifications.data.NotificationDatabase
import net.inspirehub.hr.notifications.data.NotificationEntity
import net.inspirehub.hr.notifications.data.PushLogger
import net.inspirehub.hr.scan_qr_code.data.ScanQrCodeViewModel
import net.inspirehub.hr.ui.theme.HrTheme
import androidx.appcompat.app.AppCompatDelegate
import androidx.core.os.LocaleListCompat
import com.google.firebase.messaging.FirebaseMessaging
import kotlinx.coroutines.CoroutineScope
import net.inspirehub.hr.settings.data.LocalAttendanceReminderManager
import net.inspirehub.hr.scan_qr_code.data.AppConfig



class MainActivity : AppCompatActivity() {
    private lateinit var broadcastReceiver: BroadcastReceiver
    private var notificationIntent: Intent? = null


    override fun onCreate(savedInstanceState: Bundle?) {


        lifecycleScope.launch {
            repeatOnLifecycle(Lifecycle.State.STARTED) {
                val db = NotificationDatabase.getDatabase(this@MainActivity)
                db.notificationDao().getAllNotifications().collect { notificationsList ->
                    Log.d("NOTIFICATIONS", "📋 Loaded ${notificationsList.size} notifications")
                }
            }}


        setTheme(R.style.Theme_Hr)

        super.onCreate(savedInstanceState)

        notificationIntent = intent

        // Draw behind the system bars on every API level (Android 15+ enforces this
        // anyway at targetSdk 36); screens and shared components handle the insets.
        enableEdgeToEdge()
        val sharedPref = SharedPrefManager(this)
        val lang = sharedPref.getLanguageTag().ifBlank { "en" }
        val desired = LocaleListCompat.forLanguageTags(lang)
        if (AppCompatDelegate.getApplicationLocales() != desired) {
            AppCompatDelegate.setApplicationLocales(desired)
        }
        AppConfig.init(this)


        FirebaseMessaging.getInstance().token
            .addOnSuccessListener { token ->
                Log.d("FCM_TOKEN", "🔥 FCM Token = $token")
            }
            .addOnFailureListener { e ->
                Log.e("FCM_TOKEN", "❌ Failed to get token", e)
            }


        FirebaseMessaging.getInstance().token.addOnCompleteListener { task ->
            if (task.isSuccessful) {
                val token = task.result
                println("FCM Token: $token")
            }
        }
        setupBroadcastReceiver()




        intent.extras?.let { extras ->
            val title = extras.getString("title")
            val message = extras.getString("message")
            if (title != null && message != null) {
                saveNotificationToRoom(title, message)
            }
        }


        handleNotificationIntent(intent)
        LocalAttendanceReminderManager.restore(this)

        setContent {

            val navController = rememberNavController()
                val openedFromNotification =
                notificationIntent?.getStringExtra("navigateTo") == "NotificationsScreen"

            LaunchedEffect(openedFromNotification) {
                if (openedFromNotification) {
                    navController.navigate("NotificationsScreen") {
                        popUpTo("SplashScreen") { inclusive = true }
                        launchSingleTop = true
                    }
                }
            }


            val sharedPref = SharedPrefManager(this)
            val darkMode = sharedPref.isDarkModeEnabled()
            Log.d("DARK_MODE", "Loaded = $darkMode")

            CompositionLocalProvider {

                HrTheme (
                    darkMode = darkMode
                ) {
                    val anotherViewModel: ScanQrCodeViewModel = viewModel()

                    val openedFromNotification =
                        intent.getStringExtra("navigateTo") == "NotificationsScreen"

                    // The app-wide snackbar is drawn above navigation so it outlives screen changes.
                    Box(modifier = Modifier.fillMaxSize()) {
                        MyAppNavHost(
                            viewModel = anotherViewModel,
                            navController = navController,
                            openedFromNotification = openedFromNotification)

                        AppSnackHost()
                    }



                }
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        notificationIntent = intent
    handleNotificationIntent(intent)

}

    private fun handleNotificationIntent(intent: Intent?) {
        PushLogger.logOpened(intent)

        intent?.extras?.let { extras ->
            val title = extras.getString("title")
            val message = extras.getString("body")
            if (title != null && message != null) {
                saveNotificationToRoom(title, message)
            }
        }
    }

    private fun saveNotificationToRoom(title: String, message: String) {
        val db = NotificationDatabase.getDatabase(this)
        val notification = NotificationEntity(
            title = title,
            message = message,
            timestamp = System.currentTimeMillis()
        )

        CoroutineScope(Dispatchers.IO).launch {
            db.notificationDao().insert(notification)
        }
    }



    private fun setupBroadcastReceiver() {
        broadcastReceiver = object : BroadcastReceiver() {
            override fun onReceive(context: Context?, intent: Intent?) {
                val title = intent?.getStringExtra("title") ?: ""
                val message = intent?.getStringExtra("message") ?: ""

                Log.d("FCM_DEBUG", "📱 Broadcast received in MainActivity: $title - $message")

                updateNotificationsList()
            }
        }

        LocalBroadcastManager.getInstance(this)
            .registerReceiver(broadcastReceiver, IntentFilter("net.inspirehub.hr.NEW_NOTIFICATION"))
    }

    private fun updateNotificationsList() {
        lifecycleScope.launch {
            try {
                loadAllNotifications()
            } catch (e: Exception) {
                Log.e("NOTIFICATIONS", "Error updating notifications: ${e.message}")
            }
        }
    }

    override fun onResume() {
        super.onResume()

        lifecycleScope.launch(Dispatchers.IO) {
            val db = NotificationDatabase.getDatabase(this@MainActivity)
            val notificationsFlow = db.notificationDao().getAllNotifications()

            notificationsFlow.collect { notificationsList ->
                Log.d("NOTIFICATIONS", "📋 Loaded ${notificationsList.size} notifications")
            }
        }
    }

    private fun loadAllNotifications() {
        lifecycleScope.launch {
            val db = NotificationDatabase.getDatabase(this@MainActivity)
            val notificationsFlow = db.notificationDao().getAllNotifications() // Flow<List<NotificationEntity>>

            // آمن على Lifecycle
            repeatOnLifecycle(Lifecycle.State.STARTED) {
                notificationsFlow.collect { notificationsList ->
                    Log.d("NOTIFICATIONS", "📋 Loaded ${notificationsList.size} notifications")
                }
            }
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        LocalBroadcastManager.getInstance(this).unregisterReceiver(broadcastReceiver)
    }

}