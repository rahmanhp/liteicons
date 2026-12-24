package liteds.icons

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathFillType
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.vector.PathNode
import androidx.compose.ui.graphics.vector.VectorPath
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class LiteIconsTest {
    private fun LiteIconData.paths(style: IconStyle, secondaryColor: Color = Color.Unspecified) =
        imageVector(style, Color.Red, secondaryColor).root.map { it as VectorPath }

    @Test
    fun everyIconHasThreeStyles() {
        val icons = LiteIcons.all
        assertEquals(1253, icons.size)
        assertEquals(icons.size, icons.map { it.slug }.toSet().size)
        for (icon in icons) for (style in IconStyle.entries) {
            val paths = icon.paths(style)
            assertTrue("${icon.slug} $style", paths.isNotEmpty())
            for (path in paths) {
                assertTrue("${icon.slug} $style", path.pathData.first() is PathNode.MoveTo && path.pathData.last() is PathNode.Close)
                assertTrue("${icon.slug} $style", style == IconStyle.Twotone || path.fillAlpha == 1f)
            }
        }
    }

    @Test
    fun metadata() {
        assertEquals("Arrow Right", LiteIcons.ArrowRight.name)
        assertEquals("arrow-right", LiteIcons.ArrowRight.slug)
        assertTrue(LiteIcons.Heart.tags.isNotEmpty())
        assertEquals(LiteIcons.Heart, LiteIcons.Heart)
    }

    @Test
    fun secondTone() {
        assertEquals(listOf(0.2f, 1f), LiteIcons.Heart.paths(IconStyle.Twotone).map { it.fillAlpha })
        val second = LiteIcons.Heart.paths(IconStyle.Twotone, secondaryColor = Color.Blue).first()
        assertEquals(1f, second.fillAlpha)
        assertEquals(SolidColor(Color.Blue), second.fill)
    }

    @Test
    fun evenOddLayers() {
        assertTrue(LiteIcons.Turtle.paths(IconStyle.Stroke).any { it.pathFillType == PathFillType.EvenOdd })
        assertTrue(LiteIcons.Heart.paths(IconStyle.Stroke).all { it.pathFillType == PathFillType.NonZero })
    }
}
