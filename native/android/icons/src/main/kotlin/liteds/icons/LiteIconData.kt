package liteds.icons

import androidx.compose.runtime.Immutable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathFillType
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.graphics.vector.addPathNodes
import androidx.compose.ui.unit.dp

/** The look of an icon. */
public enum class IconStyle { Stroke, Solid, Twotone }

/** One icon of Lite Icons, in its three styles. Pick one with `LiteIcons.Heart` and show it with [LiteIcon]. */
@Immutable
public class LiteIconData internal constructor(
    /** The name on the website, such as "Arrow Right". */
    public val name: String,
    /** The name in links, such as "arrow-right". */
    public val slug: String,
    public val category: String,
    private val tagList: String,
    private val stroke: String,
    private val solid: String,
    private val twotone: String,
) {
    /** Other words people search for. */
    public val tags: List<String> get() = tagList.split(",").filter { it.isNotEmpty() }

    /**
     * The icon as an [ImageVector], for components that take one, such as Material's `Icon`.
     *
     * @param color the icon color. Material's `Icon` replaces it with its own tint.
     * @param secondaryColor Twotone only: the color of the second tone. By default the icon color at 20%.
     */
    public fun imageVector(
        style: IconStyle = IconStyle.Stroke,
        color: Color = Color.Black,
        secondaryColor: Color = Color.Unspecified,
    ): ImageVector {
        val data = when (style) {
            IconStyle.Stroke -> stroke
            IconStyle.Solid -> solid
            IconStyle.Twotone -> twotone
        }
        val builder = ImageVector.Builder(
            name = "LiteIcons.$slug.${style.name}",
            defaultWidth = 24.dp,
            defaultHeight = 24.dp,
            viewportWidth = 24f,
            viewportHeight = 24f,
        )
        // The data format is described in scripts/native-icons.ts.
        for (layer in data.split('|')) {
            val secondary = layer.startsWith('~')
            val evenOdd = layer.startsWith(if (secondary) "~!" else "!")
            val ownColor = secondary && secondaryColor != Color.Unspecified
            builder.addPath(
                pathData = addPathNodes(layer.trimStart('~', '!')),
                pathFillType = if (evenOdd) PathFillType.EvenOdd else PathFillType.NonZero,
                fill = SolidColor(if (ownColor) secondaryColor else color),
                fillAlpha = if (secondary && !ownColor) 0.2f else 1f,
            )
        }
        return builder.build()
    }

    override fun equals(other: Any?): Boolean = other is LiteIconData && other.slug == slug

    override fun hashCode(): Int = slug.hashCode()

    override fun toString(): String = "LiteIcons.$slug"
}
