using System;
using System.Globalization;
using System.Linq;
using System.Numerics;
using System.Text.RegularExpressions;

namespace Mockups.DesktopEditorShell.EditorShell;

internal static partial class LinearLabelText
{
    [GeneratedRegex(@"\A[0-9]+(?::[0-5][0-9]){1,2}\z")]
    private static partial Regex Clock();

    [GeneratedRegex(@"\A([+-]?)([0-9]+)(?:([.,])([0-9]+))?\z")]
    private static partial Regex DecimalText();

    internal static string Interpolate(string from, string to, double elapsed, int duration)
    {
        BigInteger Between(BigInteger start, BigInteger end)
        {
            var numerator = elapsed;
            var denominator = new BigInteger(duration);
            while (!double.IsInteger(numerator))
            {
                numerator *= 2;
                denominator *= 2;
            }
            var value = start * denominator + (end - start) * new BigInteger(numerator);
            return (value + value.Sign * (denominator / 2)) / denominator;
        }

        if (Clock().IsMatch(from) && Clock().IsMatch(to))
        {
            var first = from.Split(':');
            var last = to.Split(':');
            if (first.Length != last.Length) return from;
            static BigInteger Units(string[] parts) => parts.Aggregate(BigInteger.Zero,
                (total, part) => total * 60 + BigInteger.Parse(part, CultureInfo.InvariantCulture));
            var value = Between(Units(first), Units(last));
            var parts = new string[first.Length];
            for (var i = parts.Length - 1; i > 0; i--)
            {
                parts[i] = (value % 60).ToString("D2", CultureInfo.InvariantCulture);
                value /= 60;
            }
            parts[0] = value.ToString(CultureInfo.InvariantCulture).PadLeft(Math.Min(first[0].Length, last[0].Length), '0');
            return string.Join(":", parts);
        }

        var a = DecimalText().Match(from);
        var b = DecimalText().Match(to);
        if (!a.Success || !b.Success || (a.Groups[3].Success && b.Groups[3].Success
            && a.Groups[3].Value != b.Groups[3].Value)) return from;
        var precision = Math.Max(a.Groups[4].Length, b.Groups[4].Length);
        BigInteger Scaled(Match match) => BigInteger.Parse(match.Groups[1].Value + match.Groups[2].Value
            + match.Groups[4].Value.PadRight(precision, '0'), CultureInfo.InvariantCulture);
        var number = Between(Scaled(a), Scaled(b));
        var digits = BigInteger.Abs(number).ToString(CultureInfo.InvariantCulture).PadLeft(precision + 1, '0');
        var sign = number.Sign < 0 ? "-" : a.Groups[1].Value == "+" && b.Groups[1].Value == "+" ? "+" : "";
        var separator = a.Groups[3].Success ? a.Groups[3].Value : b.Groups[3].Value;
        return sign + (precision == 0 ? digits : digits.Insert(digits.Length - precision, separator));
    }
}
