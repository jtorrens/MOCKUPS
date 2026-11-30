import { linearLabelText } from "./linearLabelText.js";
import { eventBurst } from "./eventBurst.js";
import { optionalString, requiredString } from "./componentResolverCommon.js";
import { optionalObjectArray } from "./previewJsonHelpers.js";
import { requiredNumberValue } from "./previewValueHelpers.js";
import {
  textGraphemes,
  writeOnFrameStepCount,
} from "./previewTextRevealHelpers.js";
import { validateTransientAnimationDocument } from "./transientAnimationDocument.js";

type JsonRecord = Record<string, unknown>;

export type ResolvedParameterAnimation = {
  value: unknown;
  animated: boolean;
  sourceKeyframeFrame?: number;
  previousValue?: unknown;
};

export function parameterAnimationValueKind(kind: unknown) {
  if (kind === "IntegerPair") return "integerPair";
  if (kind === "DecimalPair") return "decimalPair";
  if (kind === "StringSingleLine") return "text";
  return undefined;
}

export function resolveParameterAnimation(
  animation: JsonRecord,
  fieldId: string,
  targetId: string,
  frame: number,
  baseValue: unknown,
  valueKind?: ReturnType<typeof parameterAnimationValueKind>,
): ResolvedParameterAnimation {
  const keyframes = parameterKeyframes(animation, fieldId, targetId);
  if (!keyframes) return { value: baseValue, animated: false };
  if (keyframes.length === 0) {
    return { value: baseValue, animated: true };
  }
  if (frame < keyframes[0]!.frame) {
    return { value: keyframes[0]!.value, animated: true };
  }

  const exact = keyframes.find((keyframe) => keyframe.frame === frame);
  if (exact) {
    const exactIndex = keyframes.indexOf(exact);
    return {
      value: exact.value,
      animated: true,
      sourceKeyframeFrame: exact.frame,
      previousValue: exactIndex > 0 ? keyframes[exactIndex - 1]!.value : baseValue,
    };
  }
  const destinationIndex = keyframes.findIndex((keyframe) => keyframe.frame > frame);
  if (destinationIndex < 0) {
    const final = keyframes[keyframes.length - 1]!;
    return {
      value: final.value,
      animated: true,
      sourceKeyframeFrame: final.frame,
      previousValue: keyframes.length > 1 ? keyframes[keyframes.length - 2]!.value : baseValue,
    };
  }

  const source = keyframes[destinationIndex - 1]!;
  const destination = keyframes[destinationIndex]!;
  const durationFrames = Math.max(1, destination.frame - source.frame);
  const elapsedFrame = frame - source.frame;
  const progress = elapsedFrame / durationFrames;
  if (destination.interpolation === "writeOn"
      && typeof source.value === "string"
      && typeof destination.value === "string") {
    return {
      value: rewriteText(
        source.value,
        destination.value,
        elapsedFrame,
        durationFrames,
      ),
      animated: true,
      sourceKeyframeFrame: source.frame,
      previousValue: destinationIndex > 1 ? keyframes[destinationIndex - 2]!.value : baseValue,
    };
  }
  if ((destination.interpolation === "linear" || destination.interpolation === "easeInOut")
      && typeof source.value === "number"
      && typeof destination.value === "number") {
    const p = destination.interpolation === "easeInOut"
      ? progress * progress * (3 - 2 * progress)
      : progress;
    return {
      value: source.value + (destination.value - source.value) * p,
      animated: true,
      sourceKeyframeFrame: source.frame,
      previousValue: destinationIndex > 1 ? keyframes[destinationIndex - 2]!.value : baseValue,
    };
  }
  if ((destination.interpolation === "linear" || destination.interpolation === "easeInOut")
      && (valueKind === "integerPair" || valueKind === "decimalPair")
      && typeof source.value === "string"
      && typeof destination.value === "string") {
    const sourcePair = numericPair(source.value);
    const destinationPair = numericPair(destination.value);
    if (sourcePair && destinationPair) {
      const p = destination.interpolation === "easeInOut"
        ? progress * progress * (3 - 2 * progress)
        : progress;
      const interpolated = sourcePair.map((value, index) =>
        value + (destinationPair[index]! - value) * p
      );
      return {
        value: interpolated
          .map((value) => valueKind === "integerPair" ? Math.round(value) : value)
          .join("|"),
        animated: true,
        sourceKeyframeFrame: source.frame,
        previousValue: destinationIndex > 1 ? keyframes[destinationIndex - 2]!.value : baseValue,
      };
    }
  }
  return {
    value: destination.interpolation === "linear" && valueKind === "text"
      && typeof source.value === "string" && typeof destination.value === "string"
      ? linearLabelText(source.value, destination.value, elapsedFrame, durationFrames)
      : source.value,
    animated: true,
    sourceKeyframeFrame: source.frame,
    previousValue: destinationIndex > 1 ? keyframes[destinationIndex - 2]!.value : baseValue,
  };
}

/** Project live births from owner-local triggers at the requested frame. */
export function resolveTimelineEvents(animation: JsonRecord, fieldId: string, targetId: string, frame: number, duration: number, burstConfig: unknown) {
  if (!Number.isInteger(duration) || duration <= 0) throw new Error("Event duration must be a positive frame count");
  const burst = eventBurst(burstConfig);
  const events = [];
  for (const key of parameterKeyframes(animation, fieldId, targetId) ?? []) {
    if (key.frame > frame) break;
    const age = frame - key.frame;
    if (age >= burst.lastOffset + duration) continue;
    if (typeof key.id !== "string" || !key.id.trim() || key.interpolation !== "hold") {
      throw new Error(`Event track '${fieldId}' requires stable ids and hold keyframes`);
    }
    const first = burst.interval === 0 ? 0 : Math.max(0, Math.floor((age - duration) / burst.interval) + 1);
    const last = burst.interval === 0 ? burst.count - 1 : Math.min(burst.count - 1, Math.floor(age / burst.interval));
    for (let index = first; index <= last; index++) {
      events.push({
        id: key.id + ":" + index, triggerId: key.id, burstIndex: index, burstCount: burst.count,
        value: key.value, age: age - index * burst.interval,
      });
    }
  }
  return events;
}

function parameterKeyframes(animation: JsonRecord, fieldId: string, targetId: string) {
  validateTransientAnimationDocument(animation);
  const track = optionalObjectArray(animation, "tracks", "runtime owner animation")
    .find((candidate) =>
      optionalString(candidate, "fieldId") === fieldId
      && optionalString(candidate, "targetId") === targetId);
  if (!track) return undefined;

  return optionalObjectArray(track, "keyframes", "runtime animation track")
    .filter((keyframe) => keyframe.enabled !== false)
    .map((keyframe) => ({
      id: keyframe.id,
      frame: requiredNumberValue(keyframe.frame, "runtime animation keyframe frame"),
      value: keyframe.value,
      interpolation: Object.hasOwn(keyframe, "interpolation")
        ? requiredString(keyframe, "interpolation", "runtime animation keyframe interpolation")
        : "hold",
    }));
}

/** Integrates a discrete play state on its owner clock, independently of seek order. */
export function resolvePlaybackClock(
  animation: JsonRecord, fieldId: string, targetId: string,
  localFrame: number, basePlaying: boolean,
) {
  const keyframes = parameterKeyframes(animation, fieldId, targetId) ?? [];
  const boolean = (value: unknown) => {
    if (typeof value !== "boolean") throw new Error(`${fieldId} playback requires Boolean keyframes`);
    return value;
  };
  // Parameter tracks hold their first enabled value backwards; the owner's
  // visible clock still begins at zero, including for negative keyframes.
  let playing = keyframes.length ? boolean(keyframes[0]!.value) : basePlaying;
  let cursor = 0;
  let elapsedFrames = 0;
  const end = Math.max(0, localFrame);
  for (const keyframe of keyframes) {
    const value = boolean(keyframe.value);
    if (keyframe.frame <= 0) { playing = value; continue; }
    if (keyframe.frame > end) break;
    if (playing) elapsedFrames += keyframe.frame - cursor;
    cursor = keyframe.frame;
    playing = value;
  }
  if (playing) elapsedFrames += end - cursor;
  return { elapsedFrames, isPlaying: playing };
}

function numericPair(value: string): [number, number] | undefined {
  const parts = value.split("|", 2).map((part) => Number(part.replace(",", ".")));
  return parts.length === 2 && parts.every(Number.isFinite)
    ? [parts[0]!, parts[1]!]
    : undefined;
}

function rewriteText(
  source: string,
  destination: string,
  elapsedFrame: number,
  durationFrames: number,
) {
  const from = textGraphemes(source);
  const to = textGraphemes(destination);
  let common = 0;
  while (common < from.length && common < to.length && from[common] === to[common]) common += 1;
  const removals = from.length - common;
  const additions = to.length - common;
  const operationCount = removals + additions;
  const step = writeOnFrameStepCount(
    operationCount,
    elapsedFrame,
    durationFrames,
  );
  const removed = Math.min(removals, step);
  const appended = Math.max(0, step - removals);
  return from.slice(0, from.length - removed).concat(to.slice(common, common + appended)).join("");
}
