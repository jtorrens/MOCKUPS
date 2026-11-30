import assert from "node:assert/strict";
import test from "node:test";

import { resolveAudioComponent } from "../../src/desktop-preview/audioComponentResolver.js";
import { audioComponentToRenderable } from "../../src/desktop-preview/audioComponentRenderable.js";
import { resolveBubbleComponent } from "../../src/desktop-preview/bubbleComponentResolver.js";
import { buttonComponentToRenderableAt, measureButtonComponent } from "../../src/desktop-preview/buttonComponentRenderable.js";
import { resolveButtonComponent } from "../../src/desktop-preview/buttonComponentResolver.js";
import type { DesignPreviewPayload } from "../../src/desktop-preview/designPreviewPayload.js";
import { resolveDrawPasswordComponent } from "../../src/desktop-preview/drawPasswordComponentResolver.js";
import { resolveFaceRecognitionComponent } from "../../src/desktop-preview/faceRecognitionComponentResolver.js";
import { resolveFingerprintComponent } from "../../src/desktop-preview/fingerprintComponentResolver.js";
import { resolveKeyboardComponent } from "../../src/desktop-preview/keyboardComponentResolver.js";
import { keyboardComponentToRenderable } from "../../src/desktop-preview/keyboardComponentRenderable.js";
import type { RenderableNode } from "../../src/visual/renderable/types.js";
import { resolveKeypadComponent } from "../../src/desktop-preview/keypadComponentResolver.js";
import { resolveMediaComponent } from "../../src/desktop-preview/mediaComponentResolver.js";
import { mediaComponentToRenderableAt } from "../../src/desktop-preview/mediaComponentRenderable.js";
import { resolveNotificationComponent } from "../../src/desktop-preview/notificationComponentResolver.js";
import { committedComponentFixture } from "./committedComponentFixture.js";

test("Button resolves independent enabled opacity and pressed scale", () => {
  const source = withInputDefaults(committedComponentFixture("button"));
  const base = resolveButtonComponent(source);
  assert.equal(base.opacity, 1);
  assert.equal(base.scale, 1);
  const modified = resolveButtonComponent(withValues(source, {
    enabled: false,
    pressed: true,
  }));
  assert.equal(modified.opacity, 0.36);
  assert.equal(modified.scale, 0.94);
});

test("Button declares every scalar Runtime field as independently hold-animatable", () => {
  const source = committedComponentFixture("button");
  const preview = JSON.parse(source.designPreviewJson) as {
    inputs: Array<Record<string, unknown>>;
    actions: unknown[];
  };
  assert.deepEqual(preview.inputs.map((input) => input.id), [
    "enabled",
    "pressed",
    "sampleText",
    "iconToken",
    "iconSizeToken",
    "textSizeToken",
    "showBadge",
    "badgeContentMode",
    "badgeIconToken",
    "badgeText",
    "badgeSize",
    "badgeBackgroundPaletteColor",
    "badgeContentPaletteColor",
    "iconColorToken",
    "textColorToken",
    "surfaceTintPaletteColor",
    "surfaceTintAmount",
    "accentType",
    "accentActive",
  ]);
  for (const input of preview.inputs) {
    assert.equal(input.animatable, true);
    assert.deepEqual(input.animationInterpolations, input.id === "sampleText" ? ["hold", "linear"] : ["hold"]);
    assert.deepEqual(input.animationTimeline, input.id === "accentType" || input.id === "accentActive"
      ? { origin: { kind: "ownerStart" }, extendsOwnerDuration: false }
      : { origin: { kind: "ownerStart" } });
  }
  assert.equal(preview.inputs.some((input) =>
    input.id === "state" || input.id === "pushTrigger" || input.id === "pushElapsedMs"), false);
  assert.deepEqual(preview.actions, []);
});

test("Audio playback resolves clamped and looped progress", () => {
  const source = withInputDefaults(committedComponentFixture("audio"));
  assert.equal(resolveAudioComponent(withValues(source, {
    currentTimeSeconds: 2,
    durationSeconds: 5,
  })).playback.progress, 0.4);
  assert.equal(resolveAudioComponent(withValues(source, {
    currentTimeSeconds: 8,
    durationSeconds: 5,
    playbackMode: "once",
  })).playback.currentTimeSeconds, 5);
  assert.equal(resolveAudioComponent(withValues(source, {
    currentTimeSeconds: 8,
    durationSeconds: 5,
    playbackMode: "loop",
  })).playback.currentTimeSeconds, 3);
});

test("Audio requires its prepared Runtime playback time", () => {
  const source = withInputDefaults(committedComponentFixture("audio"));
  const preview = JSON.parse(source.designPreviewJson) as Record<string, unknown>;
  delete preview.currentTimeSeconds;
  assert.throws(
    () => resolveAudioComponent(withDocument(source, preview)),
    /component\.audio\.input\.currentTimeSeconds/,
  );
});

test("Keyboard Shift Backspace and Emoji remain theme-independent vector glyphs in normal scaled and popup states", () => {
  const payload = withValues(withInputDefaults(committedComponentFixture("keyboard")), {
    text: "a", currentCharacter: 0,
  });
  const keyboard = resolveKeyboardComponent(payload);
  function flatten(node: RenderableNode): RenderableNode[] {
    return [node, ...(node.children ?? []).flatMap(flatten)];
  }
  for (const key of ["shift", "backspace", "emoji"]) {
    for (const effect of ["none", "scale", "popup"] as const) {
      const rowIndex = keyboard.rows.findIndex(row => row.some(item => item.id === key));
      assert.ok(rowIndex >= 0);
      const keyIndex = keyboard.rows[rowIndex].findIndex(item => item.id === key);
      const nodes = flatten(keyboardComponentToRenderable({ ...payload, iconMappingJson: JSON.stringify({ tokens: {} }) }, {
        ...keyboard, pressedKey: key, pressedEffect: effect,
      }));
      const prefix = `${keyboard.id}.key.${rowIndex}.${keyIndex}.`;
      const content = nodes.filter(node => node.id.startsWith(prefix) && (node.id.endsWith(".text") || node.id.endsWith(".icon")));
      assert.equal(content.length, 1);
      assert.equal(content[0].type, "path");
      assert.equal(content[0].text, undefined);
      assert.equal(content[0].style!.viewBox, "0 0 24 24");
      assert.equal(nodes.some(node => node.type === "text" && /[⇧⌫☺]/u.test(node.text ?? "")), false);
      if (effect === "popup") assert.ok(content[0].id.endsWith(".popover.icon"));
    }
  }
});

test("Audio Play uses centered vector geometry independent of playback and font metrics", () => {
  const source = withInputDefaults(committedComponentFixture("audio"));
  for (const time of [0, 3]) {
    const payload = withValues(source, { currentTimeSeconds: time, durationSeconds: 12 });
    const audio = resolveAudioComponent(payload);
    for (const size of [24, 48]) {
      const node = audioComponentToRenderable(payload, { ...audio, playCircleSize: size });
      const circle = node.children!.find(child => child.id === `${audio.id}.play`)!;
      const glyph = node.children!.find(child => child.id === `${audio.id}.play.glyph`)!;
      assert.equal(circle.text, undefined);
      assert.equal(glyph.type, "path");
      assert.equal(glyph.text, undefined);
      assert.equal(glyph.style!.viewBox, "0 0 100 100");
      assert.ok(Math.abs(glyph.box!.x + glyph.box!.width / 2 - circle.box!.x - circle.box!.width / 2) < 1e-9);
      assert.ok(Math.abs(glyph.box!.y + glyph.box!.height / 2 - circle.box!.y - circle.box!.height / 2) < 1e-9);
      assert.ok(glyph.box!.width <= circle.box!.width);
    }
  }
});

test("Notification display changes resolve their reflow state and source label", () => {
  const source = withInputDefaults(committedComponentFixture("notification"));
  const theme = JSON.parse(source.themeTokensJson) as {
    motion: { reflowDurationMs: number };
  };
  const resolved = resolveNotificationComponent(withValues(source, {
    displayMode: "detail",
    displayModeFrom: "summary",
    displayModeTransition: true,
    displayModeElapsedMs: theme.motion.reflowDurationMs / 2,
  }));
  assert.ok(resolved.reflow);
  assert.ok(resolved.reflow.progress > 0 && resolved.reflow.progress < 1);
  assert.notEqual(resolved.reflow.fromLabel.subtext, resolved.label.subtext);
});

test("Keyboard resolves the pressed grapheme and entrance Motion from runtime state", () => {
  const source = withInputDefaults(committedComponentFixture("keyboard"));
  const resolved = resolveKeyboardComponent(withValues(source, {
    text: "A",
    currentCharacter: 1,
    trigger: true,
    motionElapsedMs: 150,
  }));
  assert.equal(resolved.pressedKey, "A");
  assert.equal(resolved.mode, "shift");
  assert.equal(resolved.motionFrame.active, true);
  assert.ok(resolved.motionFrame.progress > 0);
});

test("Keyboard requires its complete prepared Runtime input", () => {
  for (const key of ["text", "currentCharacter", "trigger"]) {
    const source = withInputDefaults(committedComponentFixture("keyboard"));
    const preview = JSON.parse(source.designPreviewJson) as Record<string, unknown>;
    delete preview[key];
    assert.throws(
      () => resolveKeyboardComponent(withDocument(source, preview)),
      new RegExp(`component\\.keyboard\\.input\\.${key}`),
      key,
    );
  }
  const source = withInputDefaults(committedComponentFixture("keyboard"));
  assert.equal(
    resolveKeyboardComponent(withValues(source, { text: "" })).pressedKey,
    "",
  );
});

test("Keypad resolves the exact pushed key and preserves all other key states", () => {
  const source = withInputDefaults(committedComponentFixture("keypad"));
  const resolved = resolveKeypadComponent(withValues(source, {
    pushedKey: "item_68a8845aad3d4249bcd954b4b597e75b",
    pushTrigger: true,
    pushElapsedMs: 50,
  }));
  assert.equal(resolved.keys.find((key) => key.value === "5")?.state, "pushed");
  assert.equal(resolved.keys.find((key) => key.value === "4")?.state, "normal");
});

test("Media resolves playback, controls fade and full-screen Motion before painting", () => {
  const source = withInputDefaults(committedComponentFixture("media"));
  const resolved = resolveMediaComponent(withValues(source, {
    isPlaying: true,
    currentTimeSeconds: 2,
    durationSeconds: 12,
    controlsElapsedMs: 100000,
    isFullScreen: true,
    fullScreenTransition: true,
    motionElapsedMs: 100,
  }));
  assert.equal(resolved.playbackState, "playing");
  assert.equal(resolved.currentTimeSeconds, 2);
  assert.equal(resolved.controlsOpacity, 0);
  assert.equal(resolved.displayState, "fullframe");
  assert.equal(resolved.motionFrame.active, true);
  assert.ok(resolved.motionFrame.progress > 0);
});

test("Media paints its rounded Surface border after image content and before controls", () => {
  const source = withInputDefaults(committedComponentFixture("media"));
  const media = resolveMediaComponent(source);
  const node = mediaComponentToRenderableAt(source, media, { x: 20, y: 30, width: 240, height: 160 });
  const ids = node.children?.map(child => child.id) ?? [];
  const background = ids.indexOf(`${media.surface.id}.background`);
  const content = ids.indexOf(`${media.id}.visualClip`);
  const border = ids.indexOf(`${media.surface.id}.border`);
  const controls = ids.indexOf(`${media.id}.controlsClip`);
  assert.ok(background >= 0 && content > background && border > content);
  assert.ok(controls < 0 || controls > border);
  const borderNode = node.children?.[border];
  assert.equal(borderNode?.style?.background, "transparent");
  assert.equal(borderNode?.style?.shadow, undefined);
  assert.equal(borderNode?.style?.surfaceRelief, undefined);
});

test("Media full-screen uses the complete root Screen frame", () => {
  const source = withInputDefaults(committedComponentFixture("media"));
  const rootPreviewFrame = {
    ...source.previewFrame,
    screenX: 10,
    screenY: 20,
    screenWidth: 300,
    screenHeight: 600,
  };
  const fullScreen = resolveMediaComponent(withValues(source, {
    isFullScreen: true,
    fullScreenTransition: false,
  }));
  const node = mediaComponentToRenderableAt(
    { ...source, rootPreviewFrame },
    fullScreen,
    { x: 80, y: 140, width: 120, height: 80 },
  );
  assert.deepEqual(node.box, {
    x: 10,
    y: 20,
    width: 300,
    height: 600,
  });
  assert.deepEqual(
    node.children?.find((child) => child.id.endsWith(".visualClip"))?.box,
    node.box,
  );
  assert.equal(node.style?.rootOverlay, true);
  assert.equal(node.style?.rootOverlayTranslationFactor, 0);
});

test("Media requires its complete prepared source and Motion clock", () => {
  for (const key of ["mediaSource", "motionElapsedMs"]) {
    const source = withInputDefaults(committedComponentFixture("media"));
    const preview = JSON.parse(source.designPreviewJson) as Record<string, unknown>;
    delete preview[key];
    assert.throws(
      () => resolveMediaComponent(withDocument(source, preview)),
      new RegExp(`component\\.media\\.input\\.${key}`),
      key,
    );
  }
  const source = withInputDefaults(committedComponentFixture("media"));
  assert.equal(
    resolveMediaComponent(withValues(source, { mediaSource: "" })).sourceUri,
    "",
  );
});

test("Bubble resolves write-on and embedded video state from the same owner frame", () => {
  const source = withInputDefaults(committedComponentFixture("bubble"));
  const text = "Resolver owned";
  const writeOn = resolveBubbleComponent(withValues(source, {
    sampleText: text,
    writeOnTrigger: true,
    writeOnFrame: 2,
    writeOnDurationFrames: 20,
  }));
  assert.ok(writeOn.textBox.text.length > 0);
  assert.ok(writeOn.textBox.text.length < text.length);
  assert.equal(writeOn.textBox.cursorVisible, true);

  const video = resolveBubbleComponent(withValues(source, {
    mediaType: "video",
    isPlaying: true,
    currentTimeSeconds: 2,
    durationSeconds: 12,
    isFullScreen: true,
    fullScreenTransition: true,
    motionElapsedMs: 100,
  }));
  assert.equal(video.mediaSlot.media?.playbackState, "playing");
  assert.equal(video.mediaSlot.media?.displayState, "fullframe");
  assert.equal(video.mediaSlot.media?.motionFrame.active, true);
});

test("Authentication primitives expose exact bounded progress and visible pattern state", () => {
  const fingerprint = withInputDefaults(committedComponentFixture("fingerprint"));
  assert.equal(resolveFingerprintComponent(withValues(fingerprint, {
    state: "active",
    progress: 0.25,
  })).progress, 0.25);

  const face = withInputDefaults(committedComponentFixture("faceRecognition"));
  assert.equal(resolveFaceRecognitionComponent(withValues(face, {
    state: "correct",
    progress: 1,
  })).state, "correct");

  const draw = withInputDefaults(committedComponentFixture("drawPassword"));
  const resolvedDraw = resolveDrawPasswordComponent(withValues(draw, {
    state: "active",
    pattern: "1236",
    visibleCount: 2,
  }));
  assert.deepEqual(resolvedDraw.pattern, [1, 2, 3, 6]);
  assert.equal(resolvedDraw.visibleCount, 2);
});

function withInputDefaults(source: DesignPreviewPayload): DesignPreviewPayload {
  const preview = JSON.parse(source.designPreviewJson) as Record<string, unknown> & {
    inputs?: Array<{
      jsonKey: string;
      kind: string;
      defaultValue: unknown;
    }>;
  };
  for (const input of preview.inputs ?? []) {
    if (Object.hasOwn(preview, input.jsonKey)) continue;
    preview[input.jsonKey] = parsedDefault(input.kind, input.defaultValue);
  }
  return withDocument(source, preview);
}

function parsedDefault(kind: string, value: unknown) {
  if (kind === "number") return Number(value);
  if (kind === "boolean") return value === true || value === "true";
  if (kind === "behaviorTiming" && typeof value === "string") return JSON.parse(value);
  return value;
}

function withValues(
  source: DesignPreviewPayload,
  values: Record<string, unknown>,
) {
  const document = {
    ...JSON.parse(source.designPreviewJson) as Record<string, unknown>,
    ...values,
  };
  return withDocument(source, document);
}

function withDocument(
  source: DesignPreviewPayload,
  document: Record<string, unknown>,
) {
  const serialized = JSON.stringify(document);
  return {
    ...source,
    designPreviewJson: serialized,
    runtimeContractJson: serialized,
  };
}


test("Button positions the Label on four sides with matching content measurement", () => {
  for (const position of ["top", "bottom", "left", "right"] as const) {
    for (const dimensionMode of ["content", "fixed"] as const) {
      const source = withValues(withInputDefaults(committedComponentFixture("button")), {
        sampleText: "Label", iconToken: "heart", showBadge: false,
      });
      const config = JSON.parse(source.configJson);
      Object.assign(config.button, { contentMode: "iconText", labelPosition: position, dimensionMode, size: "180|120" });
      const payload = { ...source, configJson: JSON.stringify(config) };
      const button = resolveButtonComponent(payload);
      const measured = measureButtonComponent(payload, button);
      const box = { x: 17, y: 29, ...measured };
      const node = buttonComponentToRenderableAt(payload, button, box);
      const icon = node.children!.find(child => child.id === `${button.id}.glyph`)!.box;
      const label = node.children!.find(child => child.id === button.appearance.label!.id)!.box;
      if (position === "top") assert.ok(label.y + label.height <= icon.y);
      if (position === "bottom") assert.ok(icon.y + icon.height <= label.y);
      if (position === "left") assert.ok(label.x + label.width <= icon.x);
      if (position === "right") assert.ok(icon.x + icon.width <= label.x);
      const left = Math.min(icon.x, label.x), right = Math.max(icon.x + icon.width, label.x + label.width);
      const top = Math.min(icon.y, label.y), bottom = Math.max(icon.y + icon.height, label.y + label.height);
      assert.ok(Math.abs((left + right) / 2 - (box.x + box.width / 2)) < 0.001);
      assert.ok(Math.abs((top + bottom) / 2 - (box.y + box.height / 2)) < 0.001);
      if (dimensionMode === "content") {
        assert.ok(left >= box.x && right <= box.x + box.width);
        assert.ok(top >= box.y && bottom <= box.y + box.height);
      }
    }
  }
});

test("Button and Label Variant shadows affect their own glyphs independently", () => {
  const source = withValues(withInputDefaults(committedComponentFixture("button")), {
    sampleText: "425", iconToken: "heart", showBadge: false,
  });
  const config = JSON.parse(source.configJson);
  config.button.contentMode = "iconText";
  assert.equal(config.button.appearance.iconShadowEnabled, false);
  for (const icon of [false, true]) {
    for (const text of [false, true]) {
      config.button.appearance.iconShadowEnabled = icon;
      config.button.appearance.labelSlot.overrides.label.textShadowEnabled = text;
      const payload = { ...source, configJson: JSON.stringify(config) };
      const button = resolveButtonComponent(payload);
      const tree = buttonComponentToRenderableAt(payload, button, { x: 0, y: 0, width: 100, height: 100 });
      const wrapper = tree.children!.find(node => node.style?.alphaShadow);
      assert.equal(Boolean(wrapper), icon);
      if (wrapper) assert.equal(wrapper.children?.[0]?.type, "icon");
      const label = tree.children!.find(node => node.id === button.appearance.label!.id)!;
      const glyph = label.children!.flatMap(node => node.children ?? []).find(node => node.text === "425")!;
      assert.equal(Boolean(glyph.style?.textShadow), text);
    }
  }
});

test("Button rejects missing and unknown Label positions", () => {
  const source = withInputDefaults(committedComponentFixture("button"));
  for (const position of [undefined, "diagonal"]) {
    const config = JSON.parse(source.configJson);
    config.button.labelPosition = position;
    assert.throws(() => resolveButtonComponent({ ...source, configJson: JSON.stringify(config) }), /labelPosition|label position/);
  }
});
