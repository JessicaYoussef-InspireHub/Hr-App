package net.inspirehub.hr.profile.components

import android.os.Build
import androidx.annotation.RequiresApi
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccountTree
import androidx.compose.material.icons.filled.Badge
import androidx.compose.material.icons.filled.Business
import androidx.compose.material.icons.filled.Category
import androidx.compose.material.icons.filled.Event
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.SupervisorAccount
import androidx.compose.material.icons.filled.WorkOutline
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import net.inspirehub.hr.R
import net.inspirehub.hr.SharedPrefManager
import net.inspirehub.hr.profile.data.EmployeeProfile
import java.util.Locale


@RequiresApi(Build.VERSION_CODES.O)
@Composable
fun WorkInformationCard(
    title: String,
    profile: EmployeeProfile
) {
    val context = LocalContext.current
    val currentLanguage = remember { SharedPrefManager(context).getLanguage() }

    val fields = listOfNotNull(
        profile.jobPosition?.let { ProfileField(Icons.Default.WorkOutline, stringResource(R.string.job_position), it.name) },
        profile.department?.let { ProfileField(Icons.Default.AccountTree, stringResource(R.string.department), it.name) },
        profile.manager?.let { ProfileField(Icons.Default.SupervisorAccount, stringResource(R.string.manager), it.name) },
        profile.coach?.let { ProfileField(Icons.Default.School, stringResource(R.string.coach), it.name) },
        profile.company?.let { ProfileField(Icons.Default.Business, stringResource(R.string.company), it.name) },
        profile.employeeType?.let { ProfileField(Icons.Default.Category, stringResource(R.string.employee_type), it.label) },
        profile.badgeId?.let { ProfileField(Icons.Default.Badge, stringResource(R.string.badge_id), it) },
        profile.joiningDate?.let {
            ProfileField(
                Icons.Default.Event,
                stringResource(R.string.joining_date),
                formatBirthday(raw = it, locale = Locale.forLanguageTag(currentLanguage))
            )
        }
    )

    ProfileSectionCard(title = title) {
        ProfileFieldList(fields = fields)
    }
}
