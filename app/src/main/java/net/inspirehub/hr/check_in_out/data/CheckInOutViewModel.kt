
package net.inspirehub.hr.check_in_out.data

import android.Manifest
import android.annotation.SuppressLint
import android.app.Application
import android.location.Location
import android.os.Build
import android.util.Log
import androidx.annotation.RequiresPermission
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import androidx.work.Constraints
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkInfo
import androidx.work.WorkManager
import androidx.work.workDataOf
import net.inspirehub.hr.SharedPrefManager
import com.google.android.gms.location.LocationServices
import com.google.android.gms.location.Priority
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone
import com.google.android.gms.location.LocationCallback
import com.google.android.gms.location.LocationRequest
import com.google.android.gms.location.LocationResult
import net.inspirehub.hr.settings.data.LocalAttendanceReminderReceiver

private const val OFFLINE_SYNC_WORK_NAME = "offline_attendance_sync"

class CheckInOutViewModel(application: Application) : AndroidViewModel(application) {

    @SuppressLint("StaticFieldLeak")
    private val context = application.applicationContext

    private val fusedLocationClient = LocationServices.getFusedLocationProviderClient(context)
    private val _workedHours = MutableStateFlow<Double?>(null)
    private val _currentLat = MutableStateFlow(0.0)
    private val _lastCheckIn = MutableStateFlow<String?>(null)
    private val _lastCheckOut = MutableStateFlow<String?>(null)
    private val _currentLng = MutableStateFlow(0.0)
    private val _message = MutableStateFlow("")
    private val _isWithinDistance = MutableStateFlow<Boolean?>(null)
    private val _attendanceStatus = MutableStateFlow("Loading...")
    private val cache = AttendanceCache(context)
    private val _showTimeChangedDialog = MutableStateFlow(false)
    val lastCheckOut: StateFlow<String?> = _lastCheckOut
    val lastCheckIn: StateFlow<String?> = _lastCheckIn
    val workedHours: StateFlow<Double?> = _workedHours
    val currentLat: StateFlow<Double> = _currentLat
    val currentLng: StateFlow<Double> = _currentLng
    val isWithinDistance: StateFlow<Boolean?> = _isWithinDistance
    val message: StateFlow<String> = _message
    val showTimeChangedDialog: StateFlow<Boolean> = _showTimeChangedDialog
    val attendanceStatus: StateFlow<String> = _attendanceStatus
    private val _availableCompanies = MutableStateFlow<List<String>>(emptyList())
    val availableCompanies: StateFlow<List<String>> = _availableCompanies

    private val _currentCompanyId = MutableStateFlow<Int?>(null)
    val currentCompanyId: StateFlow<Int?> = _currentCompanyId

    private val _isAllowedLocation = MutableStateFlow(true)
    val isAllowedLocation: StateFlow<Boolean> = _isAllowedLocation

    private val _isFakeLocation = MutableStateFlow(false)
    val isFakeLocation: StateFlow<Boolean> = _isFakeLocation

    private var hasPrintedDistanceLog = false
    private var locationCallback: LocationCallback? = null

    /*
     * The sites every reading is measured against. Kept here, not captured by the
     * location callback, so updateCompanyLocations() can swap them while the updates run.
     */
    private var watchedCompanies: List<CompanyLocation> = emptyList()
    private var watchedAllowedLocationIds: List<Int> = emptyList()

    /** The last reading, so new sites can be judged at once without waiting for a move. */
    private var lastLocation: Location? = null

    private val _locationAccuracy = MutableStateFlow<Float?>(null)
    val locationAccuracy: StateFlow<Float?> = _locationAccuracy

    /*
     * One-shot "the server accepted this punch" events, carrying the action
     * ("check_in" / "check_out"). A SharedFlow with no replay, not a StateFlow: an
     * event is delivered once to the collector that is active when it is emitted and
     * is never re-delivered on recomposition or when the screen is re-collected.
     * An event emitted while nobody collects is dropped, so a stale chime can never
     * play later.
     */
    private val _attendanceSuccessEvents = MutableSharedFlow<String>(extraBufferCapacity = 1)
    val attendanceSuccessEvents: SharedFlow<String> = _attendanceSuccessEvents.asSharedFlow()

    /*
     * One-shot "queued offline punches reached the server" events, same delivery rules as
     * attendanceSuccessEvents. Fired when an OfflineAttendanceWorker run that this ViewModel
     * saw happen succeeds having sent at least one row; runs that had already finished when
     * the screen opened are ignored, so a past sync is never announced again.
     */
    private val _offlineQueueSentEvents = MutableSharedFlow<Unit>(extraBufferCapacity = 1)
    val offlineQueueSentEvents: SharedFlow<Unit> = _offlineQueueSentEvents.asSharedFlow()

    @SuppressLint("MissingPermission")
    fun startLocationUpdates(
        companies: List<CompanyLocation>,
        allowedLocationIds: List<Int>
    ) {

        Log.d(
            "SERVICE_TEST_view_model",
            "Starting location updates"
        )

        watchedCompanies = companies
        watchedAllowedLocationIds = allowedLocationIds

        val request = LocationRequest.Builder(
            Priority.PRIORITY_HIGH_ACCURACY,
            3000L
        )
            .setMinUpdateDistanceMeters(3f)
            .build()

        /*
         * ---------------------------------------------------------
         * 1. Get the first location immediately
         * ---------------------------------------------------------
         *
         * requestLocationUpdates() may take some time before the
         * first callback is received.
         *
         * We use getCurrentLocation() first so the UI can determine
         * whether the employee is inside or outside the allowed
         * location as soon as possible.
         */
        fusedLocationClient
            .getCurrentLocation(
                Priority.PRIORITY_HIGH_ACCURACY,
                null
            )
            .addOnSuccessListener { location ->

                if (location != null) {

                    Log.d(
                        "SERVICE_TEST_view_model",
                        "Initial location received: " +
                                "lat=${location.latitude}, " +
                                "lng=${location.longitude}, " +
                                "accuracy=${location.accuracy}"
                    )

                    checkLocationAndDistanceAllCompanies(
                        location = location,
                        companies = watchedCompanies,
                        allowedLocationIds = watchedAllowedLocationIds
                    )

                } else {

                    Log.d(
                        "SERVICE_TEST_view_model",
                        "Initial location is null"
                    )
                }
            }
            .addOnFailureListener { exception ->

                Log.e(
                    "SERVICE_TEST_view_model",
                    "Failed to get initial location",
                    exception
                )
            }

        /*
         * ---------------------------------------------------------
         * 2. Continue receiving location updates
         * ---------------------------------------------------------
         *
         * This keeps the existing behavior of the screen.
         * If the employee moves in or out of the allowed range,
         * _isWithinDistance will be updated automatically.
         */
        locationCallback = object : LocationCallback() {

            override fun onLocationResult(result: LocationResult) {

                Log.d(
                    "SERVICE_TEST_view_model",
                    "Location callback fired"
                )

                val location = result.lastLocation ?: return

                checkLocationAndDistanceAllCompanies(
                    location = location,
                    companies = watchedCompanies,
                    allowedLocationIds = watchedAllowedLocationIds
                )
            }
        }

        fusedLocationClient.requestLocationUpdates(
            request,
            locationCallback!!,
            null
        )

        Log.d(
            "SERVICE_TEST_view_model",
            "Continuous location updates started"
        )
    }

    fun stopLocationUpdates() {
        locationCallback?.let {
            fusedLocationClient.removeLocationUpdates(it)
        }
    }

    /**
     * New work sites were saved while the screen is open. Swaps them in and judges the
     * last reading again at once: the updates only fire after a 3 m move, so an employee
     * standing still would otherwise keep the old site's answer.
     */
    @SuppressLint("MissingPermission")
    fun updateCompanyLocations(
        companies: List<CompanyLocation>,
        allowedLocationIds: List<Int>
    ) {

        watchedCompanies = companies
        watchedAllowedLocationIds = allowedLocationIds

        hasPrintedDistanceLog = false

        Log.d("SERVICE_TEST_view_model", "Company locations changed -> ${companies.size} sites")

        val location = lastLocation ?: return

        checkLocationAndDistanceAllCompanies(
            location = location,
            companies = companies,
            allowedLocationIds = allowedLocationIds
        )
    }

    /*
     * The one place the check-in time is written. Not every answer carries it: the check-out
     * response and some status refreshes report only the check-out side, so "no check-in in
     * this answer" means "unchanged", never "cleared". A real value always wins, so a new
     * check-in still replaces the old one.
     */
    private fun applyCheckInTime(vararg candidates: String?) {
        val incoming = candidates.firstOrNull { it.isValidAttendanceTime() }
        if (incoming != null) _lastCheckIn.value = incoming
    }

    private fun String?.isValidAttendanceTime(): Boolean =
        !isNullOrBlank() && !equals("false", ignoreCase = true) && !equals("null", ignoreCase = true)

    fun startPollingAttendance(token: String) {
        viewModelScope.launch {
            val result = fetchAttendanceStatus(context, token)
            if (result != null) {
                _attendanceStatus.value = result.attendance_status ?: "checked_out"
                applyCheckInTime(result.checkInTime, result.lastCheckIn)
                _lastCheckOut.value = result.lastCheckOut ?: result.lastCheckOut
                _workedHours.value = result.worked_hours
                cache.saveStatus(
                    _attendanceStatus.value,
                    _lastCheckIn.value,
                    _lastCheckOut.value
                )
            }
        }
    }

    private fun isLocationFake(location: Location): Boolean {

        val mockDetected =
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                location.isMock
            } else {
                location.isFromMockProvider
            }

        // accuracy غير طبيعي (fake apps غالباً)
        val badAccuracy = location.accuracy > 50f

        return mockDetected || badAccuracy
    }

    private val dao =
        AppDatabase.getDatabase(application).offlineLogDao()

    private val _buttonText = MutableStateFlow("Check هتIn")
    val buttonText: StateFlow<String> = _buttonText

    fun loadLastOfflineStatus() {
        viewModelScope.launch {
            val lastLog = offlineDao.getLastLog()

            if (lastLog != null) {
                _attendanceStatus.value = when (lastLog.action) {
                    "check_in" -> "checked_in"
                    "check_out" -> "checked_out"
                    else -> "checked_out"
                }
            }
        }
    }


    init {
        observeOfflineQueueSync()

        viewModelScope.launch {
            val online =
                !NetworkUtils.isNetworkAvailable(context).not() && NetworkUtils.hasRealInternet()
            if (online) {
                // 🔹 Online → جلب من السيرفر
                val token = SharedPrefManager(context).getToken() ?: ""
                val result = fetchAttendanceStatus(
                    context = application.applicationContext,
                    token
                )
                if (result != null) {
                    _attendanceStatus.value = result.attendance_status ?: "checked_out"
                    // Server answer first, then the last cached check-in if it has none.
                    applyCheckInTime(result.checkInTime, result.lastCheckIn, cache.getStatus().second)
                    _lastCheckOut.value = result.lastCheckOut ?: result.lastCheckOut

                    // 🔹 احفظ النسخة الأخيرة في الكاش
                    cache.saveStatus(
                        _attendanceStatus.value,
                        _lastCheckIn.value,
                        _lastCheckOut.value
                    )
                } else {
                    // ❌ في حالة فشل السيرفر → fallback على الكاش
                    val (status, checkIn, checkOut) = cache.getStatus()
                    setAttendanceStatus(status)
                    _lastCheckIn.value = checkIn
                    _lastCheckOut.value = checkOut
                }
            } else {
                // 🔹 Offline → جلب من الكاش
                val (status, checkIn, checkOut) = cache.getStatus()
                setAttendanceStatus(status)
                _lastCheckIn.value = checkIn
                _lastCheckOut.value = checkOut
            }
        }
    }

    fun syncOfflineData(token: String) {
        viewModelScope.launch {
            if (NetworkUtils.isNetworkAvailable(context) && NetworkUtils.hasRealInternet()) {
                enqueueOfflineWorker(token)
            }
        }
    }

    private fun observeOfflineQueueSync() {
        viewModelScope.launch {
            // Runs already finished at the first emission belong to earlier visits.
            val handled = mutableSetOf<java.util.UUID>()
            var first = true
            WorkManager.getInstance(context)
                .getWorkInfosForUniqueWorkFlow(OFFLINE_SYNC_WORK_NAME)
                .collect { infos ->
                    for (info in infos) {
                        if (!info.state.isFinished || info.id in handled) continue
                        handled += info.id
                        val sent = info.outputData.getInt(OfflineAttendanceWorker.KEY_SENT_COUNT, 0)
                        if (!first && info.state == WorkInfo.State.SUCCEEDED && sent > 0) {
                            Log.d("OfflineWorker", "📣 $sent queued punch(es) delivered → notifying screen")
                            _offlineQueueSentEvents.tryEmit(Unit)
                        }
                    }
                    first = false
                }
        }
    }

    fun enqueueOfflineWorker(token: String) {
        val data = workDataOf("token" to token)

        val request = OneTimeWorkRequestBuilder<OfflineAttendanceWorker>()
            .setInputData(data)
            .setConstraints(
                Constraints.Builder()
                    .setRequiredNetworkType(NetworkType.CONNECTED)
                    .build()
            )
            .addTag("offline_attendance_tag")
            .build()

        // Unique + appended so drains never overlap. Two concurrent drains would both read the
        // same rows via getAllLogs() and upload the same punches twice.
        WorkManager.getInstance(context).enqueueUniqueWork(
            OFFLINE_SYNC_WORK_NAME,
            ExistingWorkPolicy.APPEND_OR_REPLACE,
            request
        )
        Log.d("OfflineWorker", "⏳ OfflineWorker enqueued")
    }

    /**
     * A punch that did not come from this device, pushed by the backend as
     * attendance_mode_alert.
     *
     * The status is applied first so the button flips immediately even with no
     * network, then the exact times and worked hours are pulled from the server -
     * the push says which way the punch went, never when it happened.
     */
    fun applyRemoteAttendanceStatus(status: String) {

        Log.d("TEST ATTENDANCE_STATUS", "Remote attendance alert → $status")

        _attendanceStatus.value = status

        val (cachedStatus, checkIn, checkOut) = cache.getStatus()

        if (cachedStatus == status) {

            applyCheckInTime(checkIn)
            _lastCheckOut.value = checkOut
        }

        val token = SharedPrefManager(context).getToken()

        if (token.isNullOrBlank()) {
            return
        }

        getAttendanceStatus(token)
    }

    fun setAttendanceStatus(status: String) {
        _attendanceStatus.value = status

        SharedPrefManager(getApplication()).saveAttendanceStatus(status)

        Log.d(
            "TEST ATTENDANCE_STATUS",
            "Attendance status saved = $status"
        )
    }


    private val database = AppDatabase.getDatabase(context)
    private val offlineDao = database.offlineLogDao()

    private suspend fun saveOfflineLog(
        action: String,
        lat: Double,
        lng: Double,
        actionTime: String
    ) {
        val log = OfflineLog(
            action = action,
            lat = lat,
            lng = lng,
            action_time = actionTime,
            action_tz = "UTC"
        )
        offlineDao.insertLog(log)
        Log.d("OfflineLog", "💾 Saved offline log: $log")
    }


    fun dismissTimeChangedDialog() {
        _showTimeChangedDialog.value = false
    }


    @RequiresPermission(
        allOf = [
            Manifest.permission.ACCESS_FINE_LOCATION,
            Manifest.permission.ACCESS_COARSE_LOCATION
        ]
    )
    fun checkLocationAndDistanceAllCompanies(
        location: Location,
        companies: List<CompanyLocation>,
        allowedLocationIds: List<Int>
    ) {

        lastLocation = location

        if (isLocationFake(location)) {

            Log.e("Security", "🚨 Fake location detected!")

            _isFakeLocation.value = true
            _isWithinDistance.value = false
            _isAllowedLocation.value = false
            _currentCompanyId.value = null

            return
        }
        _isFakeLocation.value = false


        _currentLat.value = location.latitude
        _currentLng.value = location.longitude
        _locationAccuracy.value = location.accuracy
//            Log.d("Location", "📍 Current location: ${location.latitude}, ${location.longitude}")

        var matchedCompany: CompanyLocation? = null

        companies.forEach { company ->
            val results = FloatArray(1)
            Location.distanceBetween(
                location.latitude,
                location.longitude,
                company.lat,
                company.lng,
                results
            )
            val distance = results[0]

            if (!hasPrintedDistanceLog) {
                Log.d(
                    "DistanceCheck",
                    "Company: ${company.name} | Lat: ${company.lat}, Lng: ${company.lng} | " +
                            "Distance: $distance meters | AllowedDistance: ${company.allowedDistance} meters"
                )
            }
            val limit = company.allowedDistance + location.accuracy

            if (distance <= limit) {
//1               if (distance <=  company.allowedDistance) {
                matchedCompany = company
                if (!hasPrintedDistanceLog) {
                    Log.d("DistanceCheck", "${company.name} is within allowed distance ✅")
                }
            }
        }

        if (!hasPrintedDistanceLog) {
            hasPrintedDistanceLog = true
        }

        if (matchedCompany != null) {
            _isWithinDistance.value = true
            _currentCompanyId.value = matchedCompany!!.id

            // 🔥 تحقق من صلاحية الموقع
            _isAllowedLocation.value = allowedLocationIds.contains(matchedCompany!!.id)
            if (!hasPrintedDistanceLog) {
                Log.d(
                    "DistanceCheck",
                    "Employee is within allowed distance for company: ${matchedCompany!!.name} | " +
                            "ID: ${matchedCompany!!.id} | Allowed: ${_isAllowedLocation.value}"
                )
            }

        } else {
            _isWithinDistance.value = false
            _currentCompanyId.value = null
            _isAllowedLocation.value = true
            if (!hasPrintedDistanceLog) {
                Log.d("DistanceCheck", "User is not within any allowed company distance")
            }
        }
    }


    suspend fun isOffline(): Boolean {
        val noNetwork = !NetworkUtils.isNetworkAvailable(context)
        val noRealInternet = !NetworkUtils.hasRealInternet()
        return noNetwork || noRealInternet
    }

    /**
     * Reports the device/server clock skew in minutes, or null when the server could not be
     * reached. Null rather than -1: -1 is a perfectly valid skew (device one minute ahead),
     * so a sentinel made a failed call indistinguishable from a successful one.
     */
    fun getTimeDifferenceWithServer(token: String, onResult: (Long?) -> Unit) {
        viewModelScope.launch {
            try {
                Log.d("TimeCheck", "🚀 Start calculating the time difference with the server...")
                val serverTimeString = fetchServerTime(
                    context = context, token = token
                )
                Log.d("TimeCheck", "🕒 Time coming from server (raw): $serverTimeString")
                if (serverTimeString != null) {

                    // ✅ Modify the date format according to the time coming from the server                    val serverFormat = SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.US)
                    val serverFormat = SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.US)
                    serverFormat.timeZone = TimeZone.getTimeZone("UTC")
                    val serverDate = serverFormat.parse(serverTimeString)
                    val deviceDate = Date()

                    Log.d("TimeCheck", "📅 Server time (after conversion): $serverDate")
                    Log.d("TimeCheck", "📱 Current device time: $deviceDate")

                    if (serverDate != null) {
                        val diffMillis = serverDate.time - deviceDate.time
                        val diffMinutes = diffMillis / (1000 * 60)
                        Log.d(
                            "TimeCheck",
                            "✅ Time difference between device and server: $diffMinutes"
                        )
                        onResult(diffMinutes)
                    } else {
                        Log.e("TimeCheck", "❌ Failed to convert server time to Date")
                        onResult(null)
                    }
                } else {
                    Log.e("TimeCheck", "❌ fetchServerTime(token) returned null")
                    onResult(null)
                }
            } catch (e: Exception) {
                Log.e(
                    "TimeCheck",
                    "❌ An exception occurred while calculating the time difference: ${e.message}",
                    e
                )
                onResult(null)
            }
        }
    }


    fun sendAttendance(token: String, action: String, onComplete: (String?) -> Unit = {}) {
        val sharedPrefManager = SharedPrefManager(context)

        if (_isFakeLocation.value) {
            _message.value = "Fake location detected"
            onComplete(null)
            return
        }
        val cache = AttendanceCache(context)

        val utcFormat = SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.US)
        utcFormat.timeZone = TimeZone.getTimeZone("UTC")

        viewModelScope.launch {
            val serverTime = fetchServerTime(token, context)

            val utcFormat = SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.US)
            utcFormat.timeZone = TimeZone.getTimeZone("UTC")

            val finalActionTime = serverTime?.trim()
                ?.replace("T", " ")
                ?.replace("Z", "")
                ?.substringBefore("+")
                ?: utcFormat.format(Date())
            Log.d("CheckInOut", "📤 Sending attendance with time: $finalActionTime")

            Log.d("Attendance", "📅 Final Action Time to send: $finalActionTime")

            val isOnline =
                NetworkUtils.isNetworkAvailable(context) && NetworkUtils.hasRealInternet()


            if (isOnline) {

                // 🔸 Online → Send directly
                val result = sendAttendanceAction(
                    context,
                    token,
                    action,
                    _currentLat.value.toString(),
                    _currentLng.value.toString(),
                    finalActionTime
                )
                println("🔹 Check-in response: $result")

                if (result != null) {
                    _message.value = result.message ?: "Something went wrong. Please try again."

                    if (result.status.equals("error", ignoreCase = true)) {
//                        _message.value = result.message
                        onComplete(null)
                        return@launch
                    }


                    result.attendance_status?.let {
                        _attendanceStatus.value = it

                        SharedPrefManager(context)
                            .saveAttendanceStatus(it)
                    }

                    applyCheckInTime(result.checkInTime, result.lastCheckIn)

                    result.checkOutTime?.let {
                        _lastCheckOut.value = it
                    } ?: result.lastCheckOut?.let {
                        _lastCheckOut.value = it
                    }

                    _workedHours.value = result.worked_hours

                    println("Server last_check_in: ${result.lastCheckIn} and ${result.checkInTime} → kept ${_lastCheckIn.value}")

                    cache.saveStatus(
                        _attendanceStatus.value,
                        _lastCheckIn.value,
                        _lastCheckOut.value
                    )

                    if (action == "check_out") {
                        cancelCheckOutReminder(context)
                        sharedPrefManager.saveLastAttendanceReminderType(null)
                        LocalAttendanceReminderReceiver.cancelReminderNotification(context)

                        LocationTrackingManager.updateTracking(
                            context = context,
                            attendanceStatus = "checked_out"
                        )
                    }

                    if (action == "check_in") {
                        sharedPrefManager.saveLastAttendanceReminderType(null)
                        LocalAttendanceReminderReceiver.cancelReminderNotification(context)

                        result.todayScheduledHours?.let { hours ->
                            scheduleCheckOutReminder(context, hours)
                        }

                        LocationTrackingManager.updateTracking(
                            context = context,
                            attendanceStatus = "checked_in"
                        )
                    }

                    /*
                     * The server confirmed the punch. Only real punches chime: "status"
                     * is the pre-check-out probe, and a null attendance_status is shown
                     * as an error by the screen, so it must not sound like a success.
                     */
                    if (
                        (action == "check_in" || action == "check_out") &&
                        result.attendance_status != null
                    ) {
                        _attendanceSuccessEvents.tryEmit(action)
                    }

                    onComplete(result.attendance_status)
                } else {
                    // ❌ Online but server error → cancel everything
                    _message.value = "Something went wrong. Please try again."
                    onComplete(null)

//                    enqueueWorkManager(token, action, finalActionTime)
//                    onComplete("queued")
                }
            } else {
                // 🔸 Offline (but the time is right)
                //
                // One punch, one delivery path. The row in offline_logs is the record of the
                // punch; the worker is only the trigger that drains the table once the network
                // is back. Enqueueing a second, self-contained AttendanceWorker job here would
                // send the same punch twice.
                saveOfflineLog(action, _currentLat.value, _currentLng.value, finalActionTime)
                enqueueOfflineWorker(token)
                _message.value = "⏳ Attendance queued. Will send when network is back."
                onComplete("queued")
            }
        }
    }

    fun getAttendanceStatus(token: String) {
        viewModelScope.launch {
            val result = fetchAttendanceStatus(
                context, token
            )
            if (result != null) {
                _attendanceStatus.value = result.attendance_status ?: "checked_out"
                applyCheckInTime(result.checkInTime, result.lastCheckIn)
                _lastCheckOut.value = result.lastCheckOut ?: result.lastCheckOut
                _workedHours.value = result.worked_hours
//                calculateWorkedHours()
            }
        }
    }
}