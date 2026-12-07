package net.inspirehub.hr.profile.components


import android.os.Build
import androidx.annotation.RequiresApi
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.inspirehub.hr.MyDivider
import net.inspirehub.hr.R
import net.inspirehub.hr.appColors


@RequiresApi(Build.VERSION_CODES.O)
@Composable
fun SectionCardItem(
    icon: ImageVector,
    label: String,
    value: String,
    location: Boolean = false
) {
    val colors = appColors()

    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier
                .size(40.dp)
                .clip(RoundedCornerShape(12.dp))
                .background(colors.tertiaryColor.copy(alpha = 0.12f)),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = icon,
                contentDescription = label,
                tint = colors.tertiaryColor,
                modifier = Modifier.size(20.dp)
            )
        }
        Spacer(modifier = Modifier.width(12.dp))

        Column(
            modifier = Modifier.weight(1f),
            verticalArrangement = Arrangement.spacedBy(2.dp)
        ) {
            if (!location) {
                Text(
                    text = label,
                    fontSize = 12.sp,
                    color = colors.onBackgroundColor.copy(alpha = 0.7f)
                )
                Text(
                    text = value,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = colors.onBackgroundColor
                )
            } else {
                Text(
                    text = label,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = colors.onBackgroundColor
                )
                Text(
                    text = value,
                    fontSize = 12.sp,
                    color = colors.onBackgroundColor.copy(alpha = 0.7f)
                )
            }
        }
    }
}


/** One label/value row of a profile card. Only built for values the API actually returned. */
data class ProfileField(
    val icon: ImageVector,
    val label: String,
    val value: String
)

/** Card shell shared by the profile information cards. */
@Composable
fun ProfileSectionCard(
    title: String,
    content: @Composable ColumnScope.() -> Unit
) {
    val colors = appColors()

    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = colors.inverseSurface)
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            Text(
                text = title,
                fontWeight = FontWeight.Bold,
                fontSize = 16.sp,
                color = colors.onBackgroundColor
            )
            content()
        }
    }
}

/** Small accent heading that groups rows inside a card (e.g. Contact / Personal details). */
@Composable
fun ProfileSubheading(text: String) {
    val colors = appColors()

    Text(
        text = text,
        fontSize = 12.sp,
        fontWeight = FontWeight.SemiBold,
        color = colors.tertiaryColor
    )
}

/** Rows separated by dividers; shows a neutral message when there is nothing to display. */
@RequiresApi(Build.VERSION_CODES.O)
@Composable
fun ProfileFieldList(fields: List<ProfileField>) {
    val colors = appColors()

    if (fields.isEmpty()) {
        ProfileEmptyText(text = stringResource(R.string.no_information_available))
        return
    }

    fields.forEachIndexed { index, field ->
        SectionCardItem(
            icon = field.icon,
            label = field.label,
            value = field.value
        )

        if (index != fields.lastIndex) {
            MyDivider(
                color = colors.onBackgroundColor.copy(alpha = 0.08f),
                thickness = 1
            )
        }
    }
}

@Composable
fun ProfileEmptyText(text: String) {
    val colors = appColors()

    Text(
        text = text,
        fontSize = 13.sp,
        color = colors.onBackgroundColor.copy(alpha = 0.7f)
    )
}
