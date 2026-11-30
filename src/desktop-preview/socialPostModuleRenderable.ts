import { literalLabelPreview } from "./labelComponentResolver.js";
import { extractRootOverlays } from "./renderableRootOverlays.js";
import { placeModuleSection, sectionContentBox, sectionFlowEdge } from "./moduleSectionLayout.js";
import { iconRowComponentToRenderableAt, measureIconRowComponent } from "./iconRowComponentRenderable.js";
import type { RenderableBox, RenderableNode } from "../visual/renderable/types.js";
import { embeddedComponentConfig } from "./runtimePreviewDocumentContract.js";
import { componentClassToRenderable } from "./componentRenderableBoundary.js";
import {
  numberToken,
  previewPayloadInBox,
  previewScreenBox,
  selectedColor,
} from "./componentRenderableCommon.js";
import { parseObject } from "./componentResolverCommon.js";
import type { DesignPreviewPayload } from "./designPreviewPayload.js";
import {
  placeRenderableNode,
  scalePlacement,
  renderableVisualBounds,
  renderScale,
  translateRenderableNode,
} from "./previewGeometryHelpers.js";
import { projectMediaType } from "./projectMediaDirectorySources.js";
import type {
  SocialPostComponentSlot,
  SocialPostModuleContract,
} from "./socialPostModuleContract.js";
import { resolveSocialPostModule } from "./socialPostModuleResolver.js";
import { rowsSectionNode } from "./moduleRowSectionRenderable.js";
import { contentRowComponentToRenderable, contentRowHasRenderableContent } from "./contentRowComponentRenderable.js";
import { resolveSurfaceComponentAtSize } from "./surfaceComponentResolver.js";
import { surfaceComponentToRenderableAt } from "./surfaceComponentRenderable.js";
import { wallpaperRenderable } from "./wallpaperRenderable.js";
import { resolvedTextInputBarRuntimeConfig } from "./textInputBarComponentResolver.js";

interface SocialPostComposerLayout {
  top: number;
  keyboard?: RenderableNode;
  textInput?: RenderableNode;
}

export function socialPostModuleToRenderable(
  payload: DesignPreviewPayload,
): RenderableNode {
  const contract = resolveSocialPostModule(payload);
  const screen = previewScreenBox(payload);
  const componentBaseConfigs = parseObject(payload.componentBaseConfigsJson);
  const statusReference = payload.themeStatusBarVariantReference?.trim() ?? "";
  const navigationReference = payload.themeNavigationBarVariantReference?.trim() ?? "";
  const status = contract.showStatusBar && statusReference
    ? componentNode(payload, componentBaseConfigs, "status_bar", {
        variantReference: statusReference,
        overrides: {},
      }, {})
    : undefined;
  const navigation = contract.showNavigationBar && navigationReference
    ? componentNode(payload, componentBaseConfigs, "navigation_bar", {
        variantReference: navigationReference,
        overrides: {},
      }, {})
    : undefined;
  const contentY = screen.y + (status?.box?.height ?? 0);
  const contentBottom = screen.y + screen.height - (navigation?.box?.height ?? 0);
  const sectionBounds = { ...screen, y: contentY, height: Math.max(1, contentBottom - contentY) };
  const header = contract.showHeader
      ? placeModuleSection(payload, contract.headerLayout, sectionBounds, rowsSectionNode(payload, componentBaseConfigs, {
        ownerId: "module.core.socialPost",
        section: "header",
        rows: contract.rows,
        rowGapToken: contract.rowGapToken,
        height: contract.headerHeight,
        renderSurface: (box) => sectionSurfaceNode(
          payload,
          componentBaseConfigs,
          contract.headerSurfaceSlot,
          "module.core.socialPost.headerSurfaceSlot",
          box,
        ),
        edge: "top",
        contentEdge: contentY,
        horizontalInset: sectionContentBox(payload, contract.headerLayout, sectionBounds).x - screen.x,
        bleedToScreenEdge: contract.headerLayout.mode === "stack",
        rowHasContent: contentRowHasRenderableContent,
        renderRow: contentRowComponentToRenderable,
      }))
    : undefined;
  const bodyTop = sectionFlowEdge(contract.headerLayout, header, "top", contentY);
  const footer = contract.showFooter ? placeModuleSection(payload, contract.footerLayout, sectionBounds, rowsSectionNode(payload, componentBaseConfigs, {
    ownerId: "module.core.socialPost",
    section: "footer",
    rows: contract.footerRows,
    rowGapToken: contract.footerRowGapToken,
    height: contract.footerHeight,
    renderSurface: (box) => sectionSurfaceNode(
      payload,
      componentBaseConfigs,
      contract.footerSurfaceSlot,
      "module.core.socialPost.footerSurfaceSlot",
      box,
    ),
    edge: "bottom",
    contentEdge: contentBottom,
    horizontalInset: sectionContentBox(payload, contract.footerLayout, sectionBounds).x - screen.x,
    bleedToScreenEdge: contract.footerLayout.mode === "stack",
    rowHasContent: contentRowHasRenderableContent,
    renderRow: contentRowComponentToRenderable,
  })) : undefined;
  const composer = composerLayoutNode(
    payload,
    componentBaseConfigs,
    contract,
    sectionBounds,
  );
  const bodyBottom = Math.min(composer.top, sectionFlowEdge(contract.footerLayout, footer, "bottom", contentBottom));
  const scale = renderScale(payload);
  const bodyHeight = Math.max(0, bodyBottom - bodyTop);
  const minimumMessageHeight = Math.min(
    bodyHeight,
    contract.message.show && contract.messageLayout.mode === "stack" ? contract.messageMinHeight * scale : 0,
  );
  const actionsSize = measureIconRowComponent(payload, contract.actions);
  const actionsFlowHeight = contract.showActions && contract.actionsLayout.mode === "stack" ? actionsSize.height : 0;
  const sectionCapacity = Math.max(0, bodyHeight - minimumMessageHeight - actionsFlowHeight);
  const galleryInFlow = contract.showGallery && contract.galleryLayout.mode === "stack";
  const mediaChrome = contract.showMedia
    ? mediaSectionNode(
        payload,
        componentBaseConfigs,
        contract,
        bodyTop,
        1,
      )
    : undefined;
  const mediaChromeHeight = Math.max(0, (mediaChrome?.section.box?.height ?? 0) - scale);
  const provisionalGallery = galleryInFlow
    ? gallerySectionNode(
        payload,
        componentBaseConfigs,
        contract,
        bodyTop,
        bodyTop + Math.max(1, sectionCapacity),
      )
    : undefined;
  const galleryRequiredHeight = provisionalGallery?.box?.height ?? 0;
  const mediaHeightLimit = galleryInFlow
    ? contract.galleryMode === "carousel"
      ? Math.max(0, sectionCapacity - galleryRequiredHeight)
      : Math.max(0, sectionCapacity - 1)
    : sectionCapacity;
  const availableMediaContentHeight = Math.max(
    1,
    (mediaHeightLimit - mediaChromeHeight) / scale,
  );
  const media = contract.showMedia
    ? mediaSectionNode(
        payload,
        componentBaseConfigs,
        contract,
        contract.mediaHeightMode === "screen" ? screen.y : bodyTop,
        contract.mediaHeightMode === "screen" ? screen.height / scale : contract.mediaHeightMode === "fill"
          ? availableMediaContentHeight
          : Math.min(contract.mediaHeight, availableMediaContentHeight),
      )
    : undefined;
  const galleryTop = contract.mediaHeightMode !== "screen" && media?.section.box ? media.section.box.y + media.section.box.height : bodyTop;
  const finalGalleryHeight = contract.galleryMode === "carousel"
    ? galleryRequiredHeight
    : Math.max(1, sectionCapacity - (contract.mediaHeightMode === "screen" ? 0 : media?.section.box?.height ?? 0));
  const gallery = contract.showGallery
    ? placeModuleSection(payload, contract.galleryLayout, sectionBounds, gallerySectionNode(
        previewPayloadInBox(payload, sectionContentBox(payload, contract.galleryLayout, sectionBounds)),
        componentBaseConfigs,
        contract,
        galleryTop,
        galleryTop + (galleryInFlow ? Math.max(1, finalGalleryHeight) : contract.galleryFloatHeight * scale),
      ))
    : undefined;
  const actionsTop = sectionFlowEdge(contract.galleryLayout, gallery, "top", galleryTop);
  const actions = contract.showActions
    ? placeModuleSection(payload, contract.actionsLayout, sectionBounds, iconRowComponentToRenderableAt(payload, contract.actions, {
        x: screen.x + (screen.width - actionsSize.width) / 2, y: actionsTop,
        width: actionsSize.width, height: actionsSize.height,
      }))
    : undefined;
  const messageTop = sectionFlowEdge(contract.actionsLayout, actions, "top", actionsTop);
  const message = contract.message.show
    ? placeModuleSection(payload, contract.messageLayout, sectionBounds, messageSectionNode(
        previewPayloadInBox(payload, sectionContentBox(payload, contract.messageLayout, sectionBounds)),
        componentBaseConfigs,
        contract,
        messageTop,
        contract.messageLayout.mode === "float" ? messageTop + contract.messageMinHeight * scale : bodyBottom,
      ))
    : undefined;
  const backgroundNode = contract.useAppWallpaper
    ? wallpaperRenderable(payload, screen) ?? background(payload)
    : background(payload);
  const children: RenderableNode[] = [backgroundNode];
  if (media && contract.showMediaLabel) {
    const label = componentNode(payload, componentBaseConfigs, "label", contract.mediaLabelSlot,
      literalLabelPreview(contract.mediaLabelText));
    const layers = extractRootOverlays(media.section);
    children.push(layers.node, ...layers.overlays.map(layer => withZIndex(layer, 0)),
      placeRenderableNode(label, media.anchor, scalePlacement(contract.mediaLabelPlacement, scale)));
  } else if (media) {
    children.push(media.section);
  }
  const emitter = contract.showReactionEmitter
    ? placeRenderableNode(
        componentNode(payload, componentBaseConfigs, "reactionEmitter", contract.reactionEmitterSlot,
          {
            catalog: contract.reactionCatalog, showEmoticons: contract.showReactionEmitter,
            startFrame: contract.emitterStartFrame, frequencyFrames: contract.emitterFrequencyFrames,
          }, undefined, screen),
        screen, scalePlacement(contract.reactionEmitterPlacement, scale),
      )
    : undefined;
  const overlays = emitter ? [gallery, emitter, header] : [header, gallery];
  for (const layer of overlays) {
    if (layer) children.push(layer);
  }
  if (message) children.push(message);
  if (actions) children.push(actions);
  if (footer) children.push(footer);
  if (composer.textInput) children.push(withZIndex(composer.textInput, 40));
  if (composer.keyboard) children.push(withZIndex(composer.keyboard, 50));
  if (status) children.push(withZIndex(status, 20));
  if (navigation) children.push(withZIndex(navigation, 30));
  return {
    id: contract.id,
    type: "group",
    frame: 0,
    box: screen,
    style: { overflow: "hidden" },
    children,
  };
}

function messageSectionNode(
  payload: DesignPreviewPayload,
  componentBaseConfigs: Record<string, unknown>,
  contract: SocialPostModuleContract,
  y: number,
  bottom: number,
): RenderableNode {
  const screen = previewScreenBox(payload);
  const scale = renderScale(payload);
  const message = contract.message;
  const [horizontalPadding, verticalPadding] = spacingPair(payload, message.padding);
  const separatorHeight = message.showSeparator ? Math.max(1, scale) : 0;
  const separatorY = Math.max(y, bottom - separatorHeight);
  const innerWidth = Math.max(1, screen.width - horizontalPadding * 2);
  const innerWidthDesign = innerWidth / scale;
  const contentBottom = Math.max(y, separatorY - verticalPadding);
  const bubbleY = y + verticalPadding;
  const bubbleHeight = Math.max(1, contentBottom - bubbleY);
  const bubbleBox = {
    x: screen.x + horizontalPadding,
    y: bubbleY,
    width: innerWidth,
    height: bubbleHeight,
  };
  const bubble = message.bubbleVisible
    ? componentNode(
        previewPayloadInBox(payload, bubbleBox),
        componentBaseConfigs,
        "bubble",
        message.bubbleSlot,
        {
          ...message.bubbleInputs,
          sampleText: message.text,
          maxWidth: 100,
          size: `${innerWidthDesign}|${bubbleHeight / scale}`,
          writeOnTrigger: message.bubbleWriteOnTrigger,
          writeOnFrame: message.writeOnFrame,
          writeOnDurationFrames: message.writeOnDurationFrames,
          keepCursorAfterWrite: false,
        },
      )
    : undefined;
  const children: RenderableNode[] = [];
  if (bubble) children.push(bubble);
  if (message.showSeparator) {
    children.push({
      id: "module.core.socialPost.message.separator",
      type: "surface",
      frame: 0,
      box: {
        x: screen.x,
        y: separatorY,
        width: screen.width,
        height: separatorHeight,
      },
      style: { background: selectedColor(payload, "theme.colors.divider") },
    });
  }
  return {
    id: "module.core.socialPost.message",
    type: "group",
    frame: 0,
    box: {
      x: screen.x,
      y,
      width: screen.width,
      height: Math.max(0, bottom - y),
    },
    style: { overflow: "hidden" },
    children,
  };
}

function composerLayoutNode(
  payload: DesignPreviewPayload,
  componentBaseConfigs: Record<string, unknown>,
  contract: SocialPostModuleContract,
  bounds: RenderableBox,
): SocialPostComposerLayout {
  const screen = previewScreenBox(payload);
  const scale = renderScale(payload);
  const message = contract.message;
  const [horizontalPadding] = spacingPair(payload, message.padding);
  const innerWidth = Math.max(1, screen.width - horizontalPadding * 2);
  const innerWidthDesign = innerWidth / scale;
  const bottom = bounds.y + bounds.height;
  const keyboard = message.keyboardVisible
    ? componentNode(
        payload,
        componentBaseConfigs,
        "keyboard",
        message.keyboardSlot,
        {
          text: message.visibleText,
          currentCharacter: message.currentCharacter,
          trigger: message.currentCharacter > 0,
          motionElapsedMs: message.writeOnFrame / Math.max(1, payload.frameRate) * 1000,
        },
      )
    : undefined;
  const keyboardNode = keyboard?.box
    ? placeModuleSection(payload, contract.keyboardLayout, bounds, translateRenderableNode(keyboard, {
        x: screen.x - keyboard.box.x,
        y: bottom - keyboard.box.height - keyboard.box.y,
      }))
    : keyboard;
  const keyboardTop = sectionFlowEdge(contract.keyboardLayout, keyboardNode, "bottom", bottom);
  const textInputConfig = message.textInputVisible
    ? resolvedTextInputBarRuntimeConfig(
        payload,
        componentBaseConfigs,
        message.textInputBarSlot,
        message.visibleText,
        innerWidthDesign,
        "module.core.socialPost.messageTextInputBarSlot",
      )
    : undefined;
  const textInput = message.textInputVisible
    ? componentNode(
        previewPayloadInBox(payload, {
          x: screen.x + horizontalPadding,
          y: screen.y,
          width: innerWidth,
          height: Math.max(1, keyboardTop - screen.y),
        }),
        componentBaseConfigs,
        "textInputBar",
        message.textInputBarSlot,
        { availableWidth: innerWidthDesign },
        textInputConfig,
      )
    : undefined;
  const textInputNode = textInput?.box
    ? placeModuleSection(payload, contract.textInputLayout, bounds, translateRenderableNode(textInput, {
        x: screen.x + horizontalPadding - textInput.box.x,
        y: keyboardTop - textInput.box.height - textInput.box.y,
      }))
    : textInput;
  return {
    top: sectionFlowEdge(contract.textInputLayout, textInputNode, "bottom", keyboardTop),
    keyboard: keyboardNode,
    textInput: textInputNode,
  };
}

function gallerySectionNode(
  payload: DesignPreviewPayload,
  componentBaseConfigs: Record<string, unknown>,
  contract: SocialPostModuleContract,
  y: number,
  bottom: number,
): RenderableNode {
  const screen = previewScreenBox(payload);
  const scale = renderScale(payload);
  const separatorHeight = contract.showGallerySeparator ? Math.max(1, scale) : 0;
  const box = {
    x: screen.x,
    y,
    width: screen.width,
    height: Math.max(1, bottom - y - separatorHeight),
  };
  const gallery = componentNode(
    previewPayloadInBox(payload, box),
    componentBaseConfigs,
    "gallery",
    contract.gallerySlot,
    {
      mediaDirectory: contract.galleryDirectory,
      mediaVisible: contract.galleryMediaVisible,
      mediaCutout: contract.galleryMediaCutout,
      viewportSize: `${box.width / scale}|${box.height / scale}`,
      selectedIndex: contract.gallerySelectedIndex,
      scrollRow: contract.galleryScrollRow,
    },
  );
  const galleryBox = gallery.box ?? box;
  const children: RenderableNode[] = [gallery];
  if (contract.showGallerySeparator) {
    children.push({
      id: "module.core.socialPost.gallery.separator",
      type: "surface",
      frame: 0,
      box: {
        x: screen.x,
        y: galleryBox.y + galleryBox.height,
        width: screen.width,
        height: separatorHeight,
      },
      style: { background: selectedColor(payload, "theme.colors.divider") },
    });
  }
  return {
    id: "module.core.socialPost.gallery",
    type: "group",
    frame: 0,
    box: {
      x: galleryBox.x,
      y: galleryBox.y,
      width: galleryBox.width,
      height: galleryBox.height + separatorHeight,
    },
    style: { overflow: "visible" },
    children,
  };
}

function mediaSectionNode(
  payload: DesignPreviewPayload,
  componentBaseConfigs: Record<string, unknown>,
  contract: SocialPostModuleContract,
  y: number,
  mediaHeightDesign: number,
) {
  const screen = previewScreenBox(payload);
  const scale = renderScale(payload);
  const [horizontalPadding, verticalPadding] = contract.mediaHeightMode === "screen" ? [0, 0] : spacingPair(payload, contract.mediaPadding);
  const mediaHeight = mediaHeightDesign * scale;
  const mediaBox = {
    x: screen.x + horizontalPadding,
    y: y + verticalPadding,
    width: Math.max(1, screen.width - horizontalPadding * 2),
    height: mediaHeight,
  };
  const pages = [{ index: 0, sourceUri: contract.mediaSource }];
  const activeIndex = 0;
  let anchor = mediaBox;
  const mediaPages = pages.map(({ index, sourceUri }) => {
    const isActive = index === activeIndex;
    const isVideo = projectMediaType(sourceUri) === "video";
    const pageBox = {
      ...mediaBox,
      x: mediaBox.x + index * mediaBox.width,
    };
    const media = componentNode(
      payload,
      componentBaseConfigs,
      "media",
      contract.mediaSlot,
      {
        ...contract.mediaInputs,
        mediaSource: sourceUri,
        mediaType: projectMediaType(sourceUri),
        mediaVisible: contract.mediaVisible,
        mediaCutout: contract.mediaCutout,
        mediaScale: contract.mediaScale,
        mediaOffset: contract.mediaOffset,
        isPlaying: isActive && isVideo ? contract.mediaIsPlaying : false,
        currentTimeSeconds: isActive && isVideo ? contract.mediaCurrentTimeSeconds : 0,
        durationSeconds: isActive && isVideo ? contract.mediaDurationSeconds : 0,
        isFullScreen: isActive ? contract.mediaIsFullScreen : false,
        fullScreenTransition: isActive ? contract.mediaFullScreenTransition : false,
        controlsElapsedMs: isActive && isVideo
          ? contract.mediaCurrentTimeSeconds * 1000
          : 0,
        motionElapsedMs: isActive ? contract.mediaMotionElapsedMs : 0,
        viewportSize: `${mediaBox.width / scale}|${mediaHeightDesign}`,
      },
      undefined,
      pageBox,
    );
    if (isActive && media.box) anchor = media.box;
    return {
      id: `module.core.socialPost.media.page.${index}`,
      type: "group" as const,
      frame: 0,
      box: pageBox,
      style: { overflow: "visible" as const },
      children: [media],
    };
  });
  const visualOverflow = mediaPages.reduce(
    (maximum, page) => {
      const pageBox = page.box!;
      const visual = renderableVisualBounds(page);
      return {
        left: Math.max(maximum.left, pageBox.x - visual.x),
        top: Math.max(maximum.top, pageBox.y - visual.y),
        right: Math.max(
          maximum.right,
          visual.x + visual.width - pageBox.x - pageBox.width,
        ),
        bottom: Math.max(
          maximum.bottom,
          visual.y + visual.height - pageBox.y - pageBox.height,
        ),
      };
    },
    { left: 0, top: 0, right: 0, bottom: 0 },
  );
  const mediaViewportBox = {
    x: mediaBox.x - visualOverflow.left,
    y: mediaBox.y - visualOverflow.top,
    width: mediaBox.width + visualOverflow.left + visualOverflow.right,
    height: mediaBox.height + visualOverflow.top + visualOverflow.bottom,
  };
  const mediaViewport: RenderableNode = {
    id: "module.core.socialPost.media.viewport",
    type: "group",
    frame: 0,
    box: mediaViewportBox,
    style: { overflow: "hidden" },
    children: mediaPages,
  };
  const separatorHeight = contract.showMediaSeparator ? Math.max(1, scale) : 0;
  const separatorY = mediaBox.y + mediaBox.height + verticalPadding;
  const children: RenderableNode[] = [mediaViewport];
  if (contract.showMediaSeparator) {
    children.push({
      id: "module.core.socialPost.media.separator",
      type: "surface",
      frame: 0,
      box: {
        x: screen.x,
        y: separatorY,
        width: screen.width,
        height: separatorHeight,
      },
      style: { background: selectedColor(payload, "theme.colors.divider") },
    });
  }
  const section: RenderableNode = {
    id: "module.core.socialPost.media",
    type: "group",
    frame: 0,
    box: {
      x: screen.x,
      y,
      width: screen.width,
      height: verticalPadding + mediaBox.height + verticalPadding + separatorHeight,
    },
    style: { overflow: "visible" },
    children,
  };
  return { section, anchor };
}

function componentNode(
  payload: DesignPreviewPayload,
  componentBaseConfigs: Record<string, unknown>,
  componentType: string,
  slot: SocialPostComponentSlot,
  inputs: Record<string, unknown>,
  resolvedConfig?: Record<string, unknown>,
  assignedBox?: RenderableBox,
) {
  return componentClassToRenderable({
    ...payload,
    componentType,
    configJson: JSON.stringify(resolvedConfig ?? embeddedComponentConfig(
      componentBaseConfigs,
      slot,
      componentType,
      `module.core.socialPost.${componentType}`,
    )),
    designPreviewJson: JSON.stringify(inputs),
  }, assignedBox);
}

function sectionSurfaceNode(
  payload: DesignPreviewPayload,
  componentBaseConfigs: Record<string, unknown>,
  slot: SocialPostComponentSlot,
  owner: string,
  box: RenderableBox,
) {
  const scale = renderScale(payload);
  const surface = resolveSurfaceComponentAtSize(
    embeddedComponentConfig(componentBaseConfigs, slot, "surface", owner),
    { width: box.width / scale, height: box.height / scale },
    owner,
  );
  return surfaceComponentToRenderableAt(payload, surface, box);
}

function spacingPair(payload: DesignPreviewPayload, value: string) {
  const [leftToken = "theme.spacing.none", rightToken = leftToken] = value.split("|");
  const scale = renderScale(payload);
  return [
    numberToken(payload, leftToken) * scale,
    numberToken(payload, rightToken) * scale,
  ] as const;
}

function background(payload: DesignPreviewPayload): RenderableNode {
  return {
    id: "module.core.socialPost.background",
    type: "surface",
    frame: 0,
    box: previewScreenBox(payload),
    style: { background: selectedColor(payload, "theme.colors.background") },
    metadata: { paintRole: "moduleBackground" },
  };
}

function withZIndex(node: RenderableNode, zIndex: number): RenderableNode {
  return { ...node, style: { ...node.style, zIndex } };
}
