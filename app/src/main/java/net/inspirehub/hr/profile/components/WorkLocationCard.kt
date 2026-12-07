package net.inspirehub.hr.profile.components

import android.os.Build
import androidx.annotation.RequiresApi
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.MyLocation
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.inspirehub.hr.R
import net.inspirehub.hr.SharedPrefManager
import net.inspirehub.hr.appColors
import net.inspirehub.hr.profile.data.ProfileWorkLocation
import net.inspirehub.hr.utils.formatNumber
import kotlin.math.roundToInt


@RequiresApi(Build.VERSION_CODES.O)
@Composable
fun WorkLocationCard(
    title: String,
    locations: List<ProfileWorkLocation>
) {
    ProfileSectionCard(title = title) {
        if (locations.isEmpty()) {
            ProfileEmptyText(text = stringResource(R.string.no_work_locations))
        } else {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                locations.forEachIndexed { index, location ->
                    WorkLocationItem(number = index + 1, location = location)
                }
            }
        }
    }
}

@Composable
private fun WorkLocationItem(
    number: Int,
    location: ProfileWorkLocation
) {
    val colors = appColors()
    val context = LocalContext.current
    val currentLanguage = remember { SharedPrefManager(context).getLanguage() }

    val address = location.address
    // "Street, Zip City, Country" — built only from the parts the API returned.
    val addressLine = listOfNotNull(
        address?.street,
        listOfNotNull(address?.zip, address?.city).joinToString(" ").ifBlank { null },
        address?.country
    ).joinToString(if (currentLanguage.startsWith("ar")) "، " else ", ")
    val title = location.name ?: address?.city ?: address?.street ?: "-"
    val allowedDistance = address?.allowedDistance?.takeIf { it > 0 }?.roundToInt()

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .background(colors.onSecondaryColor)
            .border(1.dp, colors.onBackgroundColor.copy(alpha = 0.08f), RoundedCornerShape(12.dp))
            .padding(12.dp),
        verticalAlignment = Alignment.Top,
        horizontalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Box(
            modifier = Modifier
                .size(40.dp)
                .clip(RoundedCornerShape(12.dp))
                .background(colors.tertiaryColor.copy(alpha = 0.12f)),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = Icons.Default.LocationOn,
                contentDescription = null,
                tint = colors.tertiaryColor,
                modifier = Modifier.size(20.dp)
            )
            // Number badge distinguishes locations when there are several.
            Box(
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .size(16.dp)
                    .clip(CircleShape)
                    .background(colors.tertiaryColor),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = formatNumber(number.toString(), currentLanguage),
                    fontSize = 9.sp,
                    fontWeight = FontWeight.Bold,
                    color = colors.onSecondaryColor
                )
            }
        }

        Column(
            modifier = Modifier.weight(1f),
            verticalArrangement = Arrangement.spacedBy(4.dp)
        ) {
            Text(
                text = title,
                fontSize = 14.sp,
                fontWeight = FontWeight.SemiBold,
                color = colors.onBackgroundColor
            )

            if (addressLine.isNotEmpty()) {
                Text(
                    text = addressLine,
                    fontSize = 12.sp,
                    lineHeight = 17.sp,
                    color = colors.onBackgroundColor.copy(alpha = 0.7f)
                )
            }

            if (allowedDistance != null) {
                Row(
                    modifier = Modifier
                        .padding(top = 4.dp)
                        .clip(RoundedCornerShape(50))
                        .background(colors.tertiaryColor.copy(alpha = 0.10f))
                        .padding(horizontal = 10.dp, vertical = 4.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(5.dp)
                ) {
                    Icon(
                        imageVector = Icons.Default.MyLocation,
                        contentDescription = null,
                        tint = colors.tertiaryColor,
                        modifier = Modifier.size(12.dp)
                    )
                    Text(
                        text = stringResource(R.string.allowed_distance_m, allowedDistance),
                        fontSize = 11.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = colors.tertiaryColor
                    )
                }
            }
        }
    }
}
