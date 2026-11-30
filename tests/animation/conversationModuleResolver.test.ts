import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import Database from "better-sqlite3";
import type { DesignPreviewPayload } from "../../src/desktop-preview/designPreviewPayload.js";
import {
  numberToken,
  renderableVisualBounds,
  renderScale,
} from "../../src/desktop-preview/componentRenderableCommon.js";
import { conversationModuleToRenderable } from "../../src/desktop-preview/conversationModuleRenderable.js";
import {
  conversationMessageActorIdentityVisible,
  resolveConversationModule,
  resolveConversationModuleFrame,
} from "../../src/desktop-preview/conversationModuleResolver.js";
import { parityDatabasePath } from "../../src/development-scaffolding/parityDatabasePath.js";
import type { RenderableNode } from "../../src/visual/renderable/types.js";
import { committedComponentFixture } from "./committedComponentFixture.js";

function payload(
  localFrame: number,
  tracks: Array<Record<string, unknown>>,
  messages: Array<Record<string, unknown>>,
): DesignPreviewPayload {
  const completeMessages = messages.map((message) => {
    const { writeOnDurationFrames = 0, ...authoredMessage } = message;
    return {
      actorId: "actor_test",
      actor: {
        id: "actor_test",
        displayName: "Test Actor",
        shortName: "Test",
        avatar: {
          imageUri: "",
          backgroundColor: "#ffffff",
          textColor: "#000000",
          scale: 1,
          offsetX: 0,
          offsetY: 0,
          baseSize: 640,
        },
      },
      delayAfterPreviousFrames: 0,
      startFrame: 0,
      statusVisible: false,
      statusState: "none",
      statusText: "",
      mediaType: "none",
      mediaSource: "",
      mediaVisible: true,
      mediaCutout: false,
      viewportSize: "240|160",
      mediaScale: 1,
      mediaOffset: "0|0",
      isPlaying: false,
      currentTimeSeconds: 0,
      durationSeconds: 12,
      playbackMode: "once",
      playDurationFrames: 72,
      isFullScreen: false,
      fullScreenTransition: false,
      fullframeOrientation: "portrait",
      controlsElapsedMs: 0,
      showIconRow: false,
      iconRowRuntime: [],
      actionsRevealed: false,
      visibleDurationFrames: 0,
      writeOnTiming: {
        mode: "fixed",
        fixedFrames: writeOnDurationFrames,
        paceToken: "theme.motion.naturalPace.normal",
      },
      postWriteOnHoldFrames: 0,
      keepCursorAfterWrite: false,
      visibleDurationFrames: 0,
      isPlaying: false,
      ...authoredMessage,
    };
  });
  const fields = [
    { id: "actor", jsonKey: "actorId" },
    { id: "direction", jsonKey: "direction", animationTimeline: { origin: { kind: "ownerStart" } } },
    { id: "text", jsonKey: "text", animationTimeline: { origin: { kind: "ownerStart" }, completion: { baseDurationFieldId: "writeOn", minimumEnabledKeyframes: 2 } } },
    { id: "delay", jsonKey: "delayAfterPreviousFrames" },
    { id: "startFrame", jsonKey: "startFrame" },
    {
      id: "writeOn",
      jsonKey: "writeOnTiming",
      valueKind: "BehaviorTiming",
      naturalTiming: { sourceFieldId: "text", unit: "grapheme", baseFramesPerUnit: 7 },
    },
    { id: "postWriteOnHold", jsonKey: "postWriteOnHoldFrames" },
    { id: "visibleDuration", jsonKey: "visibleDurationFrames" },
    { id: "statusVisible", jsonKey: "statusVisible", animationTimeline: { origin: { kind: "fieldCompletion", fieldId: "text", offsetFrames: 0 }, extendsOwnerDuration: false } },
    { id: "status", jsonKey: "statusState", animationTimeline: { origin: { kind: "fieldCompletion", fieldId: "text", offsetFrames: 0 }, extendsOwnerDuration: false } },
    { id: "statusText", jsonKey: "statusText", animationTimeline: { origin: { kind: "fieldCompletion", fieldId: "text", offsetFrames: 0 }, extendsOwnerDuration: false } },
    { id: "mediaSource", jsonKey: "mediaSource", animationTimeline: { origin: { kind: "fieldCompletion", fieldId: "text", offsetFrames: 0 } } },
    { id: "isPlaying", jsonKey: "isPlaying", animationTimeline: { origin: { kind: "fieldCompletion", fieldId: "text", offsetFrames: 0 } } },
    { id: "showIconRow", jsonKey: "showIconRow", animationTimeline: { origin: { kind: "ownerStart" }, extendsOwnerDuration: false } },
    { id: "actionsRevealed", jsonKey: "actionsRevealed", animationTimeline: { origin: { kind: "ownerStart" }, extendsOwnerDuration: false } },
    { id: "playDuration", jsonKey: "playDurationFrames" },
    { id: "fullScreen", jsonKey: "isFullScreen", animationTimeline: { origin: { kind: "fieldCompletion", fieldId: "text", offsetFrames: 0 } } },
    { id: "keepCursorAfterWrite", jsonKey: "keepCursorAfterWrite", animationTimeline: { origin: { kind: "fieldCompletion", fieldId: "text", offsetFrames: 0 }, extendsOwnerDuration: false } },
  ];
  const base = committedConversationPayload();
  const baseConfig = JSON.parse(base.configJson!);
  return {
    ...base,
    kind: "moduleInstance",
    componentType: "conversation",
    frameRate: 30,
    localFrame,
    configJson: JSON.stringify({
      conversation: {
        ...baseConfig.conversation,
        showKeyboard: false,
        showTextInputBar: false,
        messageMotion: {
          transition: "none",
          direction: "bottom",
          bounds: "parent",
          fade: false,
          translate: false,
          scale: false,
        },
        messageReflowTiming: { durationMs: 240, easing: "ease-out" },
        messageActionsTiming: { durationMs: 240, easing: "ease-out" },
      },
    }),
    designPreviewJson: JSON.stringify({
      actorId: "actor_test",
      conversationType: "individual",
      headerSubtitle: "base header",
      bubbleRevealMode: "afterWriteOn",
      incomingRevealMode: "typingIndicator",
      showTextInput: true,
      keyboardVisible: true,
      typingIndicatorText: "•••",
      typingIndicatorSizeToken: "theme.typography.sizes.m",
      typingIndicatorAnimation: "pulsating",
      reflowAtMessageOutStart: false,
      messages: completeMessages,
      inputs: [
        { id: "actor", jsonKey: "actorId", animationTimeline: { origin: { kind: "ownerStart" } } },
        { id: "headerSubtitle", jsonKey: "headerSubtitle", animationTimeline: { origin: { kind: "ownerStart" } } },
      ],
      collections: [{
        id: "messages",
        jsonKey: "messages",
        sourceCollectionJsonKey: "messages",
        animationTimeline: {
          sequence: "serial",
          sequenceCompletionFieldIds: ["text"],
          preDurationFieldIds: ["delay"],
          postDurationFieldIds: ["postWriteOnHold"],
          presenceDurationFieldId: "visibleDuration",
        },
        fields,
        itemActions: [{
          id: "play",
          extendsModuleDuration: true,
          playInputId: "isPlaying",
          durationInputId: "playDuration",
          durationEnabledInputId: "isPlaying",
        }],
      }],
    }),
    instanceJson: JSON.stringify({
      context: { screenFrame: localFrame },
      animation: { schemaVersion: 2, tracks },
    }),
    previewFrame: {
      canvasWidth: 1,
      canvasHeight: 1,
      screenX: 0,
      screenY: 0,
      screenWidth: 1,
      screenHeight: 1,
      moduleTransparency: { enabled: false, mode: "fixed", transparentEdge: "bottom", paletteColor: "gray_000", backgroundOpacity: 1, fixedStart: 0, minimumOpaqueExtent: 0, gradientHeight: 1, variableOffset: 0 },
    },
    themeMode: "dark",
    themeTokensJson: "{}",
  };
}

function track(fieldId: string, targetId: string, keyframes: Array<Record<string, unknown>>) {
  return { id: `${fieldId}-${targetId || "screen"}`, fieldId, targetId, keyframes };
}

test("group identity availability leaves message direction visibility to Bubble", () => {
  assert.equal(conversationMessageActorIdentityVisible("group"), true);
  assert.equal(conversationMessageActorIdentityVisible("individual"), false);
  for (const conversationType of ["group", "individual"]) {
    for (const direction of ["incoming", "outgoing", "system"]) {
      const source = payload(40, [], [{ id: "message", direction, text: "Actor label",
        writeOnDurationFrames: 1, postWriteOnHoldFrames: 60 }]);
      const preview = JSON.parse(source.designPreviewJson);
      preview.conversationType = conversationType;
      source.designPreviewJson = JSON.stringify(preview);
      const messages = resolveConversationModule(source).visibleMessages;
      assert.equal(messages.length, 1);
      assert.equal(messages[0]!.actorIdentityVisible, conversationType === "group");
      assert.ok(messages[0]!.actor?.displayName);
    }
  }
});

test("a message owner phase freezes incoming content at its initial write state", () => {
  const current = payload(2, [], [{
    id: "incoming",
    direction: "incoming",
    text: "hello",
    mediaType: "image",
    mediaSource: "media/image.png",
    writeOnDurationFrames: 8,
  }]);
  const motion = {
    transition: "slide",
    direction: "bottom",
    bounds: "parent",
    fade: true,
    translate: true,
    scale: false,
  };
  const preview = JSON.parse(current.designPreviewJson) as Record<string, unknown>;
  preview.conversationType = "individual";
  preview.incomingRevealMode = "typingIndicator";
  const collections = preview.collections as Array<Record<string, unknown>>;
  collections[0]!.animationTimeline = {
    ...(collections[0]!.animationTimeline as Record<string, unknown>),
    ownerPhase: {
      kind: "resolvedMotion",
      motion,
    },
  };
  const resolved = resolveConversationModule({
    ...current,
    configJson: JSON.stringify({
      conversation: {
        ...JSON.parse(current.configJson!).conversation,
        showKeyboard: false,
        showTextInputBar: false,
        messageMotion: motion,
        messageReflowTiming: { durationMs: 240, easing: "linear" },
        messageActionsTiming: { durationMs: 240, easing: "ease-out" },
      },
    }),
    designPreviewJson: JSON.stringify(preview),
    runtimeContractJson: JSON.stringify(preview),
    themeTokensJson: JSON.stringify({
      motion: { transitions: { slide: { delayMs: 0, durationMs: 200, easing: "linear", intensity: 1 } } },
    }),
  });
  const message = resolved.visibleMessages[0]!;
  assert.equal(message.isTypingIndicator, true);
  assert.equal(message.mediaType, "none");
  assert.equal(message.text, "•••");
});

test("Conversation requires its current messages collection", () => {
  const current = payload(0, [], []);
  const preview = JSON.parse(current.designPreviewJson) as Record<string, unknown>;
  delete preview.messages;
  assert.throws(
    () => resolveConversationModuleFrame({
      ...current,
      designPreviewJson: JSON.stringify(preview),
    }),
    /module\.conversation runtime 'messages' is required/,
  );
});

test("Conversation accepts Sticker as an explicit message media type", () => {
  const current = payload(0, [], [{
    id: "sticker-message",
    direction: "incoming",
    text: "",
    mediaType: "sticker",
    mediaSource: "media/sticker.png",
  }]);
  const resolved = resolveConversationModuleFrame(current);
  const messages = resolved.messages as Array<Record<string, unknown>>;
  assert.equal(messages[0]?.mediaType, "sticker");
  assert.equal(messages[0]?.mediaSource, "media/sticker.png");
});

test("Conversation rejects an unsupported message direction", () => {
  assert.throws(
    () => resolveConversationModuleFrame(payload(0, [], [{
      id: "m1",
      direction: "plausible",
      text: "hello",
    }])),
    /unsupported direction 'plausible'/,
  );
});

test("Screen-owned header animation uses the Screen frame", () => {
  const resolved = resolveConversationModuleFrame(payload(3, [
    track("headerSubtitle", "", [
      { id: "h0", frame: 0, value: "zero", interpolation: "hold" },
      { id: "h3", frame: 3, value: "three", interpolation: "hold" },
    ]),
  ], []));
  assert.equal(resolved.headerSubtitle, "three");
});

test("message tracks use each message start as local frame zero", () => {
  const messages = [
    { id: "m1", direction: "incoming", text: "base 1", delayAfterPreviousFrames: 2, writeOnDurationFrames: 3 },
    { id: "m2", direction: "outgoing", text: "base 2", delayAfterPreviousFrames: 4, writeOnDurationFrames: 2, postWriteOnHoldFrames: 1 },
  ];
  const tracks = [
    track("text", "m1", [{ id: "m10", frame: 0, value: "first", interpolation: "hold" }]),
    track("text", "m2", [
      { id: "m20", frame: 0, value: "second start", interpolation: "hold" },
      { id: "m21", frame: 2, value: "second end", interpolation: "hold" },
    ]),
  ];
  // An active track holds its first enabled keyframe backwards from owner-local frame zero.
  assert.equal((resolveConversationModuleFrame(payload(1, tracks, messages)).messages as Array<Record<string, unknown>>)[0]!.text, "first");
  assert.equal((resolveConversationModuleFrame(payload(2, tracks, messages)).messages as Array<Record<string, unknown>>)[0]!.text, "first");
  assert.equal((resolveConversationModuleFrame(payload(6, tracks, messages)).messages as Array<Record<string, unknown>>)[1]!.text, "second start");
  assert.equal((resolveConversationModuleFrame(payload(7, tracks, messages)).messages as Array<Record<string, unknown>>)[1]!.text, "second start");
  assert.equal((resolveConversationModuleFrame(payload(9, tracks, messages)).messages as Array<Record<string, unknown>>)[1]!.text, "second end");
});

test("reordering or inserting messages moves the origin without changing local keyframes", () => {
  const before = { id: "before", direction: "incoming", text: "before", delayAfterPreviousFrames: 2, writeOnDurationFrames: 3 };
  const inserted = { id: "inserted", direction: "incoming", text: "inserted", delayAfterPreviousFrames: 1, writeOnDurationFrames: 4 };
  const target = { id: "target", direction: "incoming", text: "base", delayAfterPreviousFrames: 4, writeOnDurationFrames: 2 };
  const tracks = [track("text", "target", [
    { id: "t0", frame: 0, value: "local zero", interpolation: "hold" },
    { id: "t2", frame: 2, value: "local two", interpolation: "hold" },
  ])];
  const targetText = (frame: number, messages: Array<Record<string, unknown>>) =>
    (resolveConversationModuleFrame(payload(frame, tracks, messages)).messages as Array<Record<string, unknown>>)
      .find((message) => message.id === "target")!.text;

  // Original origin: 2 + 3 + 4 = 9.
  assert.equal(targetText(10, [before, target]), "local zero");
  assert.equal(targetText(11, [before, target]), "local two");
  // Insertion contributes five frames, moving the origin to 14 without rewriting frame 2.
  assert.equal(targetText(15, [before, inserted, target]), "local zero");
  assert.equal(targetText(16, [before, inserted, target]), "local two");
  // Reordering target first moves its origin to 4; the authored frame remains 2.
  assert.equal(targetText(5, [target, before]), "local zero");
  assert.equal(targetText(6, [target, before]), "local two");
});

test("changing a message delay shifts its animation without rewriting local keyframes", () => {
  const target = {
    id: "target",
    direction: "incoming",
    text: "base",
    delayAfterPreviousFrames: 2,
    writeOnDurationFrames: 2,
  };
  const tracks = [track("text", "target", [
    { id: "t0", frame: 0, value: "local zero", interpolation: "hold" },
    { id: "t2", frame: 2, value: "local two", interpolation: "hold" },
  ])];
  const textAt = (frame: number, delay: number) =>
    (resolveConversationModuleFrame(payload(frame, tracks, [{
      ...target,
      delayAfterPreviousFrames: delay,
    }])).messages as Array<Record<string, unknown>>)[0]!.text;

  assert.equal(textAt(2, 2), "local zero");
  assert.equal(textAt(4, 2), "local two");
  assert.equal(textAt(5, 5), "local zero");
  assert.equal(textAt(7, 5), "local two");
});

test("an animated text track replaces the base write-on duration", () => {
  const messages = [
    { id: "first", direction: "outgoing", text: "base", delayAfterPreviousFrames: 0, writeOnDurationFrames: 10 },
    { id: "second", direction: "incoming", text: "second base", delayAfterPreviousFrames: 0, writeOnDurationFrames: 1 },
  ];
  const tracks = [
    track("text", "first", [
      { id: "f0", frame: 0, value: "start", interpolation: "hold" },
      { id: "f2", frame: 2, value: "finish", interpolation: "writeOn" },
    ]),
    track("text", "second", [{ id: "s0", frame: 0, value: "second start", interpolation: "hold" }]),
  ];

  const resolved = resolveConversationModuleFrame(payload(3, tracks, messages));
  const resolvedMessages = resolved.messages as Array<Record<string, unknown>>;
  assert.equal(resolvedMessages[0]!.writeOnDurationFrames, 0);
  assert.equal(resolvedMessages[0]!.composerWriteOnDurationFrames, 0);
  assert.equal(resolvedMessages[0]!.composerWriteOnFrame, 3);
  assert.equal(
    Number(resolvedMessages[0]!.timelineEndFrame) - Number(resolvedMessages[0]!.timelineStartFrame),
    3,
  );
  assert.equal(resolvedMessages[1]!.text, "second start");
});

test("message arrival follows text completion while finite media continues independently", () => {
  const first = {
    id: "first",
    direction: "incoming",
    text: "first",
    delayAfterPreviousFrames: 0,
    writeOnDurationFrames: 2,
    postWriteOnHoldFrames: 1,
    isPlaying: false,
    playDurationFrames: 5,
  };
  const second = {
    id: "second",
    direction: "incoming",
    text: "second base",
    delayAfterPreviousFrames: 3,
    writeOnDurationFrames: 1,
  };
  const secondTrack = track("text", "second", [{ id: "s0", frame: 0, value: "second start" }]);
  const textExtended = [
    track("text", "first", [
      { id: "f0", frame: 0, value: "first" },
      { id: "f5", frame: 5, value: "late" },
    ]),
    secondTrack,
  ];
  const mediaExtended = [
    track("isPlaying", "first", [
      { id: "p0", frame: 0, value: false },
      { id: "p1", frame: 1, value: true },
    ]),
    secondTrack,
  ];
  const resolvedText = resolveConversationModuleFrame(payload(10, textExtended, [first, second])).messages as Array<Record<string, unknown>>;
  const beforeMediaSequence = resolveConversationModuleFrame(payload(5, mediaExtended, [first, second])).messages as Array<Record<string, unknown>>;
  const resolvedMedia = resolveConversationModuleFrame(payload(6, mediaExtended, [first, second])).messages as Array<Record<string, unknown>>;
  // max(write 2, local end 6) + hold 1 + second delay 3 = Screen frame 10.
  assert.equal(resolvedText[1]!.text, "second start");
  // Media remains active on the first message timeline, while text end 2 + hold 1
  // and the next message delay 3 place the next origin at Screen frame 6.
  assert.equal(beforeMediaSequence[1]!.text, "second start");
  assert.equal(resolvedMedia[1]!.text, "second start");
});

test("message direction resolves hold keyframes without replacing its Actor", () => {
  const messages = [{ id: "m1", actorId: "sam", direction: "incoming", text: "hello" }];
  const tracks = [track("direction", "m1", [
    { id: "d0", frame: 0, value: "incoming", interpolation: "hold" },
    { id: "d1", frame: 5, value: "outgoing", interpolation: "hold" },
  ])];
  const before = (resolveConversationModuleFrame(payload(4, tracks, messages)).messages as Array<Record<string, unknown>>)[0]!;
  const after = (resolveConversationModuleFrame(payload(5, tracks, messages)).messages as Array<Record<string, unknown>>)[0]!;
  assert.equal(before.actorId, "sam");
  assert.equal(before.direction, "incoming");
  assert.equal(after.actorId, "sam");
  assert.equal(after.direction, "outgoing");
});

test("message media source resolves as a generic hold path value", () => {
  const messages = [{
    id: "m1",
    direction: "incoming",
    text: "image",
    writeOnDurationFrames: 8,
    mediaType: "image",
    mediaSource: "media/base.png",
  }];
  const tracks = [track("mediaSource", "m1", [
    { id: "m0", frame: 0, value: "media/first.png", interpolation: "hold" },
    { id: "m1", frame: 5, value: "media/second.png", interpolation: "hold" },
  ])];
  const at = (frame: number) => {
    const resolved = resolveConversationModuleFrame(payload(frame, tracks, messages))
      .messages as Array<Record<string, unknown>>;
    return resolved[0]!.mediaSource;
  };
  assert.equal(at(4), "media/first.png");
  assert.equal(at(5), "media/second.png");
  const duringWriteOn = resolveConversationModule(payload(2, tracks, messages))
    .visibleMessages as Array<Record<string, unknown>>;
  assert.equal(duringWriteOn[0]!.mediaSource, "media/first.png");
  assert.equal(duringWriteOn[0]!.mediaType, "image");
});

test("chat Actor resolves hold keyframes through the prepared record catalog", () => {
  const source = payload(5, [track("actor", "", [
    { id: "a0", frame: 0, value: "actor_alex", interpolation: "hold" },
    { id: "a1", frame: 5, value: "actor_sam", interpolation: "hold" },
  ])], []);
  source.designPreviewJson = JSON.stringify({
    ...JSON.parse(source.designPreviewJson),
    actorId: "actor_alex",
    actor: { id: "actor_alex", displayName: "Alex" },
  });
  source.runtimeRecordReferencesJson = JSON.stringify({
    actors: {
      actor_alex: { id: "actor_alex", displayName: "Alex" },
      actor_sam: { id: "actor_sam", displayName: "Sam" },
    },
  });
  const resolved = resolveConversationModuleFrame(source);
  assert.equal(resolved.actorId, "actor_sam");
  assert.deepEqual(resolved.actor, { id: "actor_sam", displayName: "Sam" });
});

test("delivery waits for text completion and preserves resolved status values", () => {
  for (const direction of ["incoming", "outgoing", "system"]) {
    for (const tracked of [false, true]) {
      const messages = [{ id: "m1", direction, text: "hello", startFrame: 3,
        delayAfterPreviousFrames: 3, writeOnDurationFrames: 8,
        statusVisible: true, statusState: "sent", statusText: "sent" }];
      const tracks = [
        track("status", "m1", [{ id: "s0", frame: 0, value: "read" }]),
        track("statusText", "m1", [{ id: "t0", frame: 0, value: "Read" }]),
        track("statusVisible", "m1", [
          { id: "v0", frame: 0, value: true },
          { id: "v1", frame: 12, value: false },
        ]),
        ...(tracked ? [track("text", "m1", [
          { id: "x0", frame: 0, value: "" },
          { id: "x1", frame: 6, value: "hello", interpolation: "writeOn" },
        ])] : []),
      ];
      const completion = 3 + (tracked ? 6 : 8);
      for (const frame of [completion - 1, completion, completion + 1, 15]) {
        const message = (resolveConversationModuleFrame(payload(frame, tracks, messages))
          .messages as Array<Record<string, unknown>>)[0]!;
        assert.equal(message.statusVisible, frame >= completion && frame < 15,
          `${direction}, tracked=${tracked}, frame=${frame}`);
        assert.equal(message.statusState, "read");
        assert.equal(message.statusText, "Read");
      }
      const hidden = (resolveConversationModuleFrame(payload(completion, [],
        [{ ...messages[0], statusVisible: false }])).messages as Array<Record<string, unknown>>)[0]!;
      assert.equal(hidden.statusVisible, false);
    }
  }
});

test("delivery, status, Icon Row visibility and full-screen fields resolve independently", () => {
  const messages = [{
    id: "m1",
    direction: "incoming",
    text: "hello",
    statusVisible: false,
    statusState: "sent",
    statusText: "old",
    showIconRow: false,
    isFullScreen: false,
  }];
  const tracks = [
    track("statusVisible", "m1", [{ id: "v0", frame: 0, value: true }]),
    track("status", "m1", [{ id: "s0", frame: 0, value: "read" }]),
    track("statusText", "m1", [{ id: "t0", frame: 0, value: "new" }]),
    track("showIconRow", "m1", [{ id: "i0", frame: 0, value: true }]),
    track("fullScreen", "m1", [{ id: "f0", frame: 0, value: true }]),
  ];
  const message = (resolveConversationModuleFrame(payload(0, tracks, messages)).messages as Array<Record<string, unknown>>)[0]!;
  assert.equal(message.statusVisible, true);
  assert.equal(message.statusState, "read");
  assert.equal(message.statusText, "new");
  assert.equal(message.showIconRow, true);
  assert.equal(message.isFullScreen, true);
});

test("message actions reveal from a hold keyframe without changing Bubble Icon Row visibility", () => {
  const messages = [{
    id: "m1",
    direction: "incoming",
    text: "hello",
    actionsRevealed: false,
    showIconRow: false,
  }];
  const tracks = [track("actionsRevealed", "m1", [
    { id: "a0", frame: 0, value: false, interpolation: "hold" },
    { id: "a1", frame: 5, value: true, interpolation: "hold" },
  ])];

  const before = (resolveConversationModuleFrame(payload(4, tracks, messages)).messages as Array<Record<string, unknown>>)[0]!;
  const revealing = (resolveConversationModuleFrame(payload(5, tracks, messages)).messages as Array<Record<string, unknown>>)[0]!;
  const revealed = (resolveConversationModuleFrame(payload(20, tracks, messages)).messages as Array<Record<string, unknown>>)[0]!;

  assert.equal(before.actionsRevealProgress, 0);
  assert.equal(revealing.actionsRevealed, true);
  assert.ok(Number(revealing.actionsRevealProgress) > 0);
  assert.ok(Number(revealing.actionsRevealProgress) < 1);
  assert.equal(revealing.showIconRow, false);
  assert.equal(revealed.actionsRevealProgress, 1);
});

test("hold full-screen keyframes derive the owning Media Motion clock in both directions", () => {
  const messages = [{
    id: "m1",
    direction: "incoming",
    text: "image",
    mediaType: "image",
    isFullScreen: false,
    fullScreenTransition: false,
  }];
  const tracks = [track("fullScreen", "m1", [
    { id: "f0", frame: 0, value: false, interpolation: "hold" },
    { id: "f1", frame: 10, value: true, interpolation: "hold" },
    { id: "f2", frame: 20, value: false, interpolation: "hold" },
  ])];
  const at = (frame: number) => {
    const resolved = resolveConversationModuleFrame(
      payload(frame, tracks, messages),
    ).messages as Array<Record<string, unknown>>;
    return resolved[0]!;
  };

  assert.equal(at(9).fullScreenTransition, false);
  assert.equal(at(10).isFullScreen, true);
  assert.equal(at(10).fullScreenTransition, true);
  assert.equal(at(10).motionElapsedMs, 0);
  assert.equal(at(11).motionElapsedMs, 1000 / 30);
  assert.equal(at(20).isFullScreen, false);
  assert.equal(at(20).fullScreenTransition, true);
  assert.equal(at(20).motionElapsedMs, 0);
  assert.equal(at(21).motionElapsedMs, 1000 / 30);
});

test("non-extending delivery keyframes overlap later messages without pushing their start", () => {
  const messages = [
    { id: "first", direction: "incoming", text: "first", writeOnDurationFrames: 2, statusVisible: false },
    { id: "second", direction: "incoming", text: "second base", delayAfterPreviousFrames: 3, writeOnDurationFrames: 1 },
  ];
  const tracks = [
    track("statusVisible", "first", [
      { id: "status0", frame: 0, value: false },
      { id: "status30", frame: 30, value: true },
    ]),
    track("text", "second", [{ id: "second0", frame: 0, value: "second start" }]),
  ];
  const atFive = resolveConversationModuleFrame(payload(5, tracks, messages)).messages as Array<Record<string, unknown>>;
  const atThirtyTwo = resolveConversationModuleFrame(payload(32, tracks, messages)).messages as Array<Record<string, unknown>>;
  assert.equal(atFive[1]!.text, "second start");
  assert.equal(atFive[0]!.statusVisible, false);
  assert.equal(atThirtyTwo[0]!.statusVisible, true);
});

test("animated media playing is always finite", () => {
  const messages = [{ id: "m1", direction: "incoming", text: "hello", isPlaying: false, playDurationFrames: 3 }];
  const tracks = [track("isPlaying", "m1", [
    { id: "p-base", frame: 0, value: false, interpolation: "hold" },
    { id: "p0", frame: 1, value: true, interpolation: "hold" },
  ])];
  const at = (frame: number) => (resolveConversationModuleFrame(payload(frame, tracks, messages)).messages as Array<Record<string, unknown>>)[0]!;
  assert.equal(at(0).isPlaying, false);
  assert.equal(at(1).isPlaying, true);
  assert.equal(at(3).isPlaying, true);
  assert.equal(at(4).isPlaying, false);
  assert.equal(at(99).isPlaying, false);
  assert.equal(at(99).playbackFrame, 3);
});

test("Conversation positions each message from the resolved Bubble alignment", () => {
  const source = committedConversationPayload(true);
  const config = JSON.parse(source.configJson) as {
    conversation: {
      bubbleSlot: { overrides: Record<string, unknown> };
      screenGutter: string;
    };
  };
  config.conversation.bubbleSlot.overrides = {
    ...config.conversation.bubbleSlot.overrides,
    bubble: {
      incomingAlignment: "right",
      systemAlignment: "left",
      outgoingAlignment: "center",
    },
  };
  source.configJson = JSON.stringify(config);
  setConversationFrame(source, 239);

  const bubbles = findNodes(
    conversationModuleToRenderable(source),
    "component.bubble",
  );
  assert.equal(bubbles.length, 3);
  const [incoming, outgoing, system] = bubbles.map(renderableVisualBounds);
  const [gutterToken] = config.conversation.screenGutter.split("|");
  const gutter = numberToken(source, gutterToken!) * renderScale(source);
  const screenLeft = source.previewFrame.screenX;
  const screenRight = screenLeft + source.previewFrame.screenWidth;
  const screenCenter = screenLeft + source.previewFrame.screenWidth / 2;

  assert.ok(Math.abs(system!.x - (screenLeft + gutter)) < 0.001);
  assert.ok(Math.abs((incoming!.x + incoming!.width) - (screenRight - gutter)) < 0.001);
  assert.ok(Math.abs((outgoing!.x + outgoing!.width / 2) - screenCenter) < 0.001);
});

test("Bottom-origin Conversation and custom senders", () => {
  const source = committedConversationPayload(true);
  const config = JSON.parse(source.configJson);
  config.conversation.messagesFromBottom = true;
  config.conversation.customMessageIdentity = true;
  config.conversation.bubbleSlot.overrides.bubble = {
    actorLabelSlot: { showLabel: true, showIncoming: true, useActorColor: false },
    avatarSlot: { showAvatar: true },
  };
  source.configJson = JSON.stringify(config);
  const runtime = JSON.parse(source.designPreviewJson);
  runtime.conversationType = "group";
  runtime.messages = runtime.messages.slice(0, 2);
  const senders = [
    { name: "Ana", color: "palette_project_foqn_s2_blue" },
    { name: "Luis", color: "palette_project_foqn_s2_aqua_green" },
  ];
  source.systemAvatarImageUri = "data:image/svg+xml;base64," + readFileSync(
    new URL("../../assets/system/avatars/sample-one.svg", import.meta.url),
  ).toString("base64");
  for (const [index, sender] of senders.entries()) {
    Object.assign(runtime.messages[index], {
      direction: "incoming", senderName: sender.name, senderPaletteColor: sender.color,
    });
  }
  source.designPreviewJson = JSON.stringify(runtime);
  source.runtimeContractJson = JSON.stringify(runtime);
  setConversationFrame(source, 239);
  const viewport = findNode(conversationModuleToRenderable(source), "module.core.chat.messages")!;
  const bubbles = findNodes(viewport, "component.bubble");
  assert.equal(bubbles.length, senders.length);
  const bounds = bubbles.map(renderableVisualBounds);
  assert.ok(bounds[0]!.y < bounds[1]!.y);
  assert.ok(Math.abs(bounds[1]!.y + bounds[1]!.height - viewport.box!.y - viewport.box!.height) < 0.001);
  for (const [index, sender] of senders.entries()) {
    const label = findNode(bubbles[index]!, "component.bubble.actorLabel.text")!;
    assert.equal(label.text, sender.name);
    assert.equal(label.style?.textColor, source.paletteColors![sender.color]);
    assert.ok(JSON.stringify(bubbles[index]).includes(source.systemAvatarImageUri));
  }
});

test("Conversation reserves outgoing Bubble final height throughout write-on", () => {
  const source = committedConversationPayload(true);
  const config = JSON.parse(source.configJson) as {
    conversation: {
      bubbleSlot: { overrides: Record<string, unknown> };
      showHeader: boolean;
      showStatusBar: boolean;
    };
  };
  config.conversation.bubbleSlot.overrides = {
    ...config.conversation.bubbleSlot.overrides,
    bubble: {
      outgoingAlignment: "center",
    },
  };
  config.conversation.showHeader = false;
  config.conversation.showStatusBar = false;
  source.configJson = JSON.stringify(config);
  source.previewFrame = {
    ...source.previewFrame,
    canvasHeight: 70,
    screenHeight: 70,
  };
  const runtime = JSON.parse(source.designPreviewJson) as {
    messages: Array<Record<string, unknown>>;
  };
  const outgoing = runtime.messages.find(({ direction }) => direction === "outgoing")!;
  runtime.messages = [
    {
      ...outgoing,
      id: "write-on-outgoing",
      text: "A long outgoing message that wraps across several lines while it is written.",
      delayAfterPreviousFrames: 0,
      postWriteOnHoldFrames: 0,
      writeOnTiming: {
        mode: "fixed",
        fixedFrames: 40,
        paceToken: "theme.motion.naturalPace.normal",
      },
    },
  ];
  source.designPreviewJson = JSON.stringify(runtime);

  setConversationFrame(source, 12);
  const during = findNodes(
    conversationModuleToRenderable(source),
    "component.bubble",
  ).map(renderableVisualBounds);
  setConversationFrame(source, 40);
  const complete = findNodes(
    conversationModuleToRenderable(source),
    "component.bubble",
  ).map(renderableVisualBounds);

  assert.equal(during.length, 1);
  assert.equal(complete.length, 1);
  assert.ok(during[0]!.height < complete[0]!.height);
  assert.ok(Math.abs(during[0]!.y - complete[0]!.y) < 0.001);
});

test("Conversation writes outgoing text in Bubble when its composer slots are absent", () => {
  const source = committedConversationPayload(true);
  const config = JSON.parse(source.configJson) as {
    conversation: Record<string, unknown>;
  };
  config.conversation.showKeyboard = false;
  config.conversation.showTextInputBar = false;
  config.conversation.bubbleRevealMode = "afterWriteOn";
  source.configJson = JSON.stringify(config);
  const runtime = JSON.parse(source.designPreviewJson) as {
    messages: Array<Record<string, unknown>>;
  };
  const outgoing = runtime.messages.find(({ direction }) => direction === "outgoing")!;
  runtime.messages = [{
    ...outgoing,
    id: "outgoing",
    direction: "outgoing",
    text: "Writing in Bubble",
    delayAfterPreviousFrames: 0,
    postWriteOnHoldFrames: 0,
    visibleDurationFrames: 0,
    isPlaying: false,
    writeOnTiming: {
      mode: "fixed",
      fixedFrames: 12,
      paceToken: "theme.motion.naturalPace.normal",
    },
  }];
  source.designPreviewJson = JSON.stringify(runtime);
  const instance = JSON.parse(source.instanceJson) as Record<string, unknown>;
  instance.context = { screenFrame: 10 };
  source.instanceJson = JSON.stringify(instance);
  source.localFrame = 10;

  const resolved = resolveConversationModule(source);
  assert.equal(resolved.composer.keyboardVisible, false);
  assert.equal(resolved.composer.textInputVisible, false);
  assert.equal(resolved.visibleMessages[0]?.text, "Writing in Bubble");
  assert.equal(resolved.visibleMessages[0]?.writeOnTrigger, true);
});

test("Conversation keeps Show Text Input visible with placeholder outside outgoing writing", () => {
  const source = committedConversationPayload(true);
  const config = JSON.parse(source.configJson) as {
    conversation: Record<string, unknown>;
  };
  config.conversation.showTextInputBar = true;
  config.conversation.showKeyboard = true;
  source.configJson = JSON.stringify(config);
  const runtime = JSON.parse(source.designPreviewJson) as {
    messages: Array<Record<string, unknown>>;
    showTextInput: boolean;
    keyboardVisible: boolean;
  };
  runtime.showTextInput = true;
  runtime.keyboardVisible = true;
  runtime.messages = runtime.messages.filter(({ direction }) => direction === "incoming");
  source.designPreviewJson = JSON.stringify(runtime);
  setConversationFrame(source, 50);

  const resolved = resolveConversationModule(source);
  assert.equal(resolved.composer.textInputVisible, true);
  assert.equal(resolved.composer.keyboardVisible, false);
  assert.equal(resolved.composer.text, "");
  assert.ok(resolved.textInputConfig);
});

test("Conversation cursor keyframes preserve message presence, Motion, reflow and composer timing", () => {
  for (const showTextInputBar of [false, true]) {
    for (const bubbleRevealMode of ["duringWriteOn", "afterWriteOn"]) {
      for (const direction of ["incoming", "outgoing", "system"]) {
        const source = committedConversationPayload(true);
        const config = JSON.parse(source.configJson);
        config.conversation.showTextInputBar = showTextInputBar;
        config.conversation.showKeyboard = true;
        source.configJson = JSON.stringify(config);
        const runtime = JSON.parse(source.designPreviewJson);
        const original = runtime.messages.find((message: Record<string, unknown>) =>
          message.direction === "outgoing");
        runtime.showTextInput = true;
        runtime.keyboardVisible = true;
        runtime.bubbleRevealMode = bubbleRevealMode;
        runtime.messages = [{
          ...original,
          id: "cursor-message",
          direction,
          text: "Cursor only",
          delayAfterPreviousFrames: 5,
          startFrame: 5,
          postWriteOnHoldFrames: 0,
          visibleDurationFrames: 80,
          keepCursorAfterWrite: false,
          writeOnTiming: {
            mode: "fixed",
            fixedFrames: 2,
            paceToken: "theme.motion.naturalPace.normal",
          },
        }, {
          ...original,
          id: "later-message",
          direction: "incoming",
          text: "Independent later message",
          delayAfterPreviousFrames: 0,
          startFrame: 15,
          postWriteOnHoldFrames: 0,
          visibleDurationFrames: 0,
          keepCursorAfterWrite: false,
          writeOnTiming: {
            mode: "fixed",
            fixedFrames: 0,
            paceToken: "theme.motion.naturalPace.normal",
          },
        }];
        source.designPreviewJson = JSON.stringify(runtime);
        source.screenTiming = {
          screenFrame: 0,
          transitionFrameCount: 0,
          actionDelayFrames: 0,
          actionDurationFrames: 100,
          actionStartFrame: 0,
        };
        const baseline = structuredClone(source);
        const instance = JSON.parse(source.instanceJson);
        instance.animation = {
          schemaVersion: 2,
          tracks: [track("keepCursorAfterWrite", "cursor-message", [
            { id: "off", frame: 0, value: false, interpolation: "hold" },
            { id: "on", frame: 20, value: true, interpolation: "hold" },
            { id: "off-again", frame: 40, value: false, interpolation: "hold" },
            { id: "on-again", frame: 60, value: true, interpolation: "hold" },
          ])],
        };
        source.instanceJson = JSON.stringify(instance);
        const withoutCursorValue = (value: unknown) => JSON.parse(JSON.stringify(
          value, (key, entry) => key === "keepCursorAfterWrite" ? undefined : entry,
        ));
        const seenCursorValues = new Set<boolean>();
        for (const frame of [0, 5, 19, 30, 45, 55, 70, 84, 85, 99]) {
          setConversationFrame(source, frame);
          setConversationFrame(baseline, frame);
          source.screenTiming!.actionDurationFrames = 100;
          baseline.screenTiming!.actionDurationFrames = 100;
          const actual = resolveConversationModule(source);
          const expected = resolveConversationModule(baseline);
          assert.deepEqual(withoutCursorValue(actual), withoutCursorValue(expected),
            `${direction}, ${bubbleRevealMode}, composer ${showTextInputBar}, frame ${frame}`);
          const message = actual.visibleMessages.find(({ id }) => id === "cursor-message");
          if (message) seenCursorValues.add(message.keepCursorAfterWrite);
          if (frame === 0 || frame >= 85) assert.equal(message, undefined);
          if (frame === 70) {
            assert.ok(message);
            assert.equal(actual.composer.text, "");
            assert.equal(actual.composer.keyboardVisible, false);
          }
        }
        assert.deepEqual(seenCursorValues, new Set([false, true]));
      }
    }
  }
});

test("Conversation rejects the retired incoming instant reveal mode", () => {
  const source = committedConversationPayload();
  const config = JSON.parse(source.configJson) as {
    conversation: Record<string, unknown>;
  };
  config.conversation.incomingRevealMode = "instant";
  source.configJson = JSON.stringify(config);
  const runtime = JSON.parse(source.designPreviewJson) as Record<string, unknown>;
  runtime.incomingRevealMode = "instant";
  source.designPreviewJson = JSON.stringify(runtime);
  assert.throws(
    () => resolveConversationModule(source),
    /Unsupported Conversation incoming reveal mode instant/,
  );
});

test("Conversation timing requires one complete prepared Runtime document", () => {
  for (const key of [
    "bubbleRevealMode",
    "incomingRevealMode",
    "showTextInput",
    "keyboardVisible",
    "typingIndicatorText",
    "typingIndicatorSizeToken",
    "typingIndicatorAnimation",
  ]) {
    const source = committedConversationPayload();
    const config = JSON.parse(source.configJson) as {
      conversation: Record<string, unknown>;
    };
    config.conversation[key] = key === "showTextInput" || key.endsWith("Visible")
      ? true
      : "legacy-value";
    source.configJson = JSON.stringify(config);
    const runtime = JSON.parse(source.designPreviewJson) as Record<string, unknown>;
    delete runtime[key];
    source.designPreviewJson = JSON.stringify(runtime);
    assert.throws(
      () => resolveConversationModule(source),
      new RegExp(`missing its prepared value '${key}'`),
      key,
    );
  }
});

test("Conversation rejects unsupported prepared Runtime timing options", () => {
  for (const [key, expected] of [
    ["bubbleRevealMode", /Unsupported Conversation bubble reveal mode legacy/],
    ["typingIndicatorAnimation", /Unsupported Conversation typing indicator animation legacy/],
  ] as const) {
    const source = committedConversationPayload();
    const runtime = JSON.parse(source.designPreviewJson) as Record<string, unknown>;
    runtime[key] = "legacy";
    source.designPreviewJson = JSON.stringify(runtime);
    assert.throws(() => resolveConversationModule(source), expected, key);
  }
});

test("Conversation requires every authored field in each prepared Runtime message", () => {
  const requiredKeys = [
    "direction",
    "text",
    "delayAfterPreviousFrames",
    "writeOnTiming",
    "postWriteOnHoldFrames",
    "statusVisible",
    "statusState",
    "statusText",
    "mediaType",
    "mediaSource",
    "viewportSize",
    "mediaScale",
    "mediaOffset",
    "isPlaying",
    "currentTimeSeconds",
    "durationSeconds",
    "playbackMode",
    "playDurationFrames",
    "isFullScreen",
    "fullScreenTransition",
    "fullframeOrientation",
    "controlsElapsedMs",
    "visibleDurationFrames",
  ];
  const source = committedConversationPayload(true);
  const complete = JSON.parse(source.designPreviewJson) as {
    messages: Array<Record<string, unknown>>;
  };
  const first = complete.messages[0]!;
  for (const key of requiredKeys) {
    const runtime = structuredClone(complete);
    runtime.messages[0] = { ...first };
    delete runtime.messages[0]![key];
    source.designPreviewJson = JSON.stringify(runtime);
    assert.throws(
      () => resolveConversationModule(source),
      new RegExp(`module\\.core\\.chat\\.messages\\[0\\].*${key}`),
      key,
    );
  }
});

test("Conversation Header keeps its upward bleed and can use the resolved Actor color", () => {
  const source = committedConversationPayload();
  const config = JSON.parse(source.configJson) as {
    conversation: {
      headerUseActorColor: boolean;
      showHeaderSeparator: boolean;
    };
  };
  const actorColor = (
    JSON.parse(source.designPreviewJson) as {
      actor: { avatar: { backgroundColor: string } };
    }
  ).actor.avatar.backgroundColor;

  config.conversation.headerUseActorColor = false;
  source.configJson = JSON.stringify(config);
  const surfaceColorTree = conversationModuleToRenderable(source);
  const surfaceColorNode = findNode(
    surfaceColorTree,
    "module.core.chat.header.surface",
  );
  const headerNode = findNode(surfaceColorTree, "module.core.chat.header");
  const statusNode = findNode(surfaceColorTree, "status_bar");
  assert.ok(surfaceColorNode);
  assert.ok(headerNode?.box);
  assert.ok(statusNode?.box);
  assert.deepEqual(surfaceColorNode.box, {
    x: 0,
    y: 0,
    width: 360,
    height: statusNode.box.height + 40,
  });
  assert.equal(headerNode.box.y, statusNode.box.height);
  assert.notEqual(surfaceColorNode.style?.background, actorColor);

  config.conversation.showHeaderSeparator = false;
  source.configJson = JSON.stringify(config);
  assert.equal(
    findNode(
      conversationModuleToRenderable(source),
      "module.core.chat.header.separator",
    ),
    undefined,
  );

  config.conversation.headerUseActorColor = true;
  config.conversation.showHeaderSeparator = true;
  source.configJson = JSON.stringify(config);
  const actorColorNode = findNode(
    conversationModuleToRenderable(source),
    "module.core.chat.header.surface",
  );
  assert.ok(actorColorNode);
  assert.equal(actorColorNode.style?.background, actorColor);
  assert.equal(actorColorNode.style?.borderRadius, 0);

  source.authoringOwnerId = "module_core_chat::variant::default";
  source.authoringRecordClassId = "module.core.chat";
  const authoringNode = findNode(
    conversationModuleToRenderable(source),
    "module.core.chat.header.surface",
  );
  assert.deepEqual(authoringNode?.metadata?.authoringTarget, {
    focusFieldId: "component.surface.backgroundColorToken",
    ownerId: "module_core_chat::variant::default",
    slotFieldIds: ["module.core.chat.headerSurface.editor"],
  });
  const authoringAvatar = findNode(
    conversationModuleToRenderable(source),
    "module.core.chat.header.avatar",
  );
  assert.deepEqual(authoringAvatar?.metadata?.authoringTarget, {
    focusFieldId: "component.avatar.defaultSize",
    ownerId: "module_core_chat::variant::default",
    slotFieldIds: ["module.core.chat.headerAvatar.editor"],
  });
  const headerVideoButton = findNode(
    conversationModuleToRenderable(source),
    "module.core.chat.header.right.item_dd466805c6484b728e4b02264b463518",
  );
  assert.deepEqual(headerVideoButton?.metadata?.authoringTarget, {
    focusFieldId: "component.iconRow.items",
    focusItemId: "item_dd466805c6484b728e4b02264b463518",
    ownerId: "module_core_chat::variant::default",
    slotFieldIds: ["module.core.chat.headerRightIconRow.editor"],
  });
});

test("Conversation message text keeps its Screen Payload authoring source", () => {
  const source = committedConversationPayload(true);
  const messages = (JSON.parse(source.designPreviewJson) as {
    messages: Array<{ id: string }>;
  }).messages;
  setConversationFrame(source, 120);
  source.authoringOwnerId = "screen_conversation";
  source.authoringRecordClassId = "module.core.chat";

  const tree = conversationModuleToRenderable(source);
  const textClip = findNodes(tree, "component.bubble.textBox.textClip")
    .find((node) => node.metadata?.authoringTarget?.focusItemId === messages[0]?.id);

  assert.deepEqual(textClip?.metadata?.authoringTarget, {
    focusFieldId: "messages",
    focusItemId: messages[0]?.id,
    ownerId: "screen_conversation",
    slotFieldIds: [],
  });
});

test("Conversation message presence ends at its explicit resolved Out", () => {
  const source = committedConversationPayload(true);
  const runtime = JSON.parse(source.designPreviewJson) as {
    messages: Array<Record<string, unknown>>;
  };
  const original = runtime.messages[0]!;
  runtime.messages = [{
    ...original,
    id: "presence-message",
    direction: "incoming",
    delayAfterPreviousFrames: 0,
    postWriteOnHoldFrames: 0,
    visibleDurationFrames: 10,
    writeOnTiming: {
      mode: "fixed",
      fixedFrames: 0,
      paceToken: "theme.motion.naturalPace.normal",
    },
  }];
  source.designPreviewJson = JSON.stringify(runtime);
  source.screenTiming = {
    screenFrame: 0,
    transitionFrameCount: 0,
    actionDelayFrames: 0,
    actionDurationFrames: 100,
    actionStartFrame: 0,
  };
  const at = (frame: number) => {
    const instance = JSON.parse(source.instanceJson) as Record<string, unknown>;
    instance.context = { screenFrame: frame };
    source.instanceJson = JSON.stringify(instance);
    source.localFrame = frame;
    source.screenTiming = { ...source.screenTiming!, screenFrame: frame };
    return resolveConversationModule(source).visibleMessages;
  };
  assert.equal(at(0)[0]?.presenceMotionKind, "enter");
  assert.equal(at(9)[0]?.presenceMotionKind, "exit");
  assert.equal(at(10).length, 0);

  runtime.messages[0]!.visibleDurationFrames = 0;
  source.designPreviewJson = JSON.stringify(runtime);
  assert.equal(at(99).length, 1);
  assert.equal(at(99)[0]?.presenceMotionKind, undefined);
  assert.equal(at(100).length, 0);
});

test("Conversation message Motion starts at the track In before Screen frame zero", () => {
  const source = committedConversationPayload(true);
  const runtime = JSON.parse(source.designPreviewJson) as {
    messages: Array<Record<string, unknown>>;
  };
  const original = runtime.messages[0]!;
  runtime.messages = [{
    ...original,
    id: "preroll-message",
    direction: "incoming",
    delayAfterPreviousFrames: -100,
    postWriteOnHoldFrames: 0,
    visibleDurationFrames: 0,
    writeOnTiming: {
      mode: "fixed",
      fixedFrames: 0,
      paceToken: "theme.motion.naturalPace.normal",
    },
  }];
  source.designPreviewJson = JSON.stringify(runtime);
  source.localFrame = 0;
  source.screenTiming = {
    screenFrame: 0,
    transitionFrameCount: 0,
    actionDelayFrames: 0,
    actionDurationFrames: 100,
    actionStartFrame: 0,
  };
  const instance = JSON.parse(source.instanceJson) as Record<string, unknown>;
  instance.context = { screenFrame: 0 };
  source.instanceJson = JSON.stringify(instance);

  const [message] = resolveConversationModule(source).visibleMessages;
  assert.equal(message?.visibleAtFrame, -100);
  assert.equal(message?.presenceMotionKind, undefined);
});

test("Conversation uses one reflow timing when a message appears", () => {
  const source = committedConversationPayload(true);
  const runtime = JSON.parse(source.designPreviewJson) as {
    messages: Array<Record<string, unknown>>;
  };
  const original = runtime.messages[0]!;
  const message = (id: string, delayAfterPreviousFrames: number) => ({
    ...original,
    id,
    direction: "incoming",
    delayAfterPreviousFrames,
    postWriteOnHoldFrames: 0,
    visibleDurationFrames: 0,
    writeOnTiming: {
      mode: "fixed",
      fixedFrames: 0,
      paceToken: "theme.motion.naturalPace.normal",
    },
  });
  runtime.messages = [message("first", 0), message("second", 10)];
  source.designPreviewJson = JSON.stringify(runtime);

  const appearanceFrame = Array.from({ length: 30 }, (_, frame) => frame)
    .find((frame) => {
      setConversationFrame(source, frame);
      return resolveConversationModule(source).visibleMessages.length === 2;
    });
  assert.notEqual(appearanceFrame, undefined);
  setConversationFrame(source, appearanceFrame!);
  const started = resolveConversationModule(source);
  assert.deepEqual(started.visibleMessages.map(({ id }) => id), ["first", "second"]);
  assert.deepEqual(started.messageReflow?.fromMessages.map(({ id }) => id), ["first"]);
  assert.ok((started.messageReflow?.progress ?? 0) > 0);

  setConversationFrame(source, appearanceFrame! + 4);
  const moving = resolveConversationModule(source);
  assert.ok((moving.messageReflow?.progress ?? 0) > 0);
  assert.ok((moving.messageReflow?.progress ?? 1) < 1);
});

test("Conversation uses the same reflow timing after a message Out completes", () => {
  const source = committedConversationPayload(true);
  const runtime = JSON.parse(source.designPreviewJson) as {
    messages: Array<Record<string, unknown>>;
  };
  const original = runtime.messages[0]!;
  const message = (id: string, visibleDurationFrames: number) => ({
    ...original,
    id,
    direction: "incoming",
    delayAfterPreviousFrames: 0,
    postWriteOnHoldFrames: 0,
    visibleDurationFrames,
    writeOnTiming: {
      mode: "fixed",
      fixedFrames: 0,
      paceToken: "theme.motion.naturalPace.normal",
    },
  });
  runtime.messages = [message("leaving", 10), message("remaining", 0)];
  source.designPreviewJson = JSON.stringify(runtime);

  setConversationFrame(source, 10);
  const started = resolveConversationModule(source);
  assert.deepEqual(started.visibleMessages.map(({ id }) => id), ["remaining"]);
  assert.deepEqual(
    started.messageReflow?.fromMessages.map(({ id }) => id),
    ["leaving", "remaining"],
  );
  assert.ok((started.messageReflow?.progress ?? 0) > 0);

  const reflowProgress = (frame: number) => {
    setConversationFrame(source, frame);
    return resolveConversationModule(source).messageReflow?.progress ?? 1;
  };
  const startProgress = reflowProgress(10);
  const middleProgress = reflowProgress(12);
  const finalProgress = reflowProgress(14);
  assert.ok(startProgress < middleProgress);
  assert.ok(middleProgress < finalProgress);

  setConversationFrame(source, 14);
  const moving = resolveConversationModule(source);
  assert.ok((moving.messageReflow?.progress ?? 0) > 0);
  assert.ok((moving.messageReflow?.progress ?? 1) < 1);
});

test("Conversation can begin reflow on the first frame of message Out", () => {
  const source = committedConversationPayload(true);
  const runtime = JSON.parse(source.designPreviewJson) as {
    reflowAtMessageOutStart: boolean;
    messages: Array<Record<string, unknown>>;
  };
  runtime.reflowAtMessageOutStart = true;
  const original = runtime.messages[0]!;
  const message = (id: string, visibleDurationFrames: number) => ({
    ...original,
    id,
    direction: "incoming",
    delayAfterPreviousFrames: 0,
    postWriteOnHoldFrames: 0,
    visibleDurationFrames,
    writeOnTiming: {
      mode: "fixed",
      fixedFrames: 0,
      paceToken: "theme.motion.naturalPace.normal",
    },
  });
  runtime.messages = [
    message("leaving", 100),
    message("remaining", 0),
    {
      ...message("appearing", 0),
      delayAfterPreviousFrames: 5,
    },
  ];
  source.designPreviewJson = JSON.stringify(runtime);

  const appearanceFrame = Array.from({ length: 60 }, (_, frame) => frame)
    .find((frame) => {
      setConversationFrame(source, frame);
      return resolveConversationModule(source).visibleMessages.some(
        ({ id }) => id === "appearing",
      );
    });
  assert.notEqual(appearanceFrame, undefined);
  runtime.messages[0]!.visibleDurationFrames = appearanceFrame! + 4;
  source.designPreviewJson = JSON.stringify(runtime);

  const exitStartFrame = Array.from(
    { length: appearanceFrame! + 1 },
    (_, frame) => frame,
  ).find((frame) => {
    setConversationFrame(source, frame);
    return resolveConversationModule(source)
      .visibleMessages[0]?.presenceMotionKind === "exit";
  });
  assert.notEqual(exitStartFrame, undefined);
  assert.ok(exitStartFrame! < appearanceFrame!);

  setConversationFrame(source, appearanceFrame!);
  const started = resolveConversationModule(source);
  assert.deepEqual(
    started.visibleMessages.map(({ id }) => id),
    ["leaving", "remaining", "appearing"],
  );
  assert.equal(started.visibleMessages[0]?.presenceMotionKind, "exit");
  assert.deepEqual(
    started.messageReflow?.fromMessages.map(({ id }) => id),
    ["leaving", "remaining"],
  );
  assert.deepEqual(
    started.messageReflow?.toMessages.map(({ id }) => id),
    ["remaining", "appearing"],
  );
  assert.ok((started.messageReflow?.progress ?? 0) > 0);

  const bubbleYs = (frame: number, expectedCount: number) => {
    setConversationFrame(source, frame);
    const bubbles = findNodes(
      conversationModuleToRenderable(source),
      "component.bubble",
    );
    assert.equal(bubbles.length, expectedCount);
    return bubbles.slice(0, 2).map((bubble) => {
      const bounds = renderableVisualBounds(bubble);
      return bounds.y + (bubble.transform?.y ?? 0);
    });
  };
  const startedYs = bubbleYs(appearanceFrame!, 3);
  const movingYs = bubbleYs(appearanceFrame! + 2, 3);
  const leavingDisplacement = startedYs[0]! - movingYs[0]!;
  const remainingDisplacement = startedYs[1]! - movingYs[1]!;
  assert.ok(Math.abs(leavingDisplacement) > 0.001);
  assert.ok(Math.abs(remainingDisplacement) > 0.001);
  assert.ok(Math.abs(leavingDisplacement - remainingDisplacement) < 0.001);

  const exitEndFrame = Number(runtime.messages[0]!.visibleDurationFrames);
  setConversationFrame(source, exitEndFrame - 1);
  const heldAtOutTail = resolveConversationModule(source);
  assert.equal(heldAtOutTail.visibleMessages[0]?.id, "leaving");
  assert.equal(heldAtOutTail.visibleMessages[0]?.presenceMotionKind, "exit");
  assert.equal(heldAtOutTail.messageReflow?.progress, 1);
  assert.deepEqual(
    heldAtOutTail.messageReflow?.toMessages.map(({ id }) => id),
    ["remaining", "appearing"],
  );

  setConversationFrame(source, exitEndFrame);
  const completedOut = resolveConversationModule(source);
  assert.deepEqual(
    completedOut.visibleMessages.map(({ id }) => id),
    ["remaining", "appearing"],
  );
});

test("a nested full-screen Media keeps the exact root Screen coordinates", () => {
  const source = committedConversationPayload(true);
  const runtime = JSON.parse(source.designPreviewJson) as Record<string, unknown>;
  const messageTemplate = (runtime.messages as Array<Record<string, unknown>>)[0]!;
  runtime.messages = [{
    ...structuredClone(messageTemplate),
    id: "fullscreen-image",
    actorId: runtime.actorId,
    actor: runtime.actor,
    direction: "outgoing",
    text: "Image",
    delayAfterPreviousFrames: 0,
    startFrame: 0,
    postWriteOnHoldFrames: 0,
    keepCursorAfterWrite: false,
    statusVisible: false,
    statusState: "none",
    statusText: "",
    mediaType: "image",
    mediaSource: "",
    mediaVisible: true,
    mediaCutout: false,
    viewportSize: "240|160",
    mediaScale: 1,
    mediaOffset: "0|0",
    isPlaying: false,
    currentTimeSeconds: 0,
    durationSeconds: 12,
    playbackMode: "once",
    playDurationFrames: 72,
    isFullScreen: true,
    fullScreenTransition: false,
    fullframeOrientation: "portrait",
    controlsElapsedMs: 0,
    showIconRow: false,
    iconRowRuntime: structuredClone(messageTemplate.iconRowRuntime),
    actionsRevealed: false,
    visibleDurationFrames: 0,
    writeOnTiming: {
      mode: "fixed",
      fixedFrames: 0,
      paceToken: "theme.motion.naturalPace.normal",
    },
  }];
  source.designPreviewJson = JSON.stringify(runtime);
  const tree = conversationModuleToRenderable(source);
  const overlay = findRootOverlay(tree);
  assert.ok(overlay);
  assert.deepEqual(overlay.box, {
    x: source.previewFrame.screenX,
    y: source.previewFrame.screenY,
    width: source.previewFrame.screenWidth,
    height: source.previewFrame.screenHeight,
  });
});

test("message Icon Row button fields resolve as nested hold tracks owned by the message", () => {
  const source = committedConversationPayload(true);
  const runtime = JSON.parse(source.designPreviewJson) as {
    messages: Array<{
      id: string;
      iconRowRuntime: Array<{
        id: string;
        runtimeInputs: {
          buttonInputs: Array<{
            id: string;
            enabled: boolean;
            pressed: boolean;
            sampleText: string;
            iconColorToken: string;
            textColorToken: string;
            surfaceTintPaletteColor: string;
            surfaceTintAmount: number;
          }>;
        };
      }>;
    }>;
  };
  const message = runtime.messages[0]!;
  const iconRow = message.iconRowRuntime[0]!;
  const button = iconRow.runtimeInputs.buttonInputs[0]!;
  const prefix = `iconRowRuntime.${iconRow.id}.buttonInputs.${button.id}`;
  const instance = JSON.parse(source.instanceJson) as Record<string, unknown>;
  instance.animation = {
    schemaVersion: 2,
    tracks: [
      track(`${prefix}.enabled`, message.id, [
        { id: "enabled-base", frame: 0, value: true, interpolation: "hold", enabled: true },
        { id: "enabled-off", frame: 1, value: false, interpolation: "hold", enabled: true },
      ]),
      track(`${prefix}.pressed`, message.id, [
        { id: "pressed-base", frame: 0, value: false, interpolation: "hold", enabled: true },
        { id: "pressed-on", frame: 1, value: true, interpolation: "hold", enabled: true },
      ]),
      track(`${prefix}.sampleText`, message.id, [
        { id: "text-base", frame: 0, value: "", interpolation: "hold", enabled: true },
        { id: "text-on", frame: 1, value: "Animated", interpolation: "hold", enabled: true },
      ]),
      track(`${prefix}.iconColorToken`, message.id, [
        { id: "icon-color-base", frame: 0, value: "theme.colors.icon", interpolation: "hold", enabled: true },
        { id: "icon-color-on", frame: 1, value: "theme.colors.negative", interpolation: "hold", enabled: true },
      ]),
      track(`${prefix}.textColorToken`, message.id, [
        { id: "text-color-base", frame: 0, value: "theme.colors.textPrimary", interpolation: "hold", enabled: true },
        { id: "text-color-on", frame: 1, value: "theme.colors.positive", interpolation: "hold", enabled: true },
      ]),
      track(`${prefix}.surfaceTintPaletteColor`, message.id, [
        { id: "tint-color-on", frame: 1, value: "palette_project_foqn_s2_blue", interpolation: "hold", enabled: true },
      ]),
      track(`${prefix}.surfaceTintAmount`, message.id, [
        { id: "tint-base", frame: 0, value: 0, interpolation: "hold", enabled: true },
        { id: "tint-on", frame: 1, value: -0.7, interpolation: "hold", enabled: true },
      ]),
    ],
  };
  source.instanceJson = JSON.stringify(instance);
  setConversationFrame(source, 120);

  const resolved = resolveConversationModuleFrame(source) as typeof runtime;
  const resolvedButtons = resolved.messages[0]!.iconRowRuntime[0]!.runtimeInputs.buttonInputs;
  assert.equal(resolvedButtons.length, iconRow.runtimeInputs.buttonInputs.length);
  assert.equal(resolvedButtons[0]!.id, button.id);
  assert.equal(resolvedButtons[0]!.enabled, false);
  assert.equal(resolvedButtons[0]!.pressed, true);
  assert.equal(resolvedButtons[0]!.sampleText, "Animated");
  assert.equal(resolvedButtons[0]!.iconColorToken, "theme.colors.negative");
  assert.equal(resolvedButtons[0]!.textColorToken, "theme.colors.positive");
  assert.equal(resolvedButtons[0]!.surfaceTintPaletteColor, "palette_project_foqn_s2_blue");
  assert.equal(resolvedButtons[0]!.surfaceTintAmount, -0.7);
});

function committedConversationPayload(keepMessages = false): DesignPreviewPayload {
  const source = committedComponentFixture("avatar", "avatar_chat_header");
  const database = new Database(
    parityDatabasePath(),
    { readonly: true, fileMustExist: true },
  );
  try {
    const module = database.prepare(`
      SELECT design_preview_json, metadata_json
      FROM modules
      WHERE id = 'module_core_chat'
    `).get() as {
      design_preview_json: string;
      metadata_json: string;
    } | undefined;
    assert.ok(module);
    const metadata = JSON.parse(module.metadata_json) as {
      variants: Array<{ id: string; config: Record<string, unknown> }>;
    };
    const defaultVariant = metadata.variants.find(({ id }) => id === "default");
    assert.ok(defaultVariant);
    const runtime = JSON.parse(module.design_preview_json) as Record<string, unknown>;
    runtime.actor = {
      id: "actor_header_test",
      displayName: "Header Actor",
      shortName: "Actor",
      initials: "HA",
      avatar: {
        imageUri: "",
        backgroundColor: "#123456",
        textColor: "#ffffff",
        scale: 1,
        offsetX: 0,
        offsetY: 0,
        baseSize: 640,
      },
    };
    if (!keepMessages) runtime.messages = [];
    runtime.keyboardVisible = false;
    runtime.showTextInput = false;
    const config = structuredClone(defaultVariant.config) as {
      conversation: Record<string, unknown>;
    };
    config.conversation.useAppWallpaper = false;
    config.conversation.showNavigationBar = false;
    config.conversation.showKeyboard = false;
    config.conversation.showTextInputBar = false;
    const messages = (runtime.collections as Array<Record<string, unknown>>)
      .find((collection) => collection.id === "messages");
    assert.ok(messages);
    const timeline = messages.animationTimeline as Record<string, unknown>;
    timeline.ownerPhase = {
      kind: "resolvedMotion",
      motion: structuredClone(config.conversation.messageMotion),
    };
    return {
      ...source,
      kind: "module",
      componentType: "module.core.chat",
      configJson: JSON.stringify(config),
      designPreviewJson: JSON.stringify(runtime),
      runtimeContractJson: JSON.stringify(runtime),
      themeStatusBarVariantReference:
        "component_project_foqn_s2_status_bar::variant::default",
    };
  } finally {
    database.close();
  }
}

function setConversationFrame(source: DesignPreviewPayload, frame: number) {
  const instance = JSON.parse(source.instanceJson) as Record<string, unknown>;
  instance.context = { screenFrame: frame };
  source.instanceJson = JSON.stringify(instance);
  source.localFrame = frame;
  source.screenTiming = {
    screenFrame: frame,
    transitionFrameCount: 0,
    actionDelayFrames: 0,
    actionDurationFrames: 240,
    actionStartFrame: 0,
  };
}

function findNode(root: RenderableNode, id: string): RenderableNode | undefined {
  if (root.id === id) return root;
  for (const child of root.children ?? []) {
    const match = findNode(child, id);
    if (match) return match;
  }
  return undefined;
}

function findNodes(root: RenderableNode, id: string): RenderableNode[] {
  return [
    ...(root.id === id ? [root] : []),
    ...(root.children ?? []).flatMap((child) => findNodes(child, id)),
  ];
}

function findRootOverlay(root: RenderableNode): RenderableNode | undefined {
  if (root.style?.rootOverlay === true) return root;
  for (const child of root.children ?? []) {
    const match = findRootOverlay(child);
    if (match) return match;
  }
  return undefined;
}

 test("message playback preserves pauses and resumes on its owner clock", () => {
  const messages = [{id:"m1",direction:"incoming",text:"",isPlaying:true,playDurationFrames:20,currentTimeSeconds:0.2}];
  const tracks = [track("isPlaying", "m1", [
    {frame:0,value:true,interpolation:"hold"},
    {frame:5,value:false,interpolation:"hold"},
    {frame:10,value:true,interpolation:"hold"},
  ])];
  const at = (frame: number) => (resolveConversationModuleFrame(payload(frame, tracks, messages)).messages as Array<Record<string,unknown>>)[0]!;
  assert.equal(at(8).playbackFrame, 5);
  assert.equal(at(8).isPlaying, false);
  assert.equal(at(12).playbackFrame, 7);
  assert.equal(at(2).playbackFrame, 2);
  assert.equal(at(100).playbackFrame, 20);
  assert.equal(at(100).isPlaying, false);
 });
