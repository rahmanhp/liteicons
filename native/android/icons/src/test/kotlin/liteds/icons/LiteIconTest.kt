package liteds.icons

import android.graphics.Bitmap
import android.graphics.Canvas
import android.view.View
import androidx.compose.foundation.layout.Row
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.test.assertHeightIsEqualTo
import androidx.compose.ui.test.assertWidthIsEqualTo
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.unit.dp
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotEquals
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35])
class LiteIconTest {
    @get:Rule
    val compose = createComposeRule()

    @Test
    fun drawsTheIcon() {
        lateinit var view: View
        compose.setContent {
            view = LocalView.current
            Row {
                LiteIcon(LiteIcons.Print, style = IconStyle.Solid, size = 240.dp, color = Color.Red, title = "Print")
                LiteIcon(LiteIcons.Heart)
            }
        }
        compose.onNodeWithContentDescription("Print").assertWidthIsEqualTo(240.dp).assertHeightIsEqualTo(240.dp)
        val image = Bitmap.createBitmap(240, 240, Bitmap.Config.ARGB_8888)
        compose.runOnIdle { view.draw(Canvas(image)) }
        // The body is filled; the dot at (16, 9.5) is cut out.
        assertEquals(android.graphics.Color.RED, image.getPixel(120, 95))
        assertNotEquals(android.graphics.Color.RED, image.getPixel(160, 95))
    }
}
