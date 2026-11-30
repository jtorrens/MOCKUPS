import { isRecord } from "./previewJsonHelpers.js";
import { requiredNumberValue } from "./previewValueHelpers.js";

export function eventBurst(value: unknown) {
  if (!isRecord(value)) throw new Error("Event track requires a prepared burst");
  const count = requiredNumberValue(value.count, "Event burst count");
  const interval = requiredNumberValue(value.intervalFrames, "Event burst interval");
  if (!Number.isInteger(count) || count < 1 || count > 1000
      || !Number.isInteger(interval) || interval < 0 || interval > 10000)
    throw new Error("Event burst count or interval is out of range");
  return { count, interval, lastOffset: (count - 1) * interval };
}

/** Iterate just the live births of one trigger, independently of how it was scheduled. */
export function* liveBurstEvents(triggerId: string, age: number, duration: number, burst: ReturnType<typeof eventBurst>) {
  if (age < 0 || age >= burst.lastOffset + duration) return;
  const first = burst.interval === 0 ? 0 : Math.max(0, Math.floor((age - duration) / burst.interval) + 1);
  const last = burst.interval === 0 ? burst.count - 1 : Math.min(burst.count - 1, Math.floor(age / burst.interval));
  for (let index = first; index <= last; index++) {
    yield { id: triggerId + ":" + index, triggerId, burstIndex: index, burstCount: burst.count,
      age: age - index * burst.interval };
  }
}
