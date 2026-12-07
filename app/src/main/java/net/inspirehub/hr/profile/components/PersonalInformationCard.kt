package net.inspirehub.hr.profile.components

import android.os.Build
import androidx.annotation.RequiresApi
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AlternateEmail
import androidx.compose.material.icons.filled.Cake
import androidx.compose.material.icons.filled.ContactPhone
import androidx.compose.material.icons.filled.FavoriteBorder
import androidx.compose.material.icons.filled.Flag
import androidx.compose.material.icons.filled.MailOutline
import androidx.compose.material.icons.filled.Phone
import androidx.compose.material.icons.filled.Place
import androidx.compose.material.icons.filled.Smartphone
import androidx.compose.material.icons.filled.Wc
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import net.inspirehub.hr.MyDivider
import net.inspirehub.hr.R
import net.inspirehub.hr.SharedPrefManager
import net.inspirehub.hr.appColors
import net.inspirehub.hr.profile.data.EmployeeProfile
import net.inspirehub.hr.utils.formatNumber
import java.util.Locale


@RequiresApi(Build.VERSION_CODES.O)
@Composable
fun PersonalInformationCard(
    title: String,
    profile: EmployeeProfile
) {
    val colors = appColors()
    val context = LocalContext.current
    val currentLanguage = remember { SharedPrefManager(context).getLanguage() }

    val contactFields = listOfNotNull(
        profile.workEmail?.let { ProfileField(Icons.Default.MailOutline, stringResource(R.string.work_email), it) },
        profile.workPhone?.let { ProfileField(Icons.Default.Phone, stringResource(R.string.work_phone), it) },
        profile.mobilePhone?.let { ProfileField(Icons.Default.Smartphone, stringResource(R.string.mobile_phone), it) },
        profile.privateEmail?.let { ProfileField(Icons.Default.AlternateEmail, stringResource(R.string.private_email), it) },
        profile.privatePhone?.let { ProfileField(Icons.Default.ContactPhone, stringResource(R.string.private_phone), it) }
    )

    val personalFields = listOfNotNull(
        profile.gender?.let { ProfileField(Icons.Default.Wc, stringResource(R.string.gender), it.label) },
        profile.marital?.let { ProfileField(Icons.Default.FavoriteBorder, stringResource(R.string.marital_status), it.label) },
        profile.nationality?.let { ProfileField(Icons.Default.Flag, stringResource(R.string.nationality), it.name) },
        profile.birthday?.let {
            ProfileField(
                Icons.Default.Cake,
                stringResource(R.string.birthday),
                formatBirthday(raw = it, locale = Locale.forLanguageTag(currentLanguage))
            )
        },
        profile.placeOfBirth?.let { ProfileField(Icons.Default.Place, stringResource(R.string.place_of_birth), it) }
    )

    ProfileSectionCard(title = title) {
        if (contactFields.isEmpty() && personalFields.isEmpty()) {
            ProfileEmptyText(text = stringResource(R.string.no_information_available))
            return@ProfileSectionCard
        }

        if (contactFields.isNotEmpty()) {
            Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
                ProfileSubheading(text = stringResource(R.string.contact_information))
                ProfileFieldList(fields = contactFields)
            }
        }

        if (contactFields.isNotEmpty() && personalFields.isNotEmpty()) {
            MyDivider(
                color = colors.onBackgroundColor.copy(alpha = 0.12f),
                thickness = 1
            )
        }

        if (personalFields.isNotEmpty()) {
            Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
                ProfileSubheading(text = stringResource(R.string.personal_details))
                ProfileFieldList(fields = personalFields)
            }
        }
    }
}

/** Formats an Odoo date (`yyyy-MM-dd`, optionally with a time part) as "14 April 1992" in the app language. */
@RequiresApi(Build.VERSION_CODES.O)
fun formatBirthday(raw: String, locale: Locale): String {
    if (raw.isBlank() || raw.equals("false", ignoreCase = true)) return "-"

    return try {
        val date = java.time.LocalDate.parse(raw.take(10))

        val day = formatNumber(
            date.dayOfMonth.toString(),
            locale.language
        )

        val month = date.month.getDisplayName(
            java.time.format.TextStyle.FULL,
            locale
        )

        val year = formatNumber(
            date.year.toString(),
            locale.language
        )

        "$day $month $year"

    } catch (_: Exception) {
        raw
    }
}
