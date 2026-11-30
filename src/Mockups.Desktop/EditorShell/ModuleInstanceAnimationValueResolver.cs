using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Text.Json.Nodes;

namespace Mockups.DesktopEditorShell.EditorShell;

internal static class ModuleInstanceAnimationValueResolver
{
    public static AnimationKeyframeView? WriteOnEditingKeyframe(AnimationTrackView track, int frame)
    {
        var enabled = track.Keyframes.Where(key => key.Enabled).OrderBy(key => key.Frame).ToList();
        if (enabled.Any(key => key.Frame == frame)) return null;
        var source = enabled.LastOrDefault(key => key.Frame < frame);
        var destination = enabled.FirstOrDefault(key => key.Frame > frame);
        return source is not null && destination?.Interpolation == "writeOn"
            && Text(source.Value, out _) && Text(destination.Value, out _)
                ? destination : null;
    }

    public static string ResolveDisplayValue(
        AnimationTrackView track,
        double frame,
        JsonNode baseValue,
        ValueKind kind)
    {
        var value = ResolveValue(track, frame, baseValue, kind);
        if (kind == ValueKind.Boolean
            && value is JsonValue boolean
            && boolean.TryGetValue<bool>(out var flag))
        {
            return flag ? "true" : "false";
        }
        if (kind == ValueKind.Integer && TryNumber(value, out var integer))
        {
            return Math.Round(integer, MidpointRounding.AwayFromZero)
                .ToString(CultureInfo.InvariantCulture);
        }
        if (kind == ValueKind.Decimal && TryNumber(value, out var number))
        {
            return number.ToString("0.################", CultureInfo.InvariantCulture);
        }
        if (value is JsonValue scalar && scalar.TryGetValue<string>(out var text)) return text;
        return value.ToJsonString().Trim('"');
    }

    internal static JsonNode ResolveValue(
        AnimationTrackView track,
        double frame,
        JsonNode baseValue,
        ValueKind kind)
    {
        var keyframes = track.Keyframes
            .Where((keyframe) => keyframe.Enabled && keyframe.Value is not null)
            .OrderBy((keyframe) => keyframe.Frame)
            .ToList();
        if (keyframes.Count == 0) return baseValue.DeepClone();
        if (frame < keyframes[0].Frame) return keyframes[0].Value!.DeepClone();

        var exact = keyframes.FirstOrDefault((keyframe) => Math.Abs(keyframe.Frame - frame) < 0.0000001);
        if (exact?.Value is not null) return exact.Value.DeepClone();

        var destinationIndex = keyframes.FindIndex((keyframe) => keyframe.Frame > frame);
        if (destinationIndex < 0) return keyframes[^1].Value!.DeepClone();

        var source = keyframes[destinationIndex - 1];
        var destination = keyframes[destinationIndex];
        var durationFrames = Math.Max(1, destination.Frame - source.Frame);
        var elapsedFrame = frame - source.Frame;
        var progress = Math.Clamp(
            elapsedFrame / durationFrames,
            0,
            1);
        if (destination.Interpolation == "writeOn"
            && Text(source.Value, out var sourceText)
            && Text(destination.Value, out var destinationText))
        {
            return JsonValue.Create(RewriteText(
                sourceText,
                destinationText,
                elapsedFrame,
                durationFrames))!;
        }
        if (kind is (ValueKind.StringSingleLine or ValueKind.StringMultiline) && destination.Interpolation == "linear"
            && Text(source.Value, out var startText)
            && Text(destination.Value, out var endText))
        {
            return JsonValue.Create(LinearLabelText.Interpolate(startText, endText, elapsedFrame, durationFrames))!;
        }
        if (destination.Interpolation is "linear" or "easeInOut"
            && TryNumber(source.Value, out var sourceNumber)
            && TryNumber(destination.Value, out var destinationNumber))
        {
            var amount = destination.Interpolation == "easeInOut"
                ? progress * progress * (3 - 2 * progress)
                : progress;
            return JsonValue.Create(sourceNumber + ((destinationNumber - sourceNumber) * amount))!;
        }
        return source.Value!.DeepClone();
    }

    private static string RewriteText(
        string source,
        string destination,
        double elapsedFrame,
        double durationFrames)
    {
        var from = Graphemes(source);
        var to = Graphemes(destination);
        var common = 0;
        while (common < from.Count && common < to.Count && from[common] == to[common]) common++;
        var removals = from.Count - common;
        var additions = to.Count - common;
        var operationCount = removals + additions;
        var step = WriteOnFrameStepCount(
            operationCount,
            elapsedFrame,
            durationFrames);
        var removed = Math.Min(removals, step);
        var appended = Math.Max(0, step - removals);
        return string.Concat(from.Take(from.Count - removed).Concat(to.Skip(common).Take(appended)));
    }

    private static int WriteOnFrameStepCount(
        int stepCount,
        double frame,
        double durationFrames)
    {
        if (stepCount <= 0) return 0;
        var duration = Math.Max(1, (int)Math.Floor(durationFrames));
        var elapsed = Math.Max(0, (int)Math.Floor(frame));
        if (elapsed == 0) return 0;
        if (elapsed >= duration || duration == 1) return stepCount;
        if (stepCount == 1) return 1;
        return 1 + ((stepCount - 1) * (elapsed - 1) / (duration - 1));
    }

    private static IReadOnlyList<string> Graphemes(string value)
    {
        var indexes = StringInfo.ParseCombiningCharacters(value);
        return indexes.Select((start, index) => value.Substring(
            start,
            (index + 1 < indexes.Length ? indexes[index + 1] : value.Length) - start)).ToList();
    }

    private static bool Text(JsonNode? value, out string text)
    {
        if (value is JsonValue scalar && scalar.TryGetValue<string>(out var result))
        {
            text = result;
            return true;
        }
        text = "";
        return false;
    }

    private static bool TryNumber(JsonNode? value, out double number)
    {
        if (value is JsonValue scalar)
        {
            if (scalar.TryGetValue<double>(out number)) return true;
            if (scalar.TryGetValue<decimal>(out var decimalValue))
            {
                number = (double)decimalValue;
                return true;
            }
            if (scalar.TryGetValue<int>(out var integer))
            {
                number = integer;
                return true;
            }
        }
        number = 0;
        return false;
    }
}
