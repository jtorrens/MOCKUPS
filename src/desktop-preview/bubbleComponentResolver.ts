import {
  embeddedComponentConfig,
  mergeComponentDefaults,
  projectRuntimeValues,
  prepareRuntimeValues,
} from "./runtimePreviewDocumentContract.js";
import { bubbleTextBoxValueLinks, bubbleTextSizeBindings } from "./bubbleComponentContract.js";
import {
  optionalBoolean,
  optionalNumber,
  optionalString,
  parseObject,
  requiredBoolean,
  requiredNumber,
  requiredPlacement,
  requiredPossiblyEmptyString,
  requiredRecord,
  requiredString,
  requiredStringPair,
  requiredNumberPair,
} from "./componentResolverCommon.js";
import type {
  BubbleAlignment,
  BubbleDesignContract,
  BubbleMediaPosition,
  BubbleMediaType,
  BubblePalettePairContract,
  BubbleState,
  BubbleStatusState,
} from "./bubbleComponentContract.js";
import { resolveAudioComponentFromRecords } from "./audioComponentResolver.js";
import { resolveAvatarComponentFromRecords } from "./avatarComponentResolver.js";
import type { DesignPreviewPayload } from "./designPreviewPayload.js";
import { resolveIconRowComponentFromRecords } from "./iconRowComponentResolver.js";
import { literalLabelPreview, resolveLabelComponentFromRecords, staticLabelFrameContext } from "./labelComponentResolver.js";
import { resolveMediaComponentFromRecords } from "./mediaComponentResolver.js";
import { screenPercentToDesignWidth } from "./previewGeometryHelpers.js";
import type { SurfaceDesignContract } from "./surfaceComponentContract.js";
import { resolveSurfaceComponentAtSize } from "./surfaceComponentResolver.js";
import { resolveTextBoxComponentFromRecords } from "./textBoxComponentResolver.js";
import { requiredObjectArray } from "./previewJsonHelpers.js";
import {
  simpleWriteOnFrameInProgress,
  simpleWriteOnFrameText,
  type SimpleWriteOnFramePlan,
} from "./previewTextRevealHelpers.js";

export function resolveBubbleComponent(
  payload: DesignPreviewPayload,
): BubbleDesignContract {
  const config = parseObject(payload.configJson);
  const preview = parseObject(payload.designPreviewJson);
  validateBubbleRuntimeDocument(preview);
  const componentBaseConfigs = parseObject(payload.componentBaseConfigsJson);
  const bubble = requiredRecord(config, "bubble", "component.bubble");
  const surfaceSlot = requiredRecord(bubble, "surfaceSlot", "component.bubble");
  const textBoxSlot = requiredRecord(bubble, "textBoxSlot", "component.bubble");
  const imageMediaSlot = requiredRecord(bubble, "imageMediaSlot", "component.bubble");
  const videoMediaSlot = requiredRecord(bubble, "videoMediaSlot", "component.bubble");
  const audioSlot = requiredRecord(bubble, "audioSlot", "component.bubble");
  const actorLabelSlot = requiredRecord(bubble, "actorLabelSlot", "component.bubble");
  const avatarSlot = requiredRecord(bubble, "avatarSlot", "component.bubble");
  const actorLabelComponentSlot = requiredRecord(
    actorLabelSlot,
    "componentSlot",
    "component.bubble.actorLabelSlot.componentSlot",
  );
  const avatarComponentSlot = requiredRecord(
    avatarSlot,
    "componentSlot",
    "component.bubble.avatarSlot.componentSlot",
  );
  const status = requiredRecord(bubble, "status", "component.bubble");
  const dimensionMode = requiredString(
    bubble,
    "dimensionMode",
    "component.bubble.dimensionMode",
  );
  if (dimensionMode !== "content" && dimensionMode !== "fixed") {
    throw new Error(`Unsupported Bubble dimension mode ${dimensionMode}`);
  }
  const maxWidthPercent = Math.min(
    100,
    Math.max(1, requiredNumber(preview, "maxWidth", "component.bubble.input.maxWidth")),
  );
  const maxWidth = screenPercentToDesignWidth(payload, maxWidthPercent);
  const fixedSize = dimensionMode === "fixed"
    ? requiredNumberPair(preview, "size", "component.bubble.input.size")
    : { first: maxWidth, second: 1 };
  const padding = requiredStringPair(bubble, "padding", "component.bubble.padding");
  const state = bubbleState(requiredString(preview, "state", "component.bubble.input.state"));
  for (const bindings of Object.values(bubbleTextSizeBindings)) {
    const key = bindings[0].configPath[1];
    requiredString(bubble, key, `component.bubble.${key}`);
  }
  const textSizeValues = prepareRuntimeValues(config, preview, bubbleTextSizeBindings[state]);
  const alignments: Record<BubbleState, BubbleAlignment> = {
    incoming: bubbleAlignment(requiredString(
      bubble,
      "incomingAlignment",
      "component.bubble.incomingAlignment",
    )),
    system: bubbleAlignment(requiredString(
      bubble,
      "systemAlignment",
      "component.bubble.systemAlignment",
    )),
    outgoing: bubbleAlignment(requiredString(
      bubble,
      "outgoingAlignment",
      "component.bubble.outgoingAlignment",
    )),
  };
  const alignment = alignments[state];
  const actorIdentityVisible = typeof preview.actorIdentityVisible === "boolean"
    ? preview.actorIdentityVisible
    : true;
  const actorPreview = actorIdentityVisible && state === "incoming"
    ? resolveBubbleActorPreview(preview)
    : undefined;
  const audioAvatarVisibility = requiredString(
    bubble, "audioAvatarVisibility", "component.bubble.audioAvatarVisibility",
  );
  if (audioAvatarVisibility !== "followChat" && audioAvatarVisibility !== "individualAndGroup") {
    throw new Error(`Unsupported Bubble audioAvatarVisibility ${audioAvatarVisibility}`);
  }
  const fullText = requiredPossiblyEmptyString(
    preview,
    "sampleText",
    "component.bubble.input.sampleText",
  );
  const writeOnPlan: SimpleWriteOnFramePlan = {
    enabled: requiredBoolean(preview, "writeOnTrigger", "component.bubble.input.writeOnTrigger"),
    frame: requiredNumber(preview, "writeOnFrame", "component.bubble.input.writeOnFrame"),
    durationFrames: requiredNumber(
      preview,
      "writeOnDurationFrames",
      "component.bubble.input.writeOnDurationFrames",
    ),
  };
  const visibleText = simpleWriteOnFrameText(fullText, writeOnPlan);
  const surfaceConfig = embeddedComponentConfig(
    componentBaseConfigs,
    surfaceSlot,
    "surface",
    "component.bubble.surfaceSlot",
  );
  const textBoxBaseConfig = embeddedComponentConfig(
    componentBaseConfigs,
    textBoxSlot,
    "textBox",
    "component.bubble.textBoxSlot",
  );
  // A bubble owns the message's size and weight choices, but not its font
  // family: message text always follows the active theme text face.
  const textBoxConfig = mergeComponentDefaults(textBoxBaseConfig, {
    textBox: {
      typography: { fontFamilyId: "theme" },
      ...(state === "system" ? { textAlign: "center" } : {}),
    },
  });
  const mediaType = bubbleMediaType(
    requiredString(preview, "mediaType", "component.bubble.input.mediaType"),
  );
  const showTextBox = fullText.trim().length > 0
    || mediaType === "none";
  const audioActorPreview = mediaType === "audio" && state === "incoming"
    && (actorIdentityVisible || audioAvatarVisibility === "individualAndGroup")
    ? resolveBubbleActorPreview(preview)
    : undefined;
  const imageMediaConfig = mediaType === "image" || mediaType === "sticker"
    ? embeddedComponentConfig(
        componentBaseConfigs,
        imageMediaSlot,
        "media",
        "component.bubble.imageMediaSlot",
      )
    : undefined;
  const videoMediaConfig = mediaType === "video"
    ? embeddedComponentConfig(
        componentBaseConfigs,
        videoMediaSlot,
        "media",
        "component.bubble.videoMediaSlot",
      )
    : undefined;
  let audioConfig = mediaType === "audio"
    ? embeddedComponentConfig(
        componentBaseConfigs,
        audioSlot,
        "audio",
        "component.bubble.audioSlot",
      )
    : undefined;
  if (audioConfig && !audioActorPreview) {
    audioConfig = mergeComponentDefaults(audioConfig, {
      audio: {
        avatarSlot: {
          showAvatar: false,
        },
      },
    });
  }

  const textBoxInputs = {
    sampleText: visibleText,
    ...projectRuntimeValues(textSizeValues, bubbleTextBoxValueLinks),
    textAnimationMode: optionalString(preview, "textAnimationMode"),
    textAnimationElapsedMs: optionalNumber(preview, "textAnimationElapsedMs", 0),
    size: `${maxWidth}|1`,
    maxWidth,
  };
  const actorLabelDirections = {
    incoming: requiredBoolean(actorLabelSlot, "showIncoming", "component.bubble.actorLabel.showIncoming"),
    outgoing: requiredBoolean(actorLabelSlot, "showOutgoing", "component.bubble.actorLabel.showOutgoing"),
    system: requiredBoolean(actorLabelSlot, "showSystem", "component.bubble.actorLabel.showSystem"),
  };
  const showActorLabel = requiredBoolean(actorLabelSlot, "showLabel", "component.bubble.actorLabel");
  const actorLabelVisible = actorIdentityVisible && showActorLabel && actorLabelDirections[state];
  const labelActorPreview = actorLabelVisible ? resolveBubbleActorPreview(preview) : undefined;
  const actorLabelUseActorColor = requiredBoolean(
    actorLabelSlot,
    "useActorColor",
    "component.bubble.actorLabel.useActorColor",
  );
  const actorLabelConfig = actorLabelVisible
    ? embeddedComponentConfig(
        componentBaseConfigs,
        actorLabelComponentSlot,
        "label",
        "component.bubble.actorLabelSlot.componentSlot",
      )
    : undefined;
  const avatarVisible = actorIdentityVisible
    && state === "incoming"
    && requiredBoolean(
      avatarSlot,
      "showAvatar",
      "component.bubble.avatar.showAvatar",
    );
  const avatarConfig = avatarVisible
    ? embeddedComponentConfig(
        componentBaseConfigs,
        avatarComponentSlot,
        "avatar",
        "component.bubble.avatarSlot.componentSlot",
      )
    : undefined;
  const resolvedTextBox = resolveTextBoxComponentFromRecords(
    textBoxConfig,
    textBoxInputs,
    componentBaseConfigs,
    "component.bubble.textBox",
    payload,
  );
  const showIconRow = requiredBoolean(
    preview,
    "showIconRow",
    "component.bubble.iconRow.showIconRow",
  );
  const iconRowBoundary = singleChildBoundary(
    preview,
    "iconRowRuntime",
  );
  const iconRowSlot = requiredRecord(
    iconRowBoundary,
    "iconRowSlot",
    "component.bubble.input.iconRowRuntime[0]",
  );
  const iconRowConfig = embeddedComponentConfig(
    componentBaseConfigs,
    iconRowSlot,
    "iconRow",
    "component.bubble.iconRowSlot",
  );
  const resolvedIconRow = resolveIconRowComponentFromRecords(
    iconRowConfig,
    requiredRecord(
      iconRowBoundary,
      "runtimeInputs",
      "component.bubble.input.iconRowRuntime[0]",
    ),
    componentBaseConfigs,
    "component.bubble.iconRow",
    payload,
  );

  const surface = bubbleSurfaceForAlignment(
    resolveSurfaceComponentAtSize(
      surfaceConfig,
      dimensionMode === "fixed"
        ? { width: Math.max(1, fixedSize.first), height: Math.max(1, fixedSize.second) }
        : { width: maxWidth, height: 1 },
      "component.bubble.surface",
    ),
    alignment,
  );
  const resolvedMedia = imageMediaConfig || videoMediaConfig
    ? resolveMediaComponentFromRecords(
        payload,
        imageMediaConfig || videoMediaConfig!,
        bubbleMediaInputs(
          preview,
          mediaType === "video" ? "video" : "image",
          maxWidth,
        ),
        componentBaseConfigs,
        `component.bubble.${mediaType}`,
      )
    : undefined;
  const sticker = mediaType === "sticker";

  return {
    id: "component.bubble",
    dimensionMode,
    size: {
      width: Math.max(1, fixedSize.first),
      height: Math.max(1, fixedSize.second),
    },
    state,
    alignment,
    maxWidth,
    padding: { xToken: padding.first, yToken: padding.second },
    surface: sticker ? transparentContainerSurface(surface) : surface,
    showTextBox,
    textBox: {
      ...resolvedTextBox,
      textAlign: optionalBoolean(preview, "typingIndicator") || state === "system"
        ? "center"
        : resolvedTextBox.textAlign,
      cursorVisible: showTextBox
        && (simpleWriteOnFrameInProgress(fullText, writeOnPlan)
          || requiredBoolean(
            preview,
            "keepCursorAfterWrite",
            "component.bubble.input.keepCursorAfterWrite",
          )),
    },
    mediaSlot: {
      mediaType,
      position: bubbleMediaPosition(
        requiredString(bubble, "mediaPosition", "component.bubble.mediaPosition"),
      ),
      media: resolvedMedia
        ? {
            ...resolvedMedia,
            surface: sticker
              ? transparentContainerSurface(resolvedMedia.surface)
              : resolvedMedia.surface,
          }
        : undefined,
      audio: audioConfig
        ? resolveAudioComponentFromRecords(
            audioConfig,
            bubbleAudioInputs(preview, audioActorPreview, maxWidth),
            componentBaseConfigs,
            "component.bubble.audio",
          )
        : undefined,
    },
    iconRowSlot: {
      showIconRow,
      gapToken: requiredString(
        bubble,
        "iconRowGapToken",
        "component.bubble.iconRowGapToken",
      ),
      verticalPaddingToken: requiredString(
        bubble,
        "iconRowVerticalPaddingToken",
        "component.bubble.iconRowVerticalPaddingToken",
      ),
      iconRow: showIconRow ? resolvedIconRow : undefined,
    },
    actorLabelSlot: {
      showLabel: actorLabelVisible,
      placement: requiredPlacement(
        actorLabelSlot,
        "placement",
        "component.bubble.actorLabel.placement",
      ),
      textColorOverride: typeof preview.senderLabelColor === "string"
        ? preview.senderLabelColor
        : actorLabelVisible && actorLabelUseActorColor
        ? labelActorPreview!.avatar.backgroundColor
        : undefined,
      label: actorLabelConfig
        ? resolveLabelComponentFromRecords(
            actorLabelConfig,
            literalLabelPreview(labelActorPreview!.displayName),
            componentBaseConfigs,
            "component.bubble.actorLabel",
            staticLabelFrameContext,
          )
        : undefined,
    },
    avatarSlot: {
      showAvatar: avatarVisible,
      reserveTextSpace: requiredBoolean(
        avatarSlot,
        "reserveTextSpace",
        "component.bubble.avatar.reserveTextSpace",
      ),
      placement: requiredPlacement(
        avatarSlot,
        "placement",
        "component.bubble.avatar.placement",
      ),
      avatar: avatarConfig
        ? resolveAvatarComponentFromRecords(
            avatarConfig,
            {
              ...preview,
              actor: actorPreview!,
              showBadge: false,
              badgeIconToken: "system_check",
              badgeText: "1",
            },
            componentBaseConfigs,
            "component.bubble.avatar",
          )
        : undefined,
    },
    status: {
      text: requiredPossiblyEmptyString(
        preview,
        "statusText",
        "component.bubble.input.statusText",
      ),
      state: bubbleStatusState(requiredString(
        preview,
        "statusState",
        "component.bubble.input.statusState",
      )),
      sizeToken: requiredString(status, "sizeToken", "component.bubble.status.sizeToken"),
      textSizeToken: requiredString(status, "textSizeToken", "component.bubble.status.textSizeToken"),
      gapToken: requiredString(status, "gapToken", "component.bubble.status.gapToken"),
      icons: {
        sent: statusIcon(status, "sent", "component.bubble.status.sent"),
        delivered: statusIcon(status, "delivered", "component.bubble.status.delivered"),
        read: statusIcon(status, "read", "component.bubble.status.read"),
      },
    },
    colors: {
      incoming: {
        background: palettePair(bubble, "incomingBackground", "component.bubble.incomingBackground"),
        text: palettePair(bubble, "incomingText", "component.bubble.incomingText"),
      },
      system: {
        background: palettePair(bubble, "systemBackground", "component.bubble.systemBackground"),
        text: palettePair(bubble, "systemText", "component.bubble.systemText"),
      },
      outgoing: {
        background: palettePair(bubble, "outgoingBackground", "component.bubble.outgoingBackground"),
        text: palettePair(bubble, "outgoingText", "component.bubble.outgoingText"),
      },
    },
  };
}

function resolveBubbleActorPreview(preview: Record<string, unknown>) {
  const actor = Object.hasOwn(preview, "actor")
    ? requiredRecord(preview, "actor", "component.bubble")
    : defaultActorPreview(requiredString(
        preview,
        "actorName",
        "component.bubble.input.actorName",
      ));
  const avatar = requiredRecord(actor, "avatar", "component.bubble.actor");
  return {
    id: requiredString(actor, "id", "component.bubble.actor.id"),
    displayName: requiredString(actor, "displayName", "component.bubble.actor.displayName"),
    shortName: requiredPossiblyEmptyString(
      actor,
      "shortName",
      "component.bubble.actor.shortName",
    ),
    initials: requiredString(actor, "initials", "component.bubble.actor.initials"),
    avatar: {
      imageUri: requiredPossiblyEmptyString(
        avatar,
        "imageUri",
        "component.bubble.actor.avatar.imageUri",
      ),
      backgroundColor: requiredString(
        avatar,
        "backgroundColor",
        "component.bubble.actor.avatar.backgroundColor",
      ),
      textColor: requiredString(
        avatar,
        "textColor",
        "component.bubble.actor.avatar.textColor",
      ),
      scale: requiredNumber(avatar, "scale", "component.bubble.actor.avatar.scale"),
      offsetX: requiredNumber(avatar, "offsetX", "component.bubble.actor.avatar.offsetX"),
      offsetY: requiredNumber(avatar, "offsetY", "component.bubble.actor.avatar.offsetY"),
      baseSize: requiredNumber(avatar, "baseSize", "component.bubble.actor.avatar.baseSize"),
    },
  };
}

function statusIcon(
  status: Record<string, unknown>,
  state: Exclude<BubbleStatusState, "none">,
  path: string,
) {
  const raw = requiredRecord(status, state, "component.bubble.status");
  return {
    iconToken: optionalString(raw, "iconToken"),
    colorToken: requiredString(raw, "colorToken", `${path}.colorToken`),
  };
}

function bubbleState(value: string): BubbleState {
  if (value === "incoming" || value === "system" || value === "outgoing") {
    return value;
  }
  throw new Error(`Unsupported bubble state ${value}`);
}

function bubbleMediaType(value: string): BubbleMediaType {
  if (value === "none" || value === "image" || value === "sticker"
      || value === "video" || value === "audio") {
    return value;
  }
  throw new Error(`Unsupported bubble media type ${value}`);
}

function transparentContainerSurface(
  surface: SurfaceDesignContract,
): SurfaceDesignContract {
  return {
    ...surface,
    backgroundAlpha: 0,
    borderAlpha: 0,
    tail: {
      ...surface.tail,
      enabled: false,
    },
    surface: {
      ...surface.surface,
      borderWidth: 0,
      reliefEnabled: false,
      shadowEnabled: false,
    },
  };
}

function bubbleMediaPosition(value: string): BubbleMediaPosition {
  if (value === "top" || value === "bottom" || value === "left" || value === "right") {
    return value;
  }
  throw new Error(`Unsupported bubble media position ${value}`);
}

function bubbleStatusState(value: string): BubbleStatusState {
  if (value === "none" || value === "sent" || value === "delivered" || value === "read") {
    return value;
  }
  throw new Error(`Unsupported bubble status state ${value}`);
}

function bubbleMediaInputs(
  preview: Record<string, unknown>,
  mediaType: "image" | "video",
  _maxWidth: number,
) {
  return {
    ...preview,
    mediaType,
    mediaSource: requiredPossiblyEmptyString(
      preview,
      "mediaSource",
      "component.bubble.input.mediaSource",
    ),
    viewportSize: requiredString(preview, "viewportSize", "component.bubble.input.viewportSize"),
    mediaOffset: requiredString(preview, "mediaOffset", "component.bubble.input.mediaOffset"),
    mediaVisible: requiredBoolean(preview, "mediaVisible", "component.bubble.input.mediaVisible"),
    mediaCutout: requiredBoolean(preview, "mediaCutout", "component.bubble.input.mediaCutout"),
    mediaScale: requiredNumber(preview, "mediaScale", "component.bubble.input.mediaScale"),
    isPlaying: requiredBoolean(preview, "isPlaying", "component.bubble.input.isPlaying"),
    isFullScreen: requiredBoolean(
      preview,
      "isFullScreen",
      "component.bubble.input.isFullScreen",
    ),
    fullScreenTransition: requiredBoolean(
      preview,
      "fullScreenTransition",
      "component.bubble.input.fullScreenTransition",
    ),
    currentTimeSeconds: requiredNumber(
      preview,
      "currentTimeSeconds",
      "component.bubble.input.currentTimeSeconds",
    ),
    durationSeconds: Math.max(
      1,
      requiredNumber(preview, "durationSeconds", "component.bubble.input.durationSeconds"),
    ),
    playbackMode: optionalString(preview, "playbackMode") || "once",
    fullframeOrientation: requiredString(
      preview,
      "fullframeOrientation",
      "component.bubble.input.fullframeOrientation",
    ),
    controlsElapsedMs: requiredNumber(
      preview,
      "controlsElapsedMs",
      "component.bubble.input.controlsElapsedMs",
    ),
    motionElapsedMs: requiredNumber(
      preview,
      "motionElapsedMs",
      "component.bubble.input.motionElapsedMs",
    ),
  };
}

function bubbleAudioInputs(
  preview: Record<string, unknown>,
  actorPreview: ReturnType<typeof resolveBubbleActorPreview> | undefined,
  availableWidth: number,
) {
  return {
    ...preview,
    actor: actorPreview ?? {},
    availableWidth,
    isPlaying: requiredBoolean(preview, "isPlaying", "component.bubble.input.isPlaying"),
    durationSeconds: Math.max(
      1,
      requiredNumber(preview, "durationSeconds", "component.bubble.input.durationSeconds"),
    ),
    currentTimeSeconds: requiredNumber(
      preview,
      "currentTimeSeconds",
      "component.bubble.input.currentTimeSeconds",
    ),
    playbackMode: optionalString(preview, "playbackMode") || "once",
  };
}

function validateBubbleRuntimeDocument(preview: Record<string, unknown>) {
  requiredString(preview, "state", "component.bubble.input.state");
  requiredPossiblyEmptyString(preview, "sampleText", "component.bubble.input.sampleText");
  requiredNumber(preview, "maxWidth", "component.bubble.input.maxWidth");
  requiredNumber(
    preview,
    "writeOnDurationFrames",
    "component.bubble.input.writeOnDurationFrames",
  );
  requiredBoolean(preview, "writeOnTrigger", "component.bubble.input.writeOnTrigger");
  requiredNumber(preview, "writeOnFrame", "component.bubble.input.writeOnFrame");
  requiredBoolean(
    preview,
    "keepCursorAfterWrite",
    "component.bubble.input.keepCursorAfterWrite",
  );
  requiredPossiblyEmptyString(preview, "actorId", "component.bubble.input.actorId");
  requiredPossiblyEmptyString(preview, "actorName", "component.bubble.input.actorName");
  requiredPossiblyEmptyString(preview, "statusText", "component.bubble.input.statusText");
  requiredString(preview, "statusState", "component.bubble.input.statusState");
  requiredString(preview, "mediaType", "component.bubble.input.mediaType");
  requiredPossiblyEmptyString(preview, "mediaSource", "component.bubble.input.mediaSource");
  requiredString(preview, "viewportSize", "component.bubble.input.viewportSize");
  requiredNumber(preview, "mediaScale", "component.bubble.input.mediaScale");
  requiredString(preview, "mediaOffset", "component.bubble.input.mediaOffset");
  requiredBoolean(preview, "isPlaying", "component.bubble.input.isPlaying");
  requiredNumber(preview, "currentTimeSeconds", "component.bubble.input.currentTimeSeconds");
  requiredNumber(preview, "durationSeconds", "component.bubble.input.durationSeconds");
  requiredBoolean(preview, "isFullScreen", "component.bubble.input.isFullScreen");
  requiredBoolean(
    preview,
    "fullScreenTransition",
    "component.bubble.input.fullScreenTransition",
  );
  requiredString(
    preview,
    "fullframeOrientation",
    "component.bubble.input.fullframeOrientation",
  );
  requiredNumber(preview, "controlsElapsedMs", "component.bubble.input.controlsElapsedMs");
  requiredNumber(preview, "motionElapsedMs", "component.bubble.input.motionElapsedMs");
  requiredBoolean(preview, "showIconRow", "component.bubble.input.showIconRow");
  const iconRowBoundary = singleChildBoundary(preview, "iconRowRuntime");
  requiredRecord(
    iconRowBoundary,
    "iconRowSlot",
    "component.bubble.input.iconRowRuntime[0].iconRowSlot",
  );
  requiredRecord(
    iconRowBoundary,
    "runtimeInputs",
    "component.bubble.input.iconRowRuntime[0].runtimeInputs",
  );
}

function singleChildBoundary(
  preview: Record<string, unknown>,
  collectionKey: string,
) {
  const items = requiredObjectArray(
    preview,
    collectionKey,
    `component.bubble.input.${collectionKey}`,
  );
  if (items.length !== 1) {
    throw new Error(`component.bubble input '${collectionKey}' requires exactly one item`);
  }
  const item = items[0]!;
  requiredString(
    item,
    "id",
    `component.bubble.input.${collectionKey}[0].id`,
  );
  return item;
}

function defaultActorPreview(displayName: string) {
  return {
    id: "preview_actor",
    displayName,
    shortName: displayName,
    initials: initialsForName(displayName),
    avatar: {
      imageUri: "",
      backgroundColor: "#cfd8e3",
      textColor: "#263238",
      scale: 1,
      offsetX: 0,
      offsetY: 0,
      baseSize: 256,
    },
  };
}

function initialsForName(value: string) {
  const parts = value
    .trim()
    .split(/\s+/)
    .filter((part) => part.length > 0);
  const initials = parts.slice(0, 2).map((part) => part[0]).join("");
  return initials || "A";
}

function bubbleSurfaceForAlignment(
  surface: BubbleDesignContract["surface"],
  alignment: BubbleAlignment,
): SurfaceDesignContract {
  const side: SurfaceDesignContract["tail"]["side"] = alignment === "right" ? "right" : "left";
  return {
    ...surface,
    tail: {
      ...surface.tail,
      enabled: surface.tail.enabled && alignment !== "center",
      side,
    },
  };
}

function bubbleAlignment(value: string): BubbleAlignment {
  if (value === "left" || value === "center" || value === "right") return value;
  throw new Error(`Unsupported bubble alignment ${value}`);
}

function palettePair(
  value: Record<string, unknown>,
  key: string,
  path: string,
): BubblePalettePairContract {
  const pair = requiredStringPair(value, key, path);
  return {
    light: pair.first,
    dark: pair.second,
  };
}
