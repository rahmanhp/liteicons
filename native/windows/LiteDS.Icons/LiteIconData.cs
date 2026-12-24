using System;
using System.Collections.Generic;
using System.Linq;

namespace LiteDS.Icons;

/// <summary>The look of an icon.</summary>
public enum IconStyle
{
    /// <summary>Outlined, for most of the interface.</summary>
    Stroke,

    /// <summary>Filled, for selected states and small sizes.</summary>
    Solid,

    /// <summary>Outlined, with a lighter second tone.</summary>
    Twotone,
}

/// <summary>One icon of Lite Icons, in its three styles. Pick one with <c>LiteIcons.Heart</c> and show it with <see cref="LiteIcon"/>.</summary>
public sealed class LiteIconData : IEquatable<LiteIconData>
{
    private readonly string tags;
    private readonly string stroke;
    private readonly string solid;
    private readonly string twotone;

    internal LiteIconData(string name, string slug, string category, string tags, string stroke, string solid, string twotone)
    {
        Name = name;
        Slug = slug;
        Category = category;
        this.tags = tags;
        this.stroke = stroke;
        this.solid = solid;
        this.twotone = twotone;
    }

    /// <summary>The name on the website, such as "Arrow Right".</summary>
    public string Name { get; }

    /// <summary>The name in links, such as "arrow-right".</summary>
    public string Slug { get; }

    /// <summary>The category on the website.</summary>
    public string Category { get; }

    /// <summary>Other words people search for.</summary>
    public IReadOnlyList<string> Tags => tags.Split(',', StringSplitOptions.RemoveEmptyEntries);

    /// <inheritdoc/>
    public bool Equals(LiteIconData? other) => other is not null && other.Slug == Slug;

    /// <inheritdoc/>
    public override bool Equals(object? obj) => Equals(obj as LiteIconData);

    /// <inheritdoc/>
    public override int GetHashCode() => Slug.GetHashCode(StringComparison.Ordinal);

    /// <inheritdoc/>
    public override string ToString() => Name;

    /// <summary>The shapes of one style, from back to front. The data format is described in scripts/native-icons.ts.</summary>
    internal IEnumerable<LiteIconLayer> Layers(IconStyle style)
    {
        string data = style switch
        {
            IconStyle.Solid => solid,
            IconStyle.Twotone => twotone,
            _ => stroke,
        };
        return data.Split('|').Select(LiteIconLayer.Parse);
    }
}

/// <summary>One filled shape of an icon, on the 24 × 24 grid. <c>Data</c> is XAML path data.</summary>
internal readonly record struct LiteIconLayer(string Data, bool IsSecondary)
{
    internal static LiteIconLayer Parse(string layer)
    {
        bool secondary = layer.StartsWith('~');
        string path = secondary ? layer[1..] : layer;
        bool evenOdd = path.StartsWith('!');
        // XAML path data is even-odd unless it says F1 (nonzero).
        return new LiteIconLayer(evenOdd ? "F0 " + path[1..] : "F1 " + path, secondary);
    }
}
