package net.inspirehub.hr.profile.components

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccountTree
import androidx.compose.material.icons.filled.Badge
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.inspirehub.hr.appColors
import net.inspirehub.hr.profile.data.EmployeeProfile


@Composable
fun HeaderCard(
    profile: EmployeeProfile
) {
    val colors = appColors()
    // Primary green (light) / lime (dark) background with the matching high-contrast text color.
    val contentColor = colors.onSecondaryColor
    val name = profile.name.orEmpty()
    val subtitle = profile.jobTitle ?: profile.jobPosition?.name

    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = colors.tertiaryColor),
    ) {
        val headerBrush = remember(colors.tertiaryColor) {
            Brush.linearGradient(
                listOf(
                    lerp(colors.tertiaryColor, Color.White, 0.12f),
                    colors.tertiaryColor,
                    lerp(colors.tertiaryColor, Color.Black, 0.18f)
                )
            )
        }

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(headerBrush)
                .padding(vertical = 24.dp, horizontal = 16.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {

            ProfileAvatar(
                name = name,
                imageBytes = profile.imageBytes,
                ringColor = contentColor.copy(alpha = 0.22f),
                backgroundColor = contentColor,
                initialsColor = colors.tertiaryColor
            )

            if (name.isNotEmpty()) {
                Spacer(modifier = Modifier.height(14.dp))
                Text(
                    text = name,
                    fontSize = 20.sp,
                    fontWeight = FontWeight.Bold,
                    color = contentColor,
                    textAlign = TextAlign.Center
                )
            }

            if (subtitle != null) {
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = subtitle,
                    fontSize = 14.sp,
                    color = contentColor.copy(alpha = 0.85f),
                    textAlign = TextAlign.Center
                )
            }

            val department = profile.department?.name
            val badgeId = profile.badgeId
            if (department != null || badgeId != null) {
                Spacer(modifier = Modifier.height(16.dp))
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    if (department != null) {
                        HeaderChip(
                            icon = Icons.Default.AccountTree,
                            text = department,
                            contentColor = contentColor,
                            modifier = Modifier.weight(1f, fill = false)
                        )
                    }
                    if (badgeId != null) {
                        HeaderChip(
                            icon = Icons.Default.Badge,
                            text = badgeId,
                            contentColor = contentColor
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun ProfileAvatar(
    name: String,
    imageBytes: ByteArray?,
    ringColor: Color,
    backgroundColor: Color,
    initialsColor: Color
) {
    Box(
        modifier = Modifier
            .size(100.dp)
            .clip(CircleShape)
            .background(ringColor)
            .padding(5.dp)
            .clip(CircleShape)
            .background(backgroundColor),
        contentAlignment = Alignment.Center
    ) {
        EmployeeImage(imageBytes = imageBytes, contentDescription = name) {
            Text(
                text = name
                    .split(" ")
                    .filter { it.isNotBlank() }
                    .take(2)
                    .mapNotNull { it.firstOrNull()?.uppercase() }
                    .joinToString(""),
                fontSize = 30.sp,
                fontWeight = FontWeight.Bold,
                color = initialsColor
            )
        }
    }
}

@Composable
private fun HeaderChip(
    icon: ImageVector,
    text: String,
    contentColor: Color,
    modifier: Modifier = Modifier
) {
    Row(
        modifier = modifier
            .clip(RoundedCornerShape(50))
            .background(contentColor.copy(alpha = 0.14f))
            .padding(horizontal = 12.dp, vertical = 6.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(6.dp)
    ) {
        Icon(
            imageVector = icon,
            contentDescription = null,
            tint = contentColor,
            modifier = Modifier.size(14.dp)
        )
        Text(
            text = text,
            fontSize = 12.sp,
            fontWeight = FontWeight.SemiBold,
            color = contentColor,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
    }
}
