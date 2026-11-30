import { resolvePlaybackClock } from "./parameterAnimationResolver.js";
import { requiredModuleSectionLayout } from "./moduleSectionLayout.js";
import { resolveIconRowComponentFromRecords } from "./iconRowComponentResolver.js";
import type { DesignPreviewPayload } from "./designPreviewPayload.js";
import { naturalWriteOnFrame, resolveBehaviorTimingFrames } from "./behaviorTiming.js";
import {
  embeddedComponentConfig,
  requireComponentVariantType,
} from "./runtimePreviewDocumentContract.js";
import type {
  SocialPostComponentSlot,
  SocialPostModuleContract,
} from "./socialPostModuleContract.js";
import {
  parseObject,
  requiredBoolean,
  requiredComponentVariantSlot,
  requiredNumber,
  requiredPlacement,
  requiredPossiblyEmptyString,
  requiredRecord,
  requiredString,
} from "./componentResolverCommon.js";
import { optionalObject, requiredObjectArray } from "./previewJsonHelpers.js";
import { requiredRows, requiredRuntimeRows, resolveRows } from "./moduleRowSectionResolver.js";
import { resolveContentRowComponent } from "./contentRowComponentResolver.js";
import { resolveRuntimeDocumentAnimationValues } from "./runtimeNestedAnimationFields.js";
import { rootScreenFrame } from "./previewFrameContext.js";
import { RuntimeOwnerTimeline } from "./runtimeOwnerTimeline.js";
import { projectMediaDirectorySources } from "./projectMediaDirectorySources.js";
import {
  simpleWriteOnFrameVisibleCount,
  textGraphemes,
} from "./previewTextRevealHelpers.js";

export function resolveSocialPostModule(
  payload: DesignPreviewPayload,
): SocialPostModuleContract {
  const config = parseObject(payload.configJson);
  const socialPost = requiredRecord(config, "socialPost", "module.core.socialPost");
  const resolvedFrame = resolveSocialPostModuleFrame(payload);
  const preview = resolvedFrame.preview;
  const componentBaseConfigs = parseObject(payload.componentBaseConfigsJson);
  const themeTokens = parseObject(payload.themeTokensJson);
  const rows = requiredRows(socialPost, "rows", "module.core.socialPost");
  const runtimeRows = requiredRuntimeRows(preview, "socialPostRows", "module.core.socialPost");
  const footerRows = requiredRows(socialPost, "footerRows", "module.core.socialPost");
  const footerRuntimeRows = requiredRuntimeRows(preview, "socialPostFooterRows", "module.core.socialPost");
  const message = resolveMessage(
    socialPost,
    preview,
    componentBaseConfigs,
    themeTokens,
    resolvedFrame.messageTextAnimated,
  );
  const showGallery = requiredBoolean(
    preview,
    "showGallery",
    "module.core.socialPost.showGallery",
  );
  const galleryDirectory = requiredPossiblyEmptyString(
    preview,
    "galleryDirectory",
    "module.core.socialPost.galleryDirectory",
  );
  const gallerySelectedIndex = Math.max(0, requiredNumber(
    preview,
    "gallerySelectedIndex",
    "module.core.socialPost.gallerySelectedIndex",
  ));
  const gallerySources = projectMediaDirectorySources(
    payload.projectMediaFiles ?? [],
    galleryDirectory,
    payload.projectMediaRoot ?? "",
  );
  const effectiveGallerySelectedIndex = gallerySources.length > 0
    ? Math.min(gallerySelectedIndex, gallerySources.length - 1)
    : 0;
  const gallerySlot = requiredTypedSlot(
    socialPost,
    componentBaseConfigs,
    "gallerySlot",
    "gallery",
  );
  const galleryConfig = requiredRecord(
    embeddedComponentConfig(
      componentBaseConfigs,
      gallerySlot,
      "gallery",
      "module.core.socialPost.gallerySlot",
    ),
    "gallery",
    "module.core.socialPost.gallerySlot.gallery",
  );
  const galleryModeValue = requiredString(
    galleryConfig,
    "mode",
    "module.core.socialPost.gallerySlot.gallery.mode",
  );
  if (galleryModeValue !== "carousel" && galleryModeValue !== "gallery") {
    throw new Error(`Unsupported Gallery mode '${galleryModeValue}'`);
  }

  return {
    id: "module.core.socialPost",
    headerLayout: requiredModuleSectionLayout(socialPost, "headerLayout", "module.core.socialPost"),
    footerLayout: requiredModuleSectionLayout(socialPost, "footerLayout", "module.core.socialPost"),
    messageLayout: requiredModuleSectionLayout(socialPost, "messageLayout", "module.core.socialPost"),
    galleryLayout: requiredModuleSectionLayout(socialPost, "galleryLayout", "module.core.socialPost"),
    actionsLayout: requiredModuleSectionLayout(socialPost, "actionsLayout", "module.core.socialPost"),
    textInputLayout: requiredModuleSectionLayout(socialPost, "textInputLayout", "module.core.socialPost"),
    keyboardLayout: requiredModuleSectionLayout(socialPost, "keyboardLayout", "module.core.socialPost"),
    showFooter: requiredBoolean(socialPost, "showFooter", "module.core.socialPost"),
    emitterStartFrame: requiredNumber(preview, "emitterStartFrame", "module.core.socialPost"),
    emitterFrequencyFrames: requiredNumber(preview, "emitterFrequencyFrames", "module.core.socialPost"),
    showReactionEmitter: requiredBoolean(socialPost, "showReactionEmitter", "module.core.socialPost")
      && requiredBoolean(preview, "showEmoticons", "module.core.socialPost"),
    labelSlot: requiredTypedSlot(socialPost, componentBaseConfigs, "mediaLabelSlot", "label"),
    labelPlacement: requiredPlacement(socialPost, "mediaLabelPlacement", "module.core.socialPost"),
    showLabel: requiredBoolean(preview, "showMediaLabel", "module.core.socialPost"),
    labelSubtext: requiredPossiblyEmptyString(preview, "labelSubtext", "module.core.socialPost"),
    labelText: requiredPossiblyEmptyString(preview, "mediaLabelText", "module.core.socialPost"),
    reactionEmitterPlacement: requiredPlacement(socialPost, "reactionEmitterPlacement", "module.core.socialPost"),
    reactionEmitterSlot: requiredTypedSlot(socialPost, componentBaseConfigs, "reactionEmitterSlot", "reactionEmitter"),
    reactionCatalog: requiredObjectArray(preview, "reactionCatalog", "module.core.socialPost"),
    showActions: requiredBoolean(socialPost, "showActions", "module.core.socialPost"),
    actions: resolveIconRowComponentFromRecords(
      embeddedComponentConfig(componentBaseConfigs, requiredTypedSlot(socialPost, componentBaseConfigs, "actionsSlot", "iconRow"), "iconRow", "module.core.socialPost.actionsSlot"),
      { buttonInputs: requiredObjectArray(preview, "socialPostActions", "module.core.socialPost") },
      componentBaseConfigs, "module.core.socialPost.actions", payload,
    ),
    galleryFloatHeight: requiredNumber(socialPost, "galleryFloatHeight", "module.core.socialPost"),
    useAppWallpaper: requiredBoolean(
      socialPost,
      "useAppWallpaper",
      "module.core.socialPost.useAppWallpaper",
    ),
    showHeader: requiredBoolean(socialPost, "showHeader", "module.core.socialPost.showHeader"),
    headerHeight: Math.max(0, requiredNumber(
      socialPost,
      "headerHeight",
      "module.core.socialPost.headerHeight",
    )),
    showStatusBar: requiredBoolean(
      socialPost,
      "showStatusBar",
      "module.core.socialPost.showStatusBar",
    ),
    showNavigationBar: requiredBoolean(
      socialPost,
      "showNavigationBar",
      "module.core.socialPost.showNavigationBar",
    ),
    headerSurfaceSlot: requiredTypedSlot(
      socialPost,
      componentBaseConfigs,
      "headerSurfaceSlot",
      "surface",
    ),
    rowGapToken: requiredString(
      socialPost,
      "rowGapToken",
      "module.core.socialPost.rowGapToken",
    ),
    rows: resolveRows(payload, "module.core.socialPost", "header", rows, runtimeRows, componentBaseConfigs, "contentRow", resolveContentRowComponent),
    showMedia: requiredBoolean(
      socialPost,
      "showMedia",
      "module.core.socialPost.showMedia",
    ),
    mediaSlot: requiredTypedSlot(
      socialPost,
      componentBaseConfigs,
      "mediaSlot",
      "media",
    ),
    mediaPadding: requiredString(
      socialPost,
      "mediaPadding",
      "module.core.socialPost.mediaPadding",
    ),
    mediaInputs: structuredClone(requiredRecord(
      socialPost,
      "mediaInputs",
      "module.core.socialPost.mediaInputs",
    )),
    mediaSource: requiredPossiblyEmptyString(preview, "mediaSource", "module.core.socialPost.mediaSource"),
    mediaHeightMode: requiredMediaHeightMode(socialPost),
    mediaHeight: Math.max(1, requiredNumber(
      socialPost,
      "mediaHeight",
      "module.core.socialPost.mediaHeight",
    )),
    mediaVisible: requiredBoolean(preview, "mediaVisible", "module.core.socialPost.mediaVisible"),
    mediaCutout: requiredBoolean(preview, "mediaCutout", "module.core.socialPost.mediaCutout"),
    galleryMediaVisible: requiredBoolean(preview, "galleryMediaVisible", "module.core.socialPost.galleryMediaVisible"),
    galleryMediaCutout: requiredBoolean(preview, "galleryMediaCutout", "module.core.socialPost.galleryMediaCutout"),
    mediaScale: Math.max(0.01, requiredNumber(
      preview,
      "mediaScale",
      "module.core.socialPost.mediaScale",
    )),
    mediaOffset: requiredString(
      preview,
      "mediaOffset",
      "module.core.socialPost.mediaOffset",
    ),
    mediaIsPlaying: requiredBoolean(
      preview,
      "isPlaying",
      "module.core.socialPost.isPlaying",
    ),
    mediaCurrentTimeSeconds: Math.max(0, requiredNumber(
      preview,
      "currentTimeSeconds",
      "module.core.socialPost.currentTimeSeconds",
    )),
    mediaDurationSeconds: Math.max(0, requiredNumber(
      preview,
      "durationSeconds",
      "module.core.socialPost.durationSeconds",
    )),
    mediaIsFullScreen: requiredBoolean(
      preview,
      "isFullScreen",
      "module.core.socialPost.isFullScreen",
    ),
    mediaFullScreenTransition: requiredBoolean(
      preview,
      "fullScreenTransition",
      "module.core.socialPost.fullScreenTransition",
    ),
    mediaMotionElapsedMs: Math.max(0, requiredNumber(
      preview,
      "motionElapsedMs",
      "module.core.socialPost.motionElapsedMs",
    )),
    showMediaSeparator: requiredBoolean(
      socialPost,
      "showMediaSeparator",
      "module.core.socialPost.showMediaSeparator",
    ),
    showGallery: requiredBoolean(socialPost, "showGallery", "module.core.socialPost") && showGallery,
    gallerySlot,
    showGallerySeparator: requiredBoolean(
      socialPost,
      "showGallerySeparator",
      "module.core.socialPost.showGallerySeparator",
    ),
    galleryMode: galleryModeValue,
    galleryDirectory,
    gallerySelectedIndex: effectiveGallerySelectedIndex,
    galleryScrollRow: Math.max(0, requiredNumber(
      preview,
      "galleryScrollRow",
      "module.core.socialPost.galleryScrollRow",
    )),
    messageMinHeight: Math.max(1, requiredNumber(
      socialPost,
      "messageMinHeight",
      "module.core.socialPost.messageMinHeight",
    )),
    message,
    footerHeight: Math.max(0, requiredNumber(
      socialPost,
      "footerHeight",
      "module.core.socialPost.footerHeight",
    )),
    footerSurfaceSlot: requiredTypedSlot(
      socialPost,
      componentBaseConfigs,
      "footerSurfaceSlot",
      "surface",
    ),
    footerRowGapToken: requiredString(
      socialPost,
      "footerRowGapToken",
      "module.core.socialPost.footerRowGapToken",
    ),
    footerRows: resolveRows(payload, "module.core.socialPost", "footer", footerRows, footerRuntimeRows, componentBaseConfigs, "contentRow", resolveContentRowComponent),
  };
}

function requiredMediaHeightMode(socialPost: Record<string, unknown>): "fixed" | "fill" | "screen" {
  const value = requiredString(
    socialPost,
    "mediaHeightMode",
    "module.core.socialPost.mediaHeightMode",
  );
  if (value === "fixed" || value === "fill" || value === "screen") return value;
  throw new Error(`Unsupported Social Post Media height mode '${value}'`);
}

function resolveSocialPostModuleFrame(payload: DesignPreviewPayload) {
  const authored = parseObject(payload.designPreviewJson);
  const instance = parseObject(payload.instanceJson);
  const animation = optionalObject(instance, "animation", "Preview instance envelope");
  const screenFrame = rootScreenFrame(payload);
  const themeTokens = parseObject(payload.themeTokensJson);
  const timeline = new RuntimeOwnerTimeline(
    authored,
    authored,
    animation,
    themeTokens,
    0,
    payload.frameRate,
  );
  const resolution = resolveRuntimeDocumentAnimationValues(
    authored,
    animation,
    (fieldId, targetId) => timeline.temporalLocalFrame(fieldId, targetId, screenFrame),
  );
  const preview = resolution.values;
  const playback = resolvePlaybackClock(animation, "isPlaying", "",
    timeline.temporalLocalFrame("isPlaying", "", screenFrame),
    requiredBoolean(authored, "isPlaying", "module.core.socialPost.isPlaying"));
  const durationSeconds = Math.max(0,
    requiredNumber(preview, "durationSeconds", "module.core.socialPost.durationSeconds"));
  const sampledTime = requiredNumber(authored, "currentTimeSeconds", "module.core.socialPost.currentTimeSeconds");
  const time = Math.max(0, sampledTime) + (instance.designPlaybackTimeKey === "currentTimeSeconds"
    ? 0 : playback.elapsedFrames / Math.max(1, payload.frameRate));
  preview.currentTimeSeconds = Math.min(time, durationSeconds);
  preview.isPlaying = playback.isPlaying && time < durationSeconds;
  const fullScreen = resolution.field("isFullScreen");
  const fullScreenChanged = fullScreen.sourceKeyframeFrame !== undefined
    && typeof fullScreen.previousValue === "boolean"
    && typeof fullScreen.value === "boolean"
    && fullScreen.previousValue !== fullScreen.value;
  if (fullScreenChanged) {
    preview.fullScreenTransition = true;
    preview.motionElapsedMs = Math.max(
      0,
      timeline.temporalLocalFrame("isFullScreen", "", screenFrame)
        - fullScreen.sourceKeyframeFrame!,
    ) / Math.max(1, payload.frameRate) * 1000;
  }
  const resolvedText = resolution.field("messageText");
  preview.messageText = requiredAnimatedString(
    resolvedText.value,
    "module.core.socialPost.messageText",
  );
  return {
    preview,
    messageTextAnimated: resolvedText.animated,
  };
}

function requiredAnimatedString(value: unknown, owner: string) {
  if (typeof value === "string") return value;
  throw new Error(`${owner} animation must resolve a string`);
}

function resolveMessage(
  socialPost: Record<string, unknown>,
  preview: Record<string, unknown>,
  componentBaseConfigs: Record<string, unknown>,
  themeTokens: Record<string, unknown>,
  messageTextAnimated: boolean,
) {
  const text = requiredPossiblyEmptyString(
    preview,
    "messageText",
    "module.core.socialPost.messageText",
  );
  const inputDefinitions = requiredObjectArray(
    preview,
    "inputs",
    "module.core.socialPost Runtime contract",
  );
  const timingDefinition = inputDefinitions.find((definition) =>
    definition.id === "messageWriteOnTiming"
  );
  if (!timingDefinition) {
    throw new Error("Missing module.core.socialPost messageWriteOnTiming Runtime contract");
  }
  const durationFrames = resolveBehaviorTimingFrames(
    preview,
    timingDefinition,
    inputDefinitions,
    themeTokens,
  );
  const authoredTrigger = requiredBoolean(
    preview,
    "messageWriteOnTrigger",
    "module.core.socialPost.messageWriteOnTrigger",
  );
  const trigger = !messageTextAnimated && authoredTrigger;
  const actionFrame = Math.max(0, Math.floor(requiredNumber(
    preview,
    "messageWriteOnFrame",
    "module.core.socialPost.messageWriteOnFrame",
  )));
  const timingValue = requiredRecord(
    preview,
    "messageWriteOnTiming",
    "module.core.socialPost.messageWriteOnTiming",
  );
  const writeOnFrame = trigger
    ? naturalWriteOnFrame(
        text,
        timingValue,
        actionFrame,
        durationFrames,
        "module.core.socialPost.message",
      )
    : durationFrames;
  const graphemes = textGraphemes(text);
  const currentCharacter = trigger
    ? simpleWriteOnFrameVisibleCount(text, {
        enabled: true,
        frame: writeOnFrame,
        durationFrames,
      })
    : graphemes.length;
  const complete = !trigger || actionFrame >= durationFrames;
  const textInputVisible = requiredBoolean(
    preview,
    "messageTextInputVisible",
    "module.core.socialPost.messageTextInputVisible",
  );
  const keyboardVisible = requiredBoolean(
    preview,
    "messageKeyboardVisible",
    "module.core.socialPost.messageKeyboardVisible",
  );
  const revealMode = requiredString(
    preview,
    "messageBubbleRevealMode",
    "module.core.socialPost.messageBubbleRevealMode",
  );
  if (revealMode !== "duringWriteOn" && revealMode !== "afterWriteOn") {
    throw new Error(`Unsupported Social Post Bubble reveal mode '${revealMode}'`);
  }
  const writesInBubble = !textInputVisible;
  return {
    show: requiredBoolean(
      socialPost,
      "showMessage",
      "module.core.socialPost.showMessage",
    ),
    bubbleSlot: requiredTypedSlot(
      socialPost,
      componentBaseConfigs,
      "messageBubbleSlot",
      "bubble",
    ),
    textInputBarSlot: requiredTypedSlot(
      socialPost,
      componentBaseConfigs,
      "messageTextInputBarSlot",
      "textInputBar",
    ),
    keyboardSlot: requiredTypedSlot(
      socialPost,
      componentBaseConfigs,
      "messageKeyboardSlot",
      "keyboard",
    ),
    padding: requiredString(
      socialPost,
      "messagePadding",
      "module.core.socialPost.messagePadding",
    ),
    bubbleInputs: structuredClone(requiredRecord(
      socialPost,
      "messageBubbleInputs",
      "module.core.socialPost.messageBubbleInputs",
    )),
    text,
    visibleText: graphemes.slice(0, currentCharacter).join(""),
    writeOnDurationFrames: durationFrames,
    writeOnFrame,
    writeOnTrigger: trigger,
    currentCharacter: complete ? 0 : currentCharacter,
    textInputVisible,
    keyboardVisible,
    bubbleVisible: writesInBubble || revealMode === "duringWriteOn" || complete,
    bubbleWriteOnTrigger: trigger && !complete
      && (writesInBubble || revealMode === "duringWriteOn"),
    showSeparator: requiredBoolean(
      socialPost,
      "showMessageSeparator",
      "module.core.socialPost.showMessageSeparator",
    ),
  };
}

function requiredTypedSlot(
  owner: Record<string, unknown>,
  componentBaseConfigs: Record<string, unknown>,
  key: string,
  componentType: string,
  ownerId = "module.core.socialPost",
): SocialPostComponentSlot {
  const path = `${ownerId}.${key}`;
  const componentSlot = requiredComponentVariantSlot(owner, key, path);
  requireComponentVariantType(componentBaseConfigs, componentSlot, componentType, path);
  return componentSlot;
}
