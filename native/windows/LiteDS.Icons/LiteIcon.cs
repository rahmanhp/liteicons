using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Markup;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Shapes;

namespace LiteDS.Icons;

/// <summary>
/// Shows an icon in WinUI 3. It takes the <c>Foreground</c> of the control it is in, like text. Without a
/// <see cref="Title"/> it is decorative and screen readers skip it.
/// </summary>
/// <example>
/// <code>
/// &lt;icons:LiteIcon Icon="{x:Bind icons:LiteIcons.Heart}" IconStyle="Solid" Size="20" Title="Like" /&gt;
/// </code>
/// </example>
public sealed partial class LiteIcon : UserControl
{
    private const double Grid = 24;
    private const double SecondaryOpacity = 0.2;

    /// <summary>Identifies the <see cref="Icon"/> property.</summary>
    public static readonly DependencyProperty IconProperty = DependencyProperty.Register(
        nameof(Icon), typeof(LiteIconData), typeof(LiteIcon), new PropertyMetadata(null, (d, _) => ((LiteIcon)d).Draw()));

    /// <summary>Identifies the <see cref="IconStyle"/> property.</summary>
    public static readonly DependencyProperty IconStyleProperty = DependencyProperty.Register(
        nameof(IconStyle), typeof(IconStyle), typeof(LiteIcon), new PropertyMetadata(IconStyle.Stroke, (d, _) => ((LiteIcon)d).Draw()));

    /// <summary>Identifies the <see cref="Size"/> property.</summary>
    public static readonly DependencyProperty SizeProperty = DependencyProperty.Register(
        nameof(Size), typeof(double), typeof(LiteIcon), new PropertyMetadata(Grid, (d, _) => ((LiteIcon)d).Resize()));

    /// <summary>Identifies the <see cref="SecondaryForeground"/> property.</summary>
    public static readonly DependencyProperty SecondaryForegroundProperty = DependencyProperty.Register(
        nameof(SecondaryForeground), typeof(Brush), typeof(LiteIcon), new PropertyMetadata(null, (d, _) => ((LiteIcon)d).Paint()));

    /// <summary>Identifies the <see cref="Title"/> property.</summary>
    public static readonly DependencyProperty TitleProperty = DependencyProperty.Register(
        nameof(Title), typeof(string), typeof(LiteIcon), new PropertyMetadata(null, (d, _) => ((LiteIcon)d).Describe()));

    private readonly Canvas canvas = new() { Width = Grid, Height = Grid };
    private readonly Viewbox viewbox;

    /// <summary>Creates an empty icon; set <see cref="Icon"/> to show one.</summary>
    public LiteIcon()
    {
        IsTabStop = false;
        viewbox = new Viewbox { Child = canvas };
        Content = viewbox;
        RegisterPropertyChangedCallback(ForegroundProperty, (d, _) => ((LiteIcon)d).Paint());
        Resize();
        Describe();
    }

    /// <summary>The icon, such as <c>LiteIcons.Heart</c>.</summary>
    public LiteIconData? Icon
    {
        get => (LiteIconData?)GetValue(IconProperty);
        set => SetValue(IconProperty, value);
    }

    /// <summary>Stroke (default), Solid or Twotone.</summary>
    public IconStyle IconStyle
    {
        get => (IconStyle)GetValue(IconStyleProperty);
        set => SetValue(IconStyleProperty, value);
    }

    /// <summary>Width and height in effective pixels. Default 24.</summary>
    public double Size
    {
        get => (double)GetValue(SizeProperty);
        set => SetValue(SizeProperty, value);
    }

    /// <summary>Twotone only: the brush of the second tone. By default the <c>Foreground</c> at 20%.</summary>
    public Brush? SecondaryForeground
    {
        get => (Brush?)GetValue(SecondaryForegroundProperty);
        set => SetValue(SecondaryForegroundProperty, value);
    }

    /// <summary>The accessible name. By default the icon is decorative.</summary>
    public string? Title
    {
        get => (string?)GetValue(TitleProperty);
        set => SetValue(TitleProperty, value);
    }

    private void Draw()
    {
        canvas.Children.Clear();
        if (Icon is null) return;
        foreach (LiteIconLayer layer in Icon.Layers(IconStyle))
        {
            canvas.Children.Add(new Path
            {
                Data = (Geometry)XamlBindingHelper.ConvertValue(typeof(Geometry), layer.Data),
                Tag = layer.IsSecondary,
            });
        }
        Paint();
    }

    private void Paint()
    {
        foreach (UIElement child in canvas.Children)
        {
            var path = (Path)child;
            bool secondary = (bool)path.Tag;
            path.Fill = secondary && SecondaryForeground is not null ? SecondaryForeground : Foreground;
            path.Opacity = secondary && SecondaryForeground is null ? SecondaryOpacity : 1;
        }
    }

    private void Resize()
    {
        viewbox.Width = Size;
        viewbox.Height = Size;
    }

    private void Describe()
    {
        AutomationProperties.SetName(this, Title ?? string.Empty);
        AutomationProperties.SetAccessibilityView(this, string.IsNullOrEmpty(Title) ? AccessibilityView.Raw : AccessibilityView.Content);
        AutomationProperties.SetAutomationControlType(this, AutomationControlType.Image);
    }
}
