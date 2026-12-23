package net.inspirehub.hr.protection.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.inspirehub.hr.R
import net.inspirehub.hr.StepDoneIcon
import net.inspirehub.hr.WarningIcon
import net.inspirehub.hr.appColors

@Composable
fun WarningCard(
    notShowAgainChecked: Boolean,
    onNotShowAgainChange: (Boolean) -> Unit
){

    val colors = appColors()
    // The warning with "Don't show this again" (`.pr-warn`).
    Row(
        modifier = Modifier
            .padding(top = 10.dp)
            .fillMaxWidth()
            .background(colors.errorContainer, RoundedCornerShape(16.dp))
            .padding(horizontal = 14.dp, vertical = 12.dp),
        horizontalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        Icon(
            imageVector = WarningIcon,
            contentDescription = null,
            tint = colors.onErrorContainer,
            modifier = Modifier.padding(top = 1.dp).size(18.dp)
        )

        Column(
            modifier = Modifier.weight(1f)
        ) {
            Text(
                text = stringResource(R.string.anyone_holding_this_phone_could_open_your_hr_account),
                fontSize = 13.sp,
                lineHeight = 18.sp,
                color = colors.onBackgroundColor
            )

            Row(
                modifier = Modifier
                    .padding(top = 12.dp)
                    .heightIn(min = 32.dp)
                    .clip(RoundedCornerShape(8.dp))
                    .clickable(role = Role.Checkbox) {  onNotShowAgainChange(!notShowAgainChecked) },
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .size(22.dp)
                        .background(
                            if (notShowAgainChecked) colors.tertiaryColor else colors.transparent,
                            RoundedCornerShape(7.dp)
                        )
                        .border(2.dp, if (notShowAgainChecked) colors.tertiaryColor else colors.scrim, RoundedCornerShape(7.dp))
                ) {
                    if (notShowAgainChecked) {
                        Icon(
                            imageVector = StepDoneIcon,
                            contentDescription = null,
                            tint = colors.primaryContainer,
                            modifier = Modifier.size(14.dp)
                        )
                    }
                }
                Text(
                    text = stringResource(R.string.do_not_show_this_again),
                    fontSize = 14.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = colors.onBackgroundColor
                )
            }
        }
    }
}