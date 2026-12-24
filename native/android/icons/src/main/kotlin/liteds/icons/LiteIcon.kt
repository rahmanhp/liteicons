package liteds.icons

import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/**
 * Shows an icon.
 *
 * ```
 * LiteIcon(LiteIcons.Heart)
 * LiteIcon(LiteIcons.Heart, style = IconStyle.Solid, size = 20.dp, color = Color.Red, title = "Like")
 * ```
 *
 * With Material, `Icon(LiteIcons.Heart.imageVector(), contentDescription = null)` follows `LocalContentColor`.
 *
 * @param icon the icon, such as `LiteIcons.Heart`.
 * @param style Stroke, Solid or Twotone.
 * @param size width and height.
 * @param color the icon color. Compose has no text color to follow here, so set it for dark backgrounds.
 * @param secondaryColor Twotone only: the color of the second tone. By default the icon color at 20%.
 * @param title the accessible name. By default the icon is decorative and TalkBack skips it.
 */
@Composable
public fun LiteIcon(
    icon: LiteIconData,
    modifier: Modifier = Modifier,
    style: IconStyle = IconStyle.Stroke,
    size: Dp = 24.dp,
    color: Color = Color.Black,
    secondaryColor: Color = Color.Unspecified,
    title: String? = null,
) {
    val image = remember(icon, style, color, secondaryColor) { icon.imageVector(style, color, secondaryColor) }
    Image(imageVector = image, contentDescription = title, modifier = modifier.size(size))
}
