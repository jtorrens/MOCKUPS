import { resolvePlaybackClock } from "./parameterAnimationResolver.js";
import { embeddedComponentConfig } from "./runtimePreviewDocumentContract.js";
import { resolveConfiguredIconRowComponentFromRecords, resolveIconRowComponentFromRecords } from "./iconRowComponentResolver.js";
import {
  optionalBoolean,
  optionalNumber,
  parseObject,
  requiredBoolean,
  requiredNumber,
  requiredPossiblyEmptyString,
  requiredRecord,
  requiredString,
} from "./componentResolverCommon.js";
import type { DesignPreviewPayload } from "./designPreviewPayload.js";
import {
  optionalObject,
  requiredObjectArray,
  type JsonRecord,
} from "./previewJsonHelpers.js";
import { rootScreenFrame } from "./previewFrameContext.js";
import { RuntimeOwnerTimeline } from "./runtimeOwnerTimeline.js";
import { naturalWriteOnFrame } from "./behaviorTiming.js";
import type {
  ConversationMessageContract,
  ConversationModuleContract,
  ConversationIncomingRevealMode,
  ConversationTimingContract,
  ConversationTypingIndicatorAnimation,
} from "./conversationModuleContract.js";
import {
  simpleWriteOnFrameVisibleCount,
  textGraphemes,
} from "./previewTextRevealHelpers.js";
import {
  motionTotalDurationMs,
  requiredMotionContract,
  resolveMotionFrame,
} from "./previewMotionHelpers.js";
import type { ComponentMotionContract } from "./previewComponentContracts.js";
import { resolvedTextInputBarRuntimeConfig } from "./textInputBarComponentResolver.js";
import { resolvePaletteColor } from "./previewColorHelpers.js";
import { renderScale } from "./previewGeometryHelpers.js";
import { resolvedRuntimeRecordReference } from "./runtimeRecordReferenceCatalog.js";
import {
  requiredReflowTiming,
  resolveReflowProgress,
} from "./previewReflowHelpers.js";
import { resolveRuntimeDocumentAnimationValues } from "./runtimeNestedAnimationFields.js";

export function resolveConversationModule(
  payload: DesignPreviewPayload,
): ConversationModuleContract {
  const preview = resolveConversationModuleFrame(payload);
  const config = parseObject(payload.configJson);
  const conversation = requiredRecord(config, "conversation", "module config");
  const screenFrame = rootScreenFrame(payload);
  const resolvedMessages = conversationMessages(
    preview,
    payload,
    requiredBoolean(conversation, "customMessageIdentity", "module.core.chat"),
  );
  const timing = conversationTiming(preview);
  const showKeyboard = requiredBoolean(
    conversation,
    "showKeyboard",
    "module.core.chat.showKeyboard",
  );
  const showTextInputBar = requiredBoolean(
    conversation,
    "showTextInputBar",
    "module.core.chat.showTextInputBar",
  );
  const messageMotion = requiredMotionContract(
    conversation,
    "messageMotion",
    "module.core.chat.messageMotion",
  );
  const composer = composerState(
    resolvedMessages,
    screenFrame,
    timing,
  );
  const conversationType = requiredString(
    preview,
    "conversationType",
    "module.core.chat.input.conversationType",
  );
  if (conversationType !== "individual" && conversationType !== "group") {
    throw new Error(`Unsupported Conversation type ${conversationType}`);
  }
  const automaticEndFrame = Math.max(
    1,
    payload.screenTiming?.actionDurationFrames
      ?? optionalNumber(preview, "timelineDurationFrames", 1),
  );
  const decorateMessage = (
    message: UndecoratedConversationMessage,
  ): ConversationMessageContract => ({
    ...message,
    localFrame: message.timelineTemporalFrame,
    actorIdentityVisible: conversationMessageActorIdentityVisible(
      conversationType,
    ),
    playbackTimeSeconds: messagePlaybackTimeSeconds(message, payload.frameRate),
  });
  const visible = visibleMessages(
    resolvedMessages,
    screenFrame,
    timing,
    payload,
    messageMotion,
    automaticEndFrame,
    !showKeyboard && !showTextInputBar,
  ).map(decorateMessage);
  const motionElapsedMs = screenFrame / Math.max(1, payload.frameRate) * 1000;
  const viewportMotion = conversation.messageViewportMotion
    ? requiredMotionContract(
        conversation,
        "messageViewportMotion",
        "module.core.chat.messageViewportMotion",
      )
    : {
        transition: "slide" as const,
        direction: "bottom" as const,
        bounds: "parent" as const,
        fade: false,
        translate: true,
        scale: false,
      };
  const viewportMotionProgress = resolveMotionFrame(payload, viewportMotion, {
    trigger: optionalBoolean(preview, "composerTransitionTrigger"),
    elapsedMs: optionalNumber(preview, "composerTransitionElapsedMs", 0),
  }).progress;
  const reflowTiming = requiredReflowTiming(
    requiredRecord(
      conversation,
      "messageReflowTiming",
      "module.core.chat.messageReflowTiming",
    ),
    "module.core.chat.messageReflowTiming",
  );
  const reflowAtMessageOutStart = requiredBoolean(
    preview,
    "reflowAtMessageOutStart",
    "module.core.chat.input.reflowAtMessageOutStart",
  );
  const messageReflow = resolveMessageReflow(
    resolvedMessages,
    screenFrame,
    timing,
    payload,
    messageMotion,
    automaticEndFrame,
    !showKeyboard && !showTextInputBar,
    reflowTiming,
    reflowAtMessageOutStart,
    decorateMessage,
  );
  const keyboardVisible = composer.keyboardVisible
    && showKeyboard;
  const textInputVisible = composer.textInputVisible
    && showTextInputBar;
  const textInputConfig = textInputVisible
    ? resolvedTextInputConfig(payload, conversation, composer.text)
    : undefined;
  const componentBaseConfigs = parseObject(payload.componentBaseConfigsJson);
  const messageActionsIconRowSlot = requiredRecord(
    conversation,
    "messageActionsIconRowSlot",
    "module.core.chat.messageActionsIconRowSlot",
  );
  const messageActionsIconRow = resolveConfiguredIconRowComponentFromRecords(
    embeddedComponentConfig(
      componentBaseConfigs,
      messageActionsIconRowSlot,
      "iconRow",
      "module.core.chat.messageActionsIconRowSlot",
    ),
    componentBaseConfigs,
    "module.core.chat.messageActionsIconRow",
    payload,
  );
  const leftSlot = requiredRecord(conversation, "headerLeftIconRowSlot", "module.conversation");
  const rightSlot = requiredRecord(conversation, "headerRightIconRowSlot", "module.conversation");
  const leftInputs = requiredRecord(
    conversation,
    "headerLeftIconRowInputs",
    "module.conversation",
  );
  const rightInputs = requiredRecord(
    conversation,
    "headerRightIconRowInputs",
    "module.conversation",
  );
  const leftRow = resolveIconRowComponentFromRecords(
    embeddedComponentConfig(
      componentBaseConfigs,
      leftSlot,
      "iconRow",
      "module.core.chat.headerLeftIconRowSlot",
    ),
    leftInputs,
    componentBaseConfigs,
    "module.core.chat.header.left",
    payload,
  );
  const rightRow = resolveIconRowComponentFromRecords(
    embeddedComponentConfig(
      componentBaseConfigs,
      rightSlot,
      "iconRow",
      "module.core.chat.headerRightIconRowSlot",
    ),
    rightInputs,
    componentBaseConfigs,
    "module.core.chat.header.right",
    payload,
  );
  return {
    id: "conversation",
    messageActionsIconRow,
    headerIconRows: { left: leftRow, right: rightRow },
    preview,
    conversationType,
    frame: screenFrame,
    motionElapsedMs,
    timing,
    composer: {
      ...composer,
      keyboardVisible,
      textInputVisible,
    },
    messages: requiredObjectArray(preview, "messages", "module.conversation runtime"),
    visibleMessages: visible,
    viewportMotionProgress,
    ...(messageReflow ? { messageReflow } : {}),
    ...(textInputConfig ? { textInputConfig } : {}),
  };
}

export function resolveConversationModuleFrame(
  payload: DesignPreviewPayload,
): JsonRecord {
  const config = parseObject(payload.configJson);
  const conversation = requiredRecord(config, "conversation", "module config");
  const messageActionsTiming = requiredReflowTiming(
    requiredRecord(
      conversation,
      "messageActionsTiming",
      "module.core.chat.messageActionsTiming",
    ),
    "module.core.chat.messageActionsTiming",
  );
  const authored = parseObject(payload.designPreviewJson);
  const instance = parseObject(payload.instanceJson);
  const animation = optionalObject(instance, "animation", "Preview instance envelope");
  const screenFrame = rootScreenFrame(payload);
  const themeTokens = parseObject(payload.themeTokensJson);
  const messages = requiredObjectArray(authored, "messages", "module.conversation runtime");
  const messagesCollection = requiredObjectArray(
    authored,
    "collections",
    "module.conversation Runtime collections",
  ).find((collection) => requiredString(
    collection,
    "id",
    "module.conversation Runtime collection",
  ) === "messages");
  if (!messagesCollection) {
    throw new Error("module.conversation requires Runtime collection 'messages'");
  }
  messages.forEach(validateConversationMessageRuntime);
  const timeline = new RuntimeOwnerTimeline(
    authored,
    authored,
    animation,
    themeTokens,
    0,
    payload.frameRate,
  );
  const automaticEndFrame = Math.max(
    1,
    payload.screenTiming?.actionDurationFrames ?? timeline.durationFrames,
  );
  const rootResolution = resolveRuntimeDocumentAnimationValues(
    authored,
    animation,
    (fieldId, targetId) => timeline.temporalLocalFrame(
      fieldId, targetId, screenFrame,
      targetId && timeline.itemHasExplicitPresenceEnd(targetId)
        ? timeline.itemPresenceEndFrame(targetId, automaticEndFrame) : undefined,
    ),
  );
  const preview = rootResolution.values;
  preview.timelineDurationFrames = automaticEndFrame;
  const resolvedActorId = rootResolution.field("actor");
  if (resolvedActorId.animated) {
    if (typeof resolvedActorId.value !== "string" || !resolvedActorId.value.trim()) {
      throw new Error("module.core.chat.input.actor animation must resolve a non-empty Actor id");
    }
    preview.actorId = resolvedActorId.value;
    preview.actor = resolvedRuntimeRecordReference(
      payload,
      "actors",
      resolvedActorId.value,
      "module.core.chat.input.actor",
    );
  }

  preview.messages = requiredObjectArray(preview, "messages", "Conversation prepared Runtime").map((value, index) => {
    const targetId = requiredString(
      value,
      "id",
      `module.core.chat.messages[${index}]`,
    );
    const presenceEndFrame = timeline.itemPresenceEndFrame(targetId, automaticEndFrame);
    const hasExplicitPresenceEnd = timeline.itemHasExplicitPresenceEnd(targetId);
    const message = value;
    const resolve = (fieldId: string) => rootResolution.field(fieldId, targetId);
    const resolvedDirection = message.direction;
    if (typeof resolvedDirection !== "string") {
      throw new Error(
        `module.core.chat.messages[${index}] direction animation must resolve a string`,
      );
    }
    const direction = resolvedDirection;
    if (direction !== "incoming" && direction !== "outgoing" && direction !== "system") {
      throw new Error(
        `module.core.chat.messages[${index}] has unsupported direction '${direction}'`,
      );
    }
    message.direction = direction;
    message.timelineStartFrame = timeline.itemStartFrame(targetId);
    message.timelineEndFrame = timeline.itemEndFrame(targetId);
    message.presenceEndFrame = presenceEndFrame;
    message.hasExplicitPresenceEnd = hasExplicitPresenceEnd;
    message.timelineTemporalFrame = timeline.temporalOwnerFrame(
      targetId,
      screenFrame,
      message.hasExplicitPresenceEnd ? presenceEndFrame : undefined,
    );
    const textCompletionFrame = timeline.fieldCompletionFrame("text", targetId);
    // Delivery belongs to the completed message, including tracked text.
    message.statusVisible = requiredBoolean(message, "statusVisible",
      `module.core.chat.messages[${index}].statusVisible`)
      && screenFrame >= textCompletionFrame;
    const textOriginFrame = timeline.screenFrame("text", targetId, 0);
    const textUsesTrackCompletion = timeline.usesTrackCompletion("text", targetId);
    const postHold = direction === "outgoing"
      ? Math.max(0, requiredNumber(
          message,
          "postWriteOnHoldFrames",
          `module.core.chat.messages[${index}].postWriteOnHoldFrames`,
        ))
      : 0;
    message.timelineRevealAtFrame = textUsesTrackCompletion
      ? textCompletionFrame + postHold
      : timeline.itemOwnerFrame(
          targetId,
          timeline.fieldCompletionLocal("text", targetId) + postHold,
        );
    message.timelineTextStartFrame = textOriginFrame;
    message.writeOnDurationFrames = textUsesTrackCompletion
      ? 0
      : Math.max(0, textCompletionFrame - textOriginFrame);
    // A text track already resolves the complete value for this exact frame,
    // including its destination keyframe's write-on segment.  The composer
    // must display that value directly instead of applying the base write-on
    // a second time.
    message.composerWriteOnDurationFrames = textUsesTrackCompletion
      ? 0
      : Math.max(0, textCompletionFrame - textOriginFrame);
    const messageText = requiredPossiblyEmptyString(
      message,
      "text",
      `module.core.chat.messages[${index}].text`,
    );
    message.writeOnFrame = naturalWriteOnFrame(
      messageText,
      message.writeOnTiming,
      Math.max(0, timeline.temporalLocalFrame(
        "text",
        targetId,
        screenFrame,
        message.hasExplicitPresenceEnd ? presenceEndFrame : undefined,
      )),
      optionalNumber(message, "writeOnDurationFrames", 0),
      `${targetId}:${messageText}`,
    );
    const composerElapsedFrame = Math.max(
      0,
      timeline.temporalLocalFrame(
        "text",
        targetId,
        screenFrame,
        message.hasExplicitPresenceEnd ? presenceEndFrame : undefined,
      ),
    );
    message.composerWriteOnFrame = naturalWriteOnFrame(
      messageText,
      message.writeOnTiming,
      composerElapsedFrame,
      optionalNumber(message, "composerWriteOnDurationFrames", 0),
      `${targetId}:${messageText}`,
    );
    const resolvedMediaSource = resolve("mediaSource");
    if (typeof resolvedMediaSource.value !== "string") {
      throw new Error(
        `module.core.chat.messages[${index}] mediaSource animation must resolve a string`,
      );
    }
    message.mediaSource = resolvedMediaSource.value;
    message.mediaSourceAnimated = resolvedMediaSource.animated;
    const actionsLocalFrame = timeline.temporalLocalFrame(
      "actionsRevealed",
      targetId,
      screenFrame,
      message.hasExplicitPresenceEnd ? presenceEndFrame : undefined,
    );
    const actionsRevealed = resolve("actionsRevealed");
    if (typeof actionsRevealed.value !== "boolean") {
      throw new Error(
        `module.core.chat.messages[${index}] actionsRevealed animation must resolve a boolean`,
      );
    }
    message.actionsRevealed = actionsRevealed.value;
    message.actionsRevealProgress = messageActionsRevealProgress(
      actionsRevealed.value,
      actionsRevealed.previousValue,
      actionsRevealed.sourceKeyframeFrame,
      actionsLocalFrame,
      messageActionsTiming,
      payload.frameRate,
    );
    const playback = resolvePlaybackClock(animation, "isPlaying", targetId,
      timeline.temporalLocalFrame("isPlaying", targetId, screenFrame,
        message.hasExplicitPresenceEnd ? presenceEndFrame : undefined),
      requiredBoolean(value, "isPlaying", `module.core.chat.messages[${index}].isPlaying`));
    const duration = Math.max(1, Math.floor(requiredNumber(message,
      "playDurationFrames", `module.core.chat.messages[${index}].playDurationFrames`)));
    const elapsedFrames = Math.max(0, optionalNumber(message, "playbackFrame", 0)) + playback.elapsedFrames;
    message.isPlaying = playback.isPlaying && elapsedFrames < duration;
    message.playbackFrame = Math.min(elapsedFrames, duration);
    const fullScreen = resolve("fullScreen");
    message.isFullScreen = fullScreen.value;
    const fullScreenChanged = fullScreen.sourceKeyframeFrame !== undefined
      && typeof fullScreen.previousValue === "boolean"
      && typeof fullScreen.value === "boolean"
      && fullScreen.previousValue !== fullScreen.value;
    if (fullScreenChanged) {
      const ownerFrame = timeline.temporalLocalFrame(
        "fullScreen",
        targetId,
        screenFrame,
        message.hasExplicitPresenceEnd ? presenceEndFrame : undefined,
      );
      message.fullScreenTransition = true;
      message.motionElapsedMs = Math.max(
        0,
        ownerFrame - fullScreen.sourceKeyframeFrame!,
      ) / Math.max(1, payload.frameRate) * 1000;
    }
    return message;
  });
  return preview;
}

export function conversationMessageActorIdentityVisible(
  conversationType: string,
) {
  return conversationType === "group";
}

type ResolvedConversationMessage = Omit<
  ConversationMessageContract,
  | "actorIdentityVisible"
  | "localFrame"
  | "playbackTimeSeconds"
  | "presenceMotion"
  | "presenceMotionKind"
  | "presenceMotionFrame"
> & {
  composerWriteOnDurationFrames: number;
  composerWriteOnFrame: number;
  timelineStartFrame: number;
  timelineTextStartFrame: number;
  timelineTemporalFrame: number;
  timelineRevealAtFrame: number;
  presenceEndFrame: number;
  hasExplicitPresenceEnd: boolean;
  playbackMode: "once" | "loop";
  playbackFrame: number;
  currentTimeSeconds: number;
  mediaSourceAnimated?: boolean;
};

type UndecoratedConversationMessage = ResolvedConversationMessage & {
  presenceMotion: ComponentMotionContract;
  presenceMotionKind?: "enter" | "exit";
  presenceMotionFrame?: ConversationMessageContract["presenceMotionFrame"];
};

function conversationTiming(preview: JsonRecord): ConversationTimingContract {
  const incomingRevealMode = requiredString(
    preview,
    "incomingRevealMode",
    "module.core.chat.input.incomingRevealMode",
  );
  if (incomingRevealMode !== "writeOn"
    && incomingRevealMode !== "typingIndicator") {
    throw new Error(
      `Unsupported Conversation incoming reveal mode ${incomingRevealMode}`,
    );
  }
  const bubbleRevealMode = requiredString(
    preview,
    "bubbleRevealMode",
    "module.core.chat.input.bubbleRevealMode",
  );
  if (bubbleRevealMode !== "afterWriteOn" && bubbleRevealMode !== "duringWriteOn") {
    throw new Error(`Unsupported Conversation bubble reveal mode ${bubbleRevealMode}`);
  }
  return {
    bubbleRevealMode,
    incomingRevealMode: incomingRevealMode as ConversationIncomingRevealMode,
    showTextInput: requiredBoolean(
      preview,
      "showTextInput",
      "module.core.chat.input.showTextInput",
    ),
    keyboardVisible: requiredBoolean(
      preview,
      "keyboardVisible",
      "module.core.chat.input.keyboardVisible",
    ),
    typingIndicatorText: requiredPossiblyEmptyString(
      preview,
      "typingIndicatorText",
      "module.core.chat.input.typingIndicatorText",
    ),
    typingIndicatorSizeToken: requiredString(
      preview,
      "typingIndicatorSizeToken",
      "module.core.chat.input.typingIndicatorSizeToken",
    ),
    typingIndicatorAnimation: typingIndicatorAnimation(
      requiredString(
        preview,
        "typingIndicatorAnimation",
        "module.core.chat.input.typingIndicatorAnimation",
      ),
    ),
  };
}

function typingIndicatorAnimation(
  value: string,
): ConversationTypingIndicatorAnimation {
  if (value === "none" || value === "pulsating" || value === "wave") return value;
  throw new Error(`Unsupported Conversation typing indicator animation ${value}`);
}

function conversationMessages(
  preview: JsonRecord,
  payload: DesignPreviewPayload,
  customIdentity: boolean,
): ResolvedConversationMessage[] {
  const messages = requiredObjectArray(preview, "messages", "module.conversation runtime");
  return messages.map((message, index) => {
    const path = `module.core.chat.messages[${index}]`;
    const actor = requiredRecord(message, "actor", path);
    const senderLabelColor = customIdentity
      ? resolvePaletteColor(payload, requiredString(message, "senderPaletteColor", path))
      : undefined;
    const senderName = customIdentity ? requiredString(message, "senderName", `${path}.senderName`) : undefined;
    if (customIdentity && !payload.systemAvatarImageUri) {
      throw new Error("Missing shared system avatar");
    }
    return {
      id: requiredString(message, "id", `${path}.id`),
      senderLabelColor,
      actor: senderName === undefined ? actor : {
        id: actor.id,
        displayName: senderName,
        shortName: senderName,
        initials: Array.from(senderName)[0],
        avatar: {
          imageUri: payload.systemAvatarImageUri,
          backgroundColor: senderLabelColor,
          textColor: "#ffffff",
          scale: 1,
          offsetX: 0,
          offsetY: 0,
          baseSize: 640,
        },
      },
      state: requiredString(message, "direction", path),
      text: requiredPossiblyEmptyString(message, "text", `${path}.text`),
      statusState: conversationStatusState(requiredString(
        message,
        "statusState",
        `${path}.statusState`,
      )),
      statusText: requiredPossiblyEmptyString(message, "statusText", `${path}.statusText`),
      composerWriteOnDurationFrames: Math.max(
        0,
        Math.floor(optionalNumber(
          message,
          "composerWriteOnDurationFrames",
          optionalNumber(message, "writeOnDurationFrames", 0),
        )),
      ),
      composerWriteOnFrame: Math.max(
        0,
        Math.floor(optionalNumber(message, "composerWriteOnFrame", 0)),
      ),
      timelineStartFrame: Math.floor(optionalNumber(message, "timelineStartFrame", 0)),
      timelineTextStartFrame: Math.floor(optionalNumber(
        message,
        "timelineTextStartFrame",
        optionalNumber(message, "timelineStartFrame", 0),
      )),
      timelineTemporalFrame: Math.max(
        0,
        Math.floor(optionalNumber(message, "timelineTemporalFrame", 0)),
      ),
      timelineRevealAtFrame: Math.floor(optionalNumber(message, "timelineRevealAtFrame", 0)),
      presenceEndFrame: Math.floor(optionalNumber(message, "presenceEndFrame", 1)),
      hasExplicitPresenceEnd: optionalBoolean(message, "hasExplicitPresenceEnd"),
      writeOnDurationFrames: Math.max(
        0,
        Math.floor(optionalNumber(message, "writeOnDurationFrames", 0)),
      ),
      writeOnTrigger: false,
      writeOnFrame: Math.max(0, Math.floor(optionalNumber(message, "writeOnFrame", 0))),
      keepCursorAfterWrite: requiredBoolean(
        message,
        "keepCursorAfterWrite",
        `${path}.keepCursorAfterWrite`,
      ),
      statusVisible: requiredBoolean(message, "statusVisible", `${path}.statusVisible`),
      visibleAtFrame: 0,
      mediaType: messageMediaType(message, path),
      mediaSource: requiredPossiblyEmptyString(message, "mediaSource", `${path}.mediaSource`),
      mediaVisible: requiredBoolean(message, "mediaVisible", `${path}.mediaVisible`),
      mediaCutout: requiredBoolean(message, "mediaCutout", `${path}.mediaCutout`),
      mediaSourceAnimated: optionalBoolean(message, "mediaSourceAnimated"),
      viewportSize: requiredString(message, "viewportSize", `${path}.viewportSize`),
      mediaScale: requiredNumber(message, "mediaScale", `${path}.mediaScale`),
      mediaOffset: requiredString(message, "mediaOffset", `${path}.mediaOffset`),
      isPlaying: requiredBoolean(message, "isPlaying", `${path}.isPlaying`),
      playbackMode: playbackMode(requiredString(
        message,
        "playbackMode",
        `${path}.playbackMode`,
      )),
      playbackFrame: Math.max(0, Math.floor(optionalNumber(message, "playbackFrame", 0))),
      durationSeconds: Math.max(
        1,
        requiredNumber(message, "durationSeconds", `${path}.durationSeconds`),
      ),
      isFullScreen: requiredBoolean(message, "isFullScreen", `${path}.isFullScreen`),
      fullScreenTransition: requiredBoolean(
        message,
        "fullScreenTransition",
        `${path}.fullScreenTransition`,
      ),
      fullScreenMotionElapsedMs: optionalNumber(message, "motionElapsedMs", 0),
      fullframeOrientation: conversationFullframeOrientation(requiredString(
        message,
        "fullframeOrientation",
        `${path}.fullframeOrientation`,
      )),
      controlsElapsedMs: requiredNumber(
        message,
        "controlsElapsedMs",
        `${path}.controlsElapsedMs`,
      ),
      showIconRow: requiredBoolean(
        message,
        "showIconRow",
        `${path}.showIconRow`,
      ),
      iconRowRuntime: structuredClone(requiredObjectArray(
        message,
        "iconRowRuntime",
        `${path}.iconRowRuntime`,
      )),
      actionsRevealed: requiredBoolean(
        message,
        "actionsRevealed",
        `${path}.actionsRevealed`,
      ),
      actionsRevealProgress: Math.max(
        0,
        Math.min(1, requiredNumber(
          message,
          "actionsRevealProgress",
          `${path}.actionsRevealProgress`,
        )),
      ),
      isTypingIndicator: false,
      currentTimeSeconds: requiredNumber(
        message,
        "currentTimeSeconds",
        `${path}.currentTimeSeconds`,
      ),
    };
  });
}

function resolveMessageReflow(
  messages: ResolvedConversationMessage[],
  frame: number,
  timing: ConversationTimingContract,
  payload: DesignPreviewPayload,
  messageMotion: ComponentMotionContract,
  automaticEndFrame: number,
  writesInBubble: boolean,
  reflowTiming: { durationMs: number; easing: string; intensity: number },
  reflowAtMessageOutStart: boolean,
  decorateMessage: (
    message: UndecoratedConversationMessage,
  ) => ConversationMessageContract,
) {
  const durationFrames = reflowTiming.durationMs / 1000
    * Math.max(1, payload.frameRate);
  if (durationFrames <= 0) return undefined;
  const motionDurationFrames = Math.ceil(
    motionTotalDurationMs(payload, messageMotion)
      / 1000 * Math.max(1, payload.frameRate),
  );
  const events = messages.flatMap((message) => {
    const visibleAt = messageVisibleAtFrame(
      message,
      timing,
      writesInBubble,
    );
    const appearance = visibleAt > 0
      ? [{
          kind: "appearance" as const,
          startFrame: visibleAt,
          targetFrame: visibleAt,
        }]
      : [];
    const disappearance = message.hasExplicitPresenceEnd
      && message.presenceEndFrame < automaticEndFrame
      ? [{
          kind: "disappearance" as const,
          startFrame: reflowAtMessageOutStart
            ? Math.max(visibleAt, message.presenceEndFrame - motionDurationFrames)
            : message.presenceEndFrame,
          targetFrame: message.presenceEndFrame,
        }]
      : [];
    return [...appearance, ...disappearance];
  }).filter(({ startFrame, targetFrame }) =>
    startFrame <= frame
    && frame < Math.max(startFrame + durationFrames, targetFrame))
    .sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === "disappearance" ? -1 : 1;
      return b.startFrame - a.startFrame;
    });
  const event = events[0];
  if (event === undefined) return undefined;
  const fromMessages = visibleMessages(
    messages,
    Math.max(0, event.startFrame - 1),
    timing,
    payload,
    messageMotion,
    automaticEndFrame,
    writesInBubble,
  ).map(decorateMessage);
  const toMessages = visibleMessages(
    messages,
    event.targetFrame,
    timing,
    payload,
    messageMotion,
    automaticEndFrame,
    writesInBubble,
  ).map(decorateMessage);
  return {
    progress: resolveReflowProgress(
      reflowTiming,
      (frame - event.startFrame + 1) / Math.max(1, payload.frameRate) * 1000,
    ),
    fromMessages,
    toMessages,
  };
}

function messageVisibleAtFrame(
  message: ResolvedConversationMessage,
  timing: ConversationTimingContract,
  writesInBubble: boolean,
) {
  const revealAfterWriteOn = message.state === "outgoing"
    && timing.bubbleRevealMode === "afterWriteOn"
    && !writesInBubble;
  return revealAfterWriteOn
    ? message.timelineRevealAtFrame
    : message.timelineStartFrame;
}

function visibleMessages(
  messages: ResolvedConversationMessage[],
  frame: number,
  timing: ConversationTimingContract,
  payload: DesignPreviewPayload,
  messageMotion: ComponentMotionContract,
  automaticEndFrame: number,
  writesInBubble: boolean,
) {
  return messages.flatMap((message) => {
    const isSystemMessage = message.state === "system";
    const isOutgoingMessage = message.state === "outgoing";
    const isIncomingMessage = message.state === "incoming";
    const effectiveWriteOnFrames = isSystemMessage ? 0 : message.writeOnDurationFrames;
    const actionFrame = message.timelineTemporalFrame;
    const revealAfterWriteOn = isOutgoingMessage
      && timing.bubbleRevealMode === "afterWriteOn"
      && !writesInBubble;
    const visibleAt = messageVisibleAtFrame(
      message,
      timing,
      writesInBubble,
    );
    if (frame < visibleAt || frame >= message.presenceEndFrame) return [];
    const motionDurationFrames = Math.ceil(
      motionTotalDurationMs(payload, messageMotion)
        / 1000 * Math.max(1, payload.frameRate),
    );
    const explicitExit = message.hasExplicitPresenceEnd
      && message.presenceEndFrame < automaticEndFrame;
    const exitStartFrame = Math.max(visibleAt, message.presenceEndFrame - motionDurationFrames);
    const presenceMotion = explicitExit && frame >= exitStartFrame
      ? {
          presenceMotionKind: "exit" as const,
          presenceMotionFrame: resolveMotionFrame(payload, messageMotion, {
            trigger: true,
            elapsedMs: Math.max(0, frame - exitStartFrame)
              / Math.max(1, payload.frameRate) * 1000,
          }),
        }
      : motionDurationFrames > 0 && frame - visibleAt < motionDurationFrames
        ? {
            presenceMotionKind: "enter" as const,
            presenceMotionFrame: resolveMotionFrame(payload, messageMotion, {
              trigger: true,
              elapsedMs: Math.max(0, frame - visibleAt)
                / Math.max(1, payload.frameRate) * 1000,
            }),
          }
        : {};
    const incomingTyping = isIncomingMessage
      && timing.incomingRevealMode === "typingIndicator"
      && actionFrame < effectiveWriteOnFrames;
    const incomingWriteOn = isIncomingMessage
      && timing.incomingRevealMode === "writeOn"
      && effectiveWriteOnFrames > 0
      && actionFrame < effectiveWriteOnFrames;
    const messageIsWriting = actionFrame < effectiveWriteOnFrames
      && effectiveWriteOnFrames > 0
      && (isOutgoingMessage || incomingWriteOn || incomingTyping);
    const {
      mediaSourceAnimated,
      ...visibleMessage
    } = message;
    return [{
      ...visibleMessage,
      visibleAtFrame: visibleAt,
      text: incomingTyping
        ? timing.typingIndicatorText
        : actionFrame <= 0 && effectiveWriteOnFrames > 0
          ? ""
          : message.text,
      mediaType: messageIsWriting && !mediaSourceAnimated
        ? "none" as const
        : message.mediaType,
      mediaSource: messageIsWriting && !mediaSourceAnimated
        ? ""
        : message.mediaSource,
      isTypingIndicator: incomingTyping,
      writeOnTrigger: (isOutgoingMessage || incomingWriteOn)
        && !revealAfterWriteOn
        && actionFrame >= 0
        && effectiveWriteOnFrames > 0,
      writeOnDurationFrames: effectiveWriteOnFrames,
      presenceMotion: messageMotion,
      ...presenceMotion,
    }];
  });
}

function composerState(
  messages: ResolvedConversationMessage[],
  frame: number,
  timing: ConversationTimingContract,
) {
  for (const message of messages) {
    const startFrame = message.timelineTextStartFrame;
    const effectiveWriteOnFrames = message.state === "system"
      ? 0
      : message.composerWriteOnDurationFrames;
    const holdEndFrame = message.timelineRevealAtFrame;
    const composerVisible = message.state === "outgoing"
      && frame >= startFrame
      && frame < message.presenceEndFrame
      && frame < holdEndFrame;
    if (composerVisible) {
      const graphemes = textGraphemes(message.text);
      const writeOnInProgress = message.timelineTemporalFrame < effectiveWriteOnFrames;
      const textLength = writeOnInProgress
        ? simpleWriteOnFrameVisibleCount(message.text, {
            enabled: true,
            frame: message.composerWriteOnFrame,
            durationFrames: effectiveWriteOnFrames,
          })
        : graphemes.length;
      return {
        text: graphemes.slice(0, textLength).join(""),
        currentCharacter: writeOnInProgress ? textLength : 0,
        textInputVisible: timing.showTextInput,
        keyboardVisible: timing.keyboardVisible,
      };
    }
  }
  return {
    text: "",
    currentCharacter: 0,
    textInputVisible: timing.showTextInput,
    keyboardVisible: false,
  };
}

function messageMediaType(
  message: JsonRecord,
  path: string,
): ResolvedConversationMessage["mediaType"] {
  const mediaType = requiredString(message, "mediaType", `${path}.mediaType`);
  return mediaType === "image" || mediaType === "sticker"
    || mediaType === "video" || mediaType === "audio"
    ? mediaType
    : mediaType === "none"
      ? "none"
      : unsupportedConversationValue("media type", mediaType);
}

function playbackMode(value: string): ResolvedConversationMessage["playbackMode"] {
  if (value === "once" || value === "loop") return value;
  return unsupportedConversationValue("playback mode", value);
}

function conversationStatusState(value: string) {
  if (value === "none" || value === "sent" || value === "delivered" || value === "read") {
    return value;
  }
  return unsupportedConversationValue("status state", value);
}

function conversationFullframeOrientation(value: string) {
  if (value === "portrait" || value === "landscape") return value;
  return unsupportedConversationValue("fullframe orientation", value);
}

function unsupportedConversationValue(label: string, value: string): never {
  throw new Error(`Unsupported Conversation ${label} ${value}`);
}

function validateConversationMessageRuntime(message: JsonRecord, index: number) {
  const path = `module.core.chat.messages[${index}]`;
  requiredString(message, "actorId", `${path}.actorId`);
  requiredRecord(message, "actor", `${path}.actor`);
  requiredString(message, "direction", `${path}.direction`);
  requiredPossiblyEmptyString(message, "text", `${path}.text`);
  requiredNumber(message, "delayAfterPreviousFrames", `${path}.delayAfterPreviousFrames`);
  requiredNumber(message, "startFrame", `${path}.startFrame`);
  requiredRecord(message, "writeOnTiming", `${path}.writeOnTiming`);
  requiredNumber(message, "postWriteOnHoldFrames", `${path}.postWriteOnHoldFrames`);
  requiredBoolean(message, "keepCursorAfterWrite", `${path}.keepCursorAfterWrite`);
  requiredBoolean(message, "statusVisible", `${path}.statusVisible`);
  conversationStatusState(requiredString(message, "statusState", `${path}.statusState`));
  requiredPossiblyEmptyString(message, "statusText", `${path}.statusText`);
  messageMediaType(message, path);
  requiredPossiblyEmptyString(message, "mediaSource", `${path}.mediaSource`);
  requiredString(message, "viewportSize", `${path}.viewportSize`);
  requiredNumber(message, "mediaScale", `${path}.mediaScale`);
  requiredString(message, "mediaOffset", `${path}.mediaOffset`);
  requiredBoolean(message, "isPlaying", `${path}.isPlaying`);
  requiredNumber(message, "currentTimeSeconds", `${path}.currentTimeSeconds`);
  requiredNumber(message, "durationSeconds", `${path}.durationSeconds`);
  playbackMode(requiredString(message, "playbackMode", `${path}.playbackMode`));
  requiredNumber(message, "playDurationFrames", `${path}.playDurationFrames`);
  requiredBoolean(message, "isFullScreen", `${path}.isFullScreen`);
  requiredBoolean(message, "fullScreenTransition", `${path}.fullScreenTransition`);
  conversationFullframeOrientation(requiredString(
    message,
    "fullframeOrientation",
    `${path}.fullframeOrientation`,
  ));
  requiredNumber(message, "controlsElapsedMs", `${path}.controlsElapsedMs`);
  requiredBoolean(message, "showIconRow", `${path}.showIconRow`);
  requiredObjectArray(message, "iconRowRuntime", `${path}.iconRowRuntime`);
  requiredBoolean(message, "actionsRevealed", `${path}.actionsRevealed`);
  requiredNumber(message, "visibleDurationFrames", `${path}.visibleDurationFrames`);
}

function messageActionsRevealProgress(
  revealed: boolean,
  previousValue: unknown,
  sourceFrame: number | undefined,
  localFrame: number,
  timing: { durationMs: number; easing: string; intensity: number },
  frameRate: number,
) {
  if (sourceFrame === undefined
      || typeof previousValue !== "boolean"
      || previousValue === revealed) {
    return revealed ? 1 : 0;
  }
  const elapsedMs = Math.max(0, localFrame - sourceFrame + 1)
    / Math.max(1, frameRate) * 1000;
  const progress = resolveReflowProgress(timing, elapsedMs);
  return revealed ? progress : 1 - progress;
}

function messagePlaybackTimeSeconds(
  message: ResolvedConversationMessage,
  frameRate: number,
) {
  const elapsedSeconds = message.currentTimeSeconds
    + message.playbackFrame / Math.max(1, frameRate);
  if (message.playbackMode === "loop") {
    return elapsedSeconds % message.durationSeconds;
  }
  return Math.min(message.durationSeconds, Math.max(0, elapsedSeconds));
}

function resolvedTextInputConfig(
  payload: DesignPreviewPayload,
  conversation: JsonRecord,
  text: string,
) {
  const componentBaseConfigs = parseObject(payload.componentBaseConfigsJson);
  const slot = requiredRecord(
    conversation,
    "textInputBarSlot",
    "module.core.chat.textInputBarSlot",
  );
  return resolvedTextInputBarRuntimeConfig(
    payload,
    componentBaseConfigs,
    slot,
    text,
    payload.previewFrame.screenWidth / renderScale(payload),
    "module.core.chat.textInputBarSlot",
  );
}
