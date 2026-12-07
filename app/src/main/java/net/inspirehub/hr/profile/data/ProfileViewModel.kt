package net.inspirehub.hr.profile.data

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import net.inspirehub.hr.SharedPrefManager


sealed interface ProfileUiState {
    object Loading : ProfileUiState
    data class Success(val profile: EmployeeProfile) : ProfileUiState
    data class Empty(val message: String? = null) : ProfileUiState
    data class Error(val message: String? = null) : ProfileUiState
}

/**
 * Holds the profile for the lifetime of the Profile screen's back-stack entry, so the API
 * is called once when the screen opens — not on every recomposition or configuration change.
 */
class ProfileViewModel(application: Application) : AndroidViewModel(application) {

    private val sharedPref = SharedPrefManager(application)

    private val _uiState = MutableStateFlow<ProfileUiState>(ProfileUiState.Loading)
    val uiState: StateFlow<ProfileUiState> = _uiState.asStateFlow()

    private var loadJob: Job? = null

    init {
        loadProfile()
    }

    fun loadProfile() {
        if (loadJob?.isActive == true) return

        _uiState.value = ProfileUiState.Loading
        loadJob = viewModelScope.launch {
            val employeeToken = sharedPref.getToken()
            if (employeeToken.isNullOrBlank()) {
                _uiState.value = ProfileUiState.Error()
                return@launch
            }

            _uiState.value = fetchEmployeeProfile(getApplication(), employeeToken).fold(
                onSuccess = { profile ->
                    // Share the decoded photo with the Drawer and Bottom Bar (null → their default icon).
                    EmployeeImageStore.update(sharedPref.getLoginEmail(), profile?.imageBytes)
                    if (profile != null) ProfileUiState.Success(profile) else ProfileUiState.Empty()
                },
                onFailure = { error ->
                    ProfileUiState.Error((error as? EmployeeProfileException)?.message)
                }
            )
        }
    }
}