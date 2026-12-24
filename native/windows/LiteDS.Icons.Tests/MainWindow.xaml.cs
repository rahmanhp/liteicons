using System;
using System.Collections.Generic;
using System.Linq;
using System.Runtime.InteropServices.WindowsRuntime;
using System.Threading.Tasks;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Media.Imaging;

namespace LiteDS.Icons.Tests;

public sealed partial class MainWindow : Window
{
    public MainWindow() => InitializeComponent();

    private async void OnLoaded(object sender, RoutedEventArgs e)
    {
        try
        {
            EveryIconDraws();
            Properties();
            await Pixels();
            Console.WriteLine("All checks passed.");
            Environment.Exit(0);
        }
        catch (Exception error)
        {
            App.Fail(error);
        }
    }

    private static void Check(bool ok, string message)
    {
        if (!ok) throw new InvalidOperationException(message);
    }

    /// <summary>WinUI reads the path data of every icon and style.</summary>
    private static void EveryIconDraws()
    {
        IReadOnlyList<LiteIconData> all = LiteIcons.All;
        Check(all.Count == 1253, $"{all.Count} icons");
        Check(all.Select(i => i.Slug).Distinct().Count() == all.Count, "Slugs are not unique");
        var icon = new LiteIcon();
        foreach (LiteIconData data in all)
        {
            foreach (IconStyle style in Enum.GetValues<IconStyle>())
            {
                Check(data.Layers(style).Any(), $"{data.Slug} {style} is empty");
                icon.Icon = data;
                icon.IconStyle = style;
            }
        }
    }

    private void Properties()
    {
        Check(LiteIcons.ArrowRight.Name == "Arrow Right", "Name");
        Check(LiteIcons.Heart.Tags.Count > 0, "Tags");
        Check(Heart.ActualWidth == 24 && Heart.ActualHeight == 24, $"Default size is {Heart.ActualWidth} x {Heart.ActualHeight}");
        Check(AutomationProperties.GetName(Heart) == "Like", "Title is not the accessible name");
        Check(AutomationProperties.GetAccessibilityView(Printer) == AccessibilityView.Raw, "An icon without a title is not hidden");
    }

    private async Task Pixels()
    {
        // The printer body is filled and the dot at (16, 9.5) is cut out of it.
        byte[] printer = await Render(Printer);
        Check(Pixel(printer, 12, 9.5) == (255, 0, 0, 255), $"Printer body is {Pixel(printer, 12, 9.5)}");
        Check(Pixel(printer, 16, 9.5).Alpha == 0, $"Printer dot is {Pixel(printer, 16, 9.5)}");
        byte[] heart = await Render(Twotone);
        Check(Pixel(heart, 12, 12) == (0, 0, 255, 255), $"Second tone is {Pixel(heart, 12, 12)}");
    }

    private static async Task<byte[]> Render(LiteIcon icon)
    {
        var bitmap = new RenderTargetBitmap();
        await bitmap.RenderAsync(icon, 240, 240);
        Check(bitmap.PixelWidth == 240 && bitmap.PixelHeight == 240, $"Bitmap is {bitmap.PixelWidth} x {bitmap.PixelHeight}");
        return (await bitmap.GetPixelsAsync()).ToArray();
    }

    /// <summary>The color at a point of the 24 × 24 grid.</summary>
    private static (byte Red, byte Green, byte Blue, byte Alpha) Pixel(byte[] bgra, double x, double y)
    {
        int at = (((int)(y * 10) * 240) + (int)(x * 10)) * 4;
        return (bgra[at + 2], bgra[at + 1], bgra[at], bgra[at + 3]);
    }
}
