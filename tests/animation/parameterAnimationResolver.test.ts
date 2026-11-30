import assert from "node:assert/strict";
import test from "node:test";
import { resolveParameterAnimation, resolvePlaybackClock } from "../../src/desktop-preview/parameterAnimationResolver.js";

function animation(
  keyframes: Array<Record<string, unknown>>,
  fieldId = "value",
  targetId = "",
) {
  return {
    schemaVersion: 2,
    tracks: [{ id: "track-1", fieldId, targetId, keyframes }],
  };
}

test("an absent track returns the base value without claiming animation", () => {
  assert.deepEqual(resolveParameterAnimation({ schemaVersion: 2, tracks: [] }, "value", "", 4, "base"), {
    value: "base",
    animated: false,
  });
});

test("a disabled-only track is animated but resolves to base", () => {
  const result = resolveParameterAnimation(animation([
    { id: "k0", frame: 0, value: "hidden", interpolation: "hold", enabled: false },
  ]), "value", "", 10, "base");
  assert.deepEqual(result, { value: "base", animated: true });
});

test("interval boundaries are exact and the last keyframe holds", () => {
  const data = animation([
    { id: "k0", frame: 2, value: 10, interpolation: "hold", enabled: true },
    { id: "k1", frame: 6, value: 30, interpolation: "linear", enabled: true },
  ]);
  assert.equal(resolveParameterAnimation(data, "value", "", 1, 5).value, 10);
  assert.equal(resolveParameterAnimation(data, "value", "", 2, 5).value, 10);
  assert.equal(resolveParameterAnimation(data, "value", "", 5, 5).value, 25);
  assert.equal(resolveParameterAnimation(data, "value", "", 6, 5).value, 30);
  assert.equal(resolveParameterAnimation(data, "value", "", 99, 5).value, 30);
});

test("interpolation belongs to the destination keyframe", () => {
  const holdDestination = animation([
    { id: "k0", frame: 0, value: 0, interpolation: "linear" },
    { id: "k1", frame: 10, value: 100, interpolation: "hold" },
  ]);
  const linearDestination = animation([
    { id: "k0", frame: 0, value: 0, interpolation: "hold" },
    { id: "k1", frame: 10, value: 100, interpolation: "linear" },
  ]);
  assert.equal(resolveParameterAnimation(holdDestination, "value", "", 5, -1).value, 0);
  assert.equal(resolveParameterAnimation(linearDestination, "value", "", 5, -1).value, 50);
});

test("negative owner-local keyframes provide preroll interpolation at owner zero", () => {
  const data = animation([
    { id: "before", frame: -10, value: 0, interpolation: "hold", enabled: true },
    { id: "after", frame: 10, value: 100, interpolation: "linear", enabled: true },
  ]);
  assert.equal(resolveParameterAnimation(data, "value", "", -11, -1).value, 0);
  assert.equal(resolveParameterAnimation(data, "value", "", 0, -1).value, 50);
});

test("ease-in-out uses smoothstep and discrete values hold", () => {
  const numeric = animation([
    { id: "k0", frame: 0, value: 0, interpolation: "hold" },
    { id: "k1", frame: 4, value: 8, interpolation: "easeInOut" },
  ]);
  const discrete = animation([
    { id: "k0", frame: 0, value: false, interpolation: "hold" },
    { id: "k1", frame: 4, value: true, interpolation: "linear" },
  ]);
  assert.equal(resolveParameterAnimation(numeric, "value", "", 1, -1).value, 1.25);
  assert.equal(resolveParameterAnimation(numeric, "value", "", 2, -1).value, 4);
  assert.equal(resolveParameterAnimation(discrete, "value", "", 3, true).value, false);
  assert.equal(resolveParameterAnimation(discrete, "value", "", 4, false).value, true);
});

test("declared numeric pairs interpolate without inferring string semantics", () => {
  const data = animation([
    { id: "k0", frame: 0, value: "0|10", interpolation: "hold" },
    { id: "k1", frame: 4, value: "10|-10", interpolation: "linear" },
  ]);
  assert.equal(
    resolveParameterAnimation(data, "value", "", 2, "0|0", "integerPair").value,
    "5|0",
  );
  assert.equal(resolveParameterAnimation(data, "value", "", 2, "base").value, "0|10");
});

test("Label counters and clocks use destination precision and hold incompatible text", () => {
  for (const [from, to, middle] of [
    ["537", "547", "542"], ["1,00", "-2", "-0,50"], ["0.1", "0.2", "0.2"],
    ["01:02", "00:58", "01:00"], ["00:59:58", "01:00:02", "01:00:00"],
    ["01:30", "00:02:00", "01:30"], ["537", "Fin", "537"], ["01:60", "02:00", "01:60"],
    ["9007199254740993", "9007199254740995", "9007199254740994"],
  ]) {
    const track = animation([{ frame: 0, value: from, interpolation: "hold" },
      { frame: 10, value: to, interpolation: "linear" }]);
    assert.equal(resolveParameterAnimation(track, "value", "", 5, "", "text").value, middle);
    assert.equal(resolveParameterAnimation(track, "value", "", 10, "", "text").value, to);
  }
});

test("write-on rewrites by grapheme for deletion and insertion", () => {
  const data = animation([
    { id: "k0", frame: 0, value: "A👨‍👩‍👧‍👦é", interpolation: "hold" },
    { id: "k1", frame: 4, value: "A🙂Z", interpolation: "writeOn" },
  ]);
  assert.equal(resolveParameterAnimation(data, "value", "", 0, "").value, "A👨‍👩‍👧‍👦é");
  assert.equal(resolveParameterAnimation(data, "value", "", 1, "").value, "A👨‍👩‍👧‍👦");
  assert.equal(resolveParameterAnimation(data, "value", "", 2, "").value, "A");
  assert.equal(resolveParameterAnimation(data, "value", "", 3, "").value, "A🙂");
  assert.equal(resolveParameterAnimation(data, "value", "", 4, "").value, "A🙂Z");
});

test("write-on animation reveals its first operation at frame one and ends on the destination", () => {
  const data = animation([
    { id: "k0", frame: 0, value: "", interpolation: "hold" },
    { id: "k1", frame: 100, value: "AB", interpolation: "writeOn" },
  ]);
  assert.equal(resolveParameterAnimation(data, "value", "", 0, "base").value, "");
  assert.equal(resolveParameterAnimation(data, "value", "", 1, "base").value, "A");
  assert.equal(resolveParameterAnimation(data, "value", "", 99, "base").value, "A");
  assert.equal(resolveParameterAnimation(data, "value", "", 100, "base").value, "AB");
});

test("fieldId and targetId select one exact track", () => {
  const data = {
    schemaVersion: 2,
    tracks: [
      { id: "a", fieldId: "text", targetId: "m1", keyframes: [{ id: "a0", frame: 0, value: "one" }] },
      { id: "b", fieldId: "text", targetId: "m2", keyframes: [{ id: "b0", frame: 0, value: "two" }] },
    ],
  };
  assert.equal(resolveParameterAnimation(data, "text", "m1", 0, "base").value, "one");
  assert.equal(resolveParameterAnimation(data, "text", "m2", 0, "base").value, "two");
  assert.equal(resolveParameterAnimation(data, "text", "m3", 0, "base").value, "base");
});

test("parameter resolution rejects malformed transient animation documents", () => {
  const malformed = [
    { tracks: null },
    { tracks: {} },
    { tracks: [null] },
    { tracks: [{ fieldId: "", keyframes: [] }] },
    { tracks: [{ fieldId: "value", targetId: null, keyframes: [] }] },
    { tracks: [
      { fieldId: "value", keyframes: [] },
      { fieldId: "value", targetId: "", keyframes: [] },
    ] },
    { tracks: [{ fieldId: "value", keyframes: {} }] },
    { tracks: [{ fieldId: "value", keyframes: [null] }] },
    { tracks: [{ fieldId: "value", keyframes: [{ frame: 0 }] }] },
    { tracks: [{ fieldId: "value", keyframes: [{ frame: 0, value: 1, enabled: "true" }] }] },
    { tracks: [{ fieldId: "value", keyframes: [{ frame: 0, value: 1, interpolation: null }] }] },
    { tracks: [{ fieldId: "value", keyframes: [{ frame: 0, value: 1, interpolation: "spline" }] }] },
    { tracks: [{ fieldId: "value", keyframes: [{ frame: 2, value: 1 }, { frame: 1, value: 2 }] }] },
  ];
  for (const value of malformed) {
    assert.throws(() => resolveParameterAnimation(value, "value", "", 0, "base"));
  }
});

 test("playback clock integrates pause and resume independently of seek order", () => {
  const document = animation([
    {frame: 0, value: true}, {frame: 5, value: false},
    {frame: 10, value: true}, {frame: 20, value: false},
    {frame: 25, value: true, enabled: false},
  ], "isPlaying", "item");
  for (const [frame, elapsed, playing] of [[30,15,false], [0,0,true], [7,5,false], [12,7,true], [5,5,false], [20,15,false]] as const) {
    assert.deepEqual(resolvePlaybackClock(document, "isPlaying", "item", frame, false),
      {elapsedFrames: elapsed, isPlaying: playing});
  }
  assert.deepEqual(resolvePlaybackClock(document, "isPlaying", "other", 12, true),
    {elapsedFrames: 12, isPlaying: true});
 });
 test("playback clock uses static state and clips negative keys to owner origin", () => {
  assert.deepEqual(resolvePlaybackClock({}, "play", "", 25, false), {elapsedFrames: 0, isPlaying: false});
  assert.deepEqual(resolvePlaybackClock({}, "play", "", 25, true), {elapsedFrames: 25, isPlaying: true});
  const document = animation([{frame:-10,value:true},{frame:5,value:false}], "play");
  assert.deepEqual(resolvePlaybackClock(document, "play", "", 15, false), {elapsedFrames: 5, isPlaying: false});
 });
