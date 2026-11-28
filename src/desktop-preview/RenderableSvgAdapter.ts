import { RenderableNodeSchema } from "../visual/renderable/schema.js";
import { fileURLToPath } from "node:url";
import * as fontkit from "fontkit";
import type {
  RenderableBox,
  RenderableFontFace,
  RenderableNode,
  RenderableOpacityMask,
} from "../visual/renderable/types.js";
import { numberValue, stringValue } from "./previewValueHelpers.js";
import { textGraphemes } from "./previewTextRevealHelpers.js";
import { emojiRasterDataUri } from "./previewAssetResolver.js";
import { renderableImagePaintBox } from "./renderableImagePlacement.js";
import { compositeRenderableCutouts } from "./renderableCutoutCompositor.js";

/**
 * Serializes an already-resolved paint tree to SVG.
 *
 * This adapter intentionally knows only the shared RenderableNode primitives.
 * Component identity and embedding remain represented by the existing node
 * hierarchy and stable node ids; no component contract enters this layer.
 */
export interface SvgExportOptions {
  target?: "web" | "affinity";
}

interface SvgRenderContext {
  target: "web" | "affinity";
  fontFaces: RenderableFontFace[];
  ids: Map<string, number>;
}

type OutlineFont = {
  unitsPerEm: number;
  layout: (text: string) => {
    advanceWidth: number;
    glyphs: Array<{ path: { toSVG: () => string } }>;
    positions: Array<{ xAdvance: number }>;
  };
};
const outlinedFontCache = new Map<string, OutlineFont>();

export function renderableToSvg(tree: RenderableNode, options: SvgExportOptions = {}): string {
  const root = compositeRenderableCutouts(RenderableNodeSchema.parse(tree));
  const canvas = requiredBox(root);
  const context: SvgRenderContext = { target: options.target ?? "web", fontFaces: root.metadata?.fontFaces ?? [], ids: new Map() };
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<svg xmlns="http://www.w3.org/2000/svg" width="${number(canvas.width)}" height="${number(canvas.height)}" viewBox="${number(canvas.x)} ${number(canvas.y)} ${number(canvas.width)} ${number(canvas.height)}">`,
    context.target === "web" ? fontFaceDefinitions(root) : "",
    renderNode(root, context),
    "</svg>",
  ].filter(Boolean).join("\n");
}

function renderNode(node: RenderableNode, context: SvgRenderContext): string {
  const svgId = nextSvgId(node.id, context);
  const attributes = groupAttributes(node, svgId);
  const content = primitiveMarkup(node, context, svgId);
  const children = (node.children ?? []).map((child) => renderNode(child, context)).join("\n");
  const clippedChildren = clipChildrenMarkup(node, svgId, children);
  const paint = `${content}${clippedChildren ? `\n${clippedChildren}` : ""}`;
  const masked = opacityMaskMarkup(node, svgId, paint);
  return `<g ${attributes}>${shadowMarkup(node, svgId, masked)}</g>`;
}

function shadowMarkup(node: RenderableNode, svgId: string, paint: string) {
  // RenderableNodeSchema has validated the resolved shadow at the export boundary.
  const value = (node.style?.alphaShadow ?? node.style?.textShadow) as
    { offsetX: number; offsetY: number; blur: number; color: string } | undefined;
  if (!value || !node.box) return paint;
  const { x, y, width, height } = node.box;
  const padding = 2 * value.blur + Math.max(Math.abs(value.offsetX), Math.abs(value.offsetY));
  const id = `shadow-${safeId(svgId)}`;
  const region = attributes({ id, filterUnits: "userSpaceOnUse", x: x - padding, y: y - padding,
    width: width + 2 * padding, height: height + 2 * padding, "color-interpolation-filters": "sRGB" });
  const effect = attributes({ dx: value.offsetX, dy: value.offsetY, stdDeviation: value.blur / 2, "flood-color": value.color });
  return `<defs><filter ${region}><feDropShadow ${effect}/></filter></defs><g filter="url(#${id})">${paint}</g>`;
}

function opacityMaskMarkup(node: RenderableNode, svgId: string, paint: string) {
  if (node.style?.compositeMaskImage && node.box) {
    const b = node.box;
    const id = `composite-${safeId(svgId)}`;
    return `<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="${b.x}" y="${b.y}" width="${b.width}" height="${b.height}" style="mask-type:alpha"><image ${attributes({ ...b, href: String(node.style.compositeMaskImage) })}/></mask></defs><g mask="url(#${id})">${paint}</g>`;
  }
  const value = node.style?.opacityMask;
  if (!value || typeof value !== "object" || Array.isArray(value)) return paint;
  const mask = value as unknown as RenderableOpacityMask;
  const box = node.box;
  if (!box) return paint;
  const gradientId = `opacity-gradient-${safeId(svgId)}`;
  const maskId = `opacity-mask-${safeId(svgId)}`;
  const gradientAxis = mask.axis === "horizontal"
    ? `x1="${number(mask.start)}" y1="0" x2="${number(mask.end)}" y2="0"`
    : `x1="0" y1="${number(mask.start)}" x2="0" y2="${number(mask.end)}"`;
  return `<defs><linearGradient id="${gradientId}" ${gradientAxis} gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="white" stop-opacity="${number(mask.beforeOpacity)}"/><stop offset="1" stop-color="white" stop-opacity="${number(mask.afterOpacity)}"/></linearGradient><mask id="${maskId}" maskUnits="userSpaceOnUse" x="${number(box.x)}" y="${number(box.y)}" width="${number(box.width)}" height="${number(box.height)}"><rect ${attributes({ x: box.x, y: box.y, width: box.width, height: box.height, fill: `url(#${gradientId})` })}/></mask></defs><g mask="url(#${maskId})">${paint}</g>`;
}

function clipChildrenMarkup(node: RenderableNode, svgId: string, children: string) {
  if (!children) return "";
  const box = node.box;
  if (!box || stringValue(node.style?.overflow, "") !== "hidden") return children;
  const radius = Math.max(0, finite(node.style?.borderRadius ?? node.style?.cornerRadius) ?? 0);
  const clipId = `clip-${safeId(svgId)}`;
  return `<defs><clipPath id="${clipId}"><rect ${attributes({ x: box.x, y: box.y, width: box.width, height: box.height, rx: radius, ry: radius })}/></clipPath></defs><g clip-path="url(#${clipId})">${children}</g>`;
}

function groupAttributes(node: RenderableNode, svgId: string): string {
  const opacity = finite(node.transform?.opacity) ?? finite(node.style?.opacity);
  return attributes({
    id: svgId,
    "data-renderable-id": node.id,
    "data-renderable-type": node.type,
    opacity,
    transform: transformMarkup(node),
  });
}

function primitiveMarkup(node: RenderableNode, context: SvgRenderContext, svgId: string): string {
  if (node.type === "group") return "";
  if (node.type === "surface") return surfaceMarkup(node);
  if (node.type === "text") return context.target === "affinity" ? outlinedTextMarkup(node, context.fontFaces) : textMarkup(node);
  if (node.type === "image") return imageMarkup(node, context.target);
  if (node.type === "path") return pathMarkup(node);
  return iconMarkup(node, context.target, svgId);
}

function surfaceMarkup(node: RenderableNode): string {
  const box = node.box;
  if (!box) return "";
  const style = node.style ?? {};
  const borderWidth = Math.max(0, finite(style.borderWidth) ?? 0);
  const halfBorder = Math.min(borderWidth / 2, box.width / 2, box.height / 2);
  const radius = Math.max(0, (finite(style.borderRadius ?? style.cornerRadius) ?? 0) - halfBorder);
  return `<rect ${attributes({
    x: box.x + halfBorder,
    y: box.y + halfBorder,
    width: Math.max(0, box.width - halfBorder * 2),
    height: Math.max(0, box.height - halfBorder * 2),
    rx: radius,
    ry: radius,
    fill: color(style.background ?? style.backgroundColor) ?? "none",
    stroke: color(style.borderColor),
    "stroke-width": borderWidth,
  })}/>`;
}

function textMarkup(node: RenderableNode): string {
  const box = node.box;
  if (!box || node.text === undefined) return "";
  const style = node.style ?? {};
  const fontSize = finite(style.fontSize) ?? 16;
  const lineHeight = finite(style.lineHeight) ?? fontSize * 1.2;
  const textAlign = stringValue(style.textAlign, "left");
  const x = textAlign === "center" ? box.x + box.width / 2 : textAlign === "right" ? box.x + box.width : box.x;
  const anchor = textAlign === "center" ? "middle" : textAlign === "right" ? "end" : "start";
  const lines = node.text.split(/\r?\n/);
  const tspans = lines.map((line, index) =>
    `<tspan x="${number(x)}" dy="${index === 0 ? 0 : number(lineHeight)}">${escapeText(line)}</tspan>`,
  ).join("");
  return `<text ${attributes({
    x,
    y: box.y + fontSize,
    fill: color(style.textColor ?? style.color ?? style.foreground) ?? "currentColor",
    "font-family": stringValue(style.fontFamily, "sans-serif"),
    "font-size": fontSize,
    "font-style": stringValue(style.fontStyle, ""),
    "font-weight": style.fontWeight === undefined ? undefined : String(style.fontWeight),
    "text-anchor": anchor,
    "xml:space": "preserve",
  })}>${tspans}</text>`;
}

function outlinedTextMarkup(node: RenderableNode, fontFaces: RenderableFontFace[]): string {
  const box = node.box;
  if (!box || node.text === undefined) return "";
  const style = node.style ?? {};
  const fontSize = finite(style.fontSize) ?? 16;
  const font = outlineFont(style.fontFamily, fontFaces);
  if (!font) return textMarkup(node);
  const scale = fontSize / Math.max(1, font.unitsPerEm);
  const runs = textGraphemes(node.text).map((grapheme) => ({ grapheme, run: font.layout(grapheme) }));
  const advance = runs.reduce((total, item) => total + item.run.advanceWidth * scale, 0);
  const textAlign = stringValue(style.textAlign, "left");
  const left = textAlign === "center" ? box.x + (box.width - advance) / 2 : textAlign === "right" ? box.x + box.width - advance : box.x;
  let cursor = 0;
  const paths = runs.map(({ grapheme, run }) => {
    const x = left + cursor * scale;
    const isEmoji = /\p{Extended_Pictographic}/u.test(grapheme);
    const outlined = !isEmoji && run.glyphs.every((glyph) => glyph.path.toSVG().length > 0);
    const markup = outlined
      ? run.glyphs.map((glyph, index) => {
        const position = run.positions[index];
        const d = glyph.path.toSVG();
        const transform = `translate(${number(left + cursor * scale)} ${number(box.y + fontSize)}) scale(${number(scale)} ${number(-scale)})`;
        cursor += position?.xAdvance ?? 0;
        return `<g transform="${transform}"><path d="${escapeAttribute(d)}"/></g>`;
      }).join("")
      : isEmoji ? emojiMarkup(grapheme, x, box.y, fontSize) : "";
    if (!outlined) cursor += isEmoji
      ? emojiRasterDataUri(grapheme, fontSize).width / scale
      : run.advanceWidth;
    return markup;
  }).join("");
  return `<g ${attributes({ fill: color(style.textColor ?? style.color ?? style.foreground) ?? "currentColor" })}>${paths}</g>`;
}

function emojiMarkup(grapheme: string, x: number, y: number, fontSize: number) {
  const emoji = emojiRasterDataUri(grapheme, fontSize);
  return `<image ${attributes({ x, y, width: emoji.width, height: emoji.height, href: emoji.uri, preserveAspectRatio: "xMinYMin meet" })}/>`;
}

function outlineFont(fontFamilyValue: unknown, fontFaces: RenderableFontFace[]) {
  const family = stringValue(fontFamilyValue, "").match(/MockupsFont_[A-Za-z0-9_]+/)?.[0] ?? "";
  const face = fontFaces.find((candidate) => candidate.family === family && candidate.style !== "italic")
    ?? fontFaces.find((candidate) => candidate.family === family);
  if (!face?.uri.startsWith("file:")) return undefined;
  const filePath = fileURLToPath(face.uri);
  const cached = outlinedFontCache.get(filePath);
  if (cached) return cached;
  const opened = fontkit.openSync(filePath) as unknown as OutlineFont;
  outlinedFontCache.set(filePath, opened);
  return opened;
}

function imageMarkup(node: RenderableNode, target: "web" | "affinity"): string {
  const box = node.box;
  const uri = node.asset?.uri;
  if (!box || !uri) return "";
  const customPlacement = node.metadata?.imageScale !== undefined || node.metadata?.imageOffsetX !== undefined || node.metadata?.imageOffsetY !== undefined;
  const paintBox = customPlacement ? renderableImagePaintBox(node) ?? box : box;
  if (target === "affinity" && /^data:image\/svg\+xml/i.test(uri)) {
    return inlineSvgImageMarkup(
      paintBox,
      uri,
      customPlacement ? "none" : stringValue(node.style?.objectFit, "cover") === "contain"
        ? "xMidYMid meet"
        : "xMidYMid slice",
    );
  }
  return `<image ${attributes({
    ...paintBox,
    href: uri,
    preserveAspectRatio: customPlacement
      ? "none"
      : stringValue(node.style?.objectFit, "cover") === "contain"
        ? "xMidYMid meet"
        : "xMidYMid slice",
  })}/>`;
}

function inlineSvgImageMarkup(box: RenderableBox, uri: string, preserveAspectRatio: string) {
  const svg = dataSvgMarkup(uri);
  const viewBox = svg.match(/<svg\b[^>]*\bviewBox=["']([^"']+)["']/i)?.[1] ?? `0 0 ${box.width} ${box.height}`;
  const body = svg.match(/<svg\b[^>]*>([\s\S]*)<\/svg>/i)?.[1] ?? "";
  if (!body) return `<image ${attributes({ ...box, href: uri, preserveAspectRatio })}/>`;
  return `<svg ${attributes({ ...box, viewBox, preserveAspectRatio })}>${body}</svg>`;
}

function pathMarkup(node: RenderableNode): string {
  const box = node.box;
  const pathData = stringValue(node.style?.pathData, "");
  if (!box || !pathData) return "";
  return `<svg ${attributes({
    x: box.x,
    y: box.y,
    width: box.width,
    height: box.height,
    viewBox: stringValue(node.style?.viewBox, "0 0 100 100"),
    preserveAspectRatio: stringValue(node.style?.preserveAspectRatio, "none"),
  })}><path ${attributes({
    d: pathData,
    fill: color(node.style?.fill) ?? "currentColor",
    stroke: color(node.style?.stroke),
    "stroke-width": finite(node.style?.strokeWidth),
    "stroke-linecap": stringValue(node.style?.strokeLinecap, ""),
    "stroke-linejoin": stringValue(node.style?.strokeLinejoin, ""),
    "vector-effect": stringValue(node.style?.vectorEffect, ""),
  })}/></svg>`;
}

function iconMarkup(node: RenderableNode, target: "web" | "affinity", svgId: string): string {
  const box = node.box;
  const maskImage = stringValue(node.style?.maskImage ?? node.style?.WebkitMaskImage, "");
  if (!box || !maskImage) return "";
  const uri = maskImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1] ?? "";
  if (!uri) return "";
  if (target === "affinity") return inlineSvgIconMarkup(box, uri, color(node.style?.color) ?? "currentColor");
  const maskId = `mask-${safeId(svgId)}`;
  return `<defs><mask id="${maskId}" style="mask-type:alpha"><image ${attributes({ x: box.x, y: box.y, width: box.width, height: box.height, href: uri, preserveAspectRatio: "xMidYMid meet" })}/></mask></defs><rect ${attributes({ x: box.x, y: box.y, width: box.width, height: box.height, fill: color(node.style?.color) ?? "currentColor", mask: `url(#${maskId})` })}/>`;
}

function nextSvgId(renderableId: string, context: SvgRenderContext) {
  const count = (context.ids.get(renderableId) ?? 0) + 1;
  context.ids.set(renderableId, count);
  return count === 1 ? renderableId : `${renderableId}--${count}`;
}

function inlineSvgIconMarkup(box: RenderableBox, uri: string, fill: string) {
  const svg = dataSvgMarkup(uri);
  const viewBox = svg.match(/<svg\b[^>]*\bviewBox=["']([^"']+)["']/i)?.[1] ?? "0 0 24 24";
  const body = svg.match(/<svg\b[^>]*>([\s\S]*)<\/svg>/i)?.[1] ?? "";
  if (!body) return `<image ${attributes({ x: box.x, y: box.y, width: box.width, height: box.height, href: uri, preserveAspectRatio: "xMidYMid meet" })}/>`;
  return `<svg ${attributes({ x: box.x, y: box.y, width: box.width, height: box.height, viewBox, preserveAspectRatio: "xMidYMid meet", color: fill, fill })}>${body}</svg>`;
}

function dataSvgMarkup(uri: string) {
  const base64 = uri.match(/^data:image\/svg\+xml;base64,(.*)$/i)?.[1];
  if (base64) return Buffer.from(base64, "base64").toString("utf8");
  const encoded = uri.match(/^data:image\/svg\+xml(?:;charset=[^,]+)?,(.*)$/i)?.[1];
  return encoded ? decodeURIComponent(encoded) : "";
}

function fontFaceDefinitions(tree: RenderableNode): string {
  const fontFaces = tree.metadata?.fontFaces ?? [];
  if (!fontFaces.length) return "";
  const rules = fontFaces.map((font) => `@font-face{font-family:${cssString(font.family)};src:url(${cssString(font.uri)});font-weight:${font.weight ?? 400};font-style:${font.style ?? "normal"};}`).join("");
  return `<style>${rules}</style>`;
}

function transformMarkup(node: RenderableNode) {
  const transform = node.transform;
  if (!transform) return undefined;
  const parts: string[] = [];
  const x = finite(transform.x) ?? 0;
  const y = finite(transform.y) ?? 0;
  if (x || y) parts.push(`translate(${number(x)} ${number(y)})`);
  const centerX = (node.box?.x ?? 0) + (node.box?.width ?? 0) / 2;
  const centerY = (node.box?.y ?? 0) + (node.box?.height ?? 0) / 2;
  const rotation = finite(transform.rotation);
  if (rotation) parts.push(`rotate(${number(rotation)} ${number(centerX)} ${number(centerY)})`);
  const scale = finite(transform.scale);
  if (scale !== undefined && scale !== 1) parts.push(`translate(${number(centerX)} ${number(centerY)}) scale(${number(scale)}) translate(${number(-centerX)} ${number(-centerY)})`);
  return parts.join(" ") || undefined;
}

function requiredBox(node: RenderableNode): RenderableBox {
  if (!node.box) throw new Error("SVG export requires a boxed renderable root");
  return node.box;
}

function finite(value: unknown): number | undefined {
  const candidate = numberValue(value, Number.NaN);
  return Number.isFinite(candidate) ? candidate : undefined;
}

function color(value: unknown): string | undefined {
  const candidate = stringValue(value, "");
  return candidate || undefined;
}

function attributes(values: Record<string, string | number | undefined>) {
  return Object.entries(values)
    .filter((entry): entry is [string, string | number] => entry[1] !== undefined && entry[1] !== "")
    .map(([key, value]) => `${key}="${escapeAttribute(String(value))}"`)
    .join(" ");
}

function escapeAttribute(value: string) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

function escapeText(value: string) {
  return escapeAttribute(value).replace(/>/g, "&gt;");
}

function cssString(value: string) {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

function safeId(value: string) {
  return value.replace(/[^A-Za-z0-9_.-]/g, "_");
}

function number(value: number) {
  return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(4)));
}
