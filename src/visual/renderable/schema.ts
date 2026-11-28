import { z } from "zod";
import { renderableNodeTypes, type RenderableNode } from "./types.js";

const RenderableBoxSchema = z.object({
  x: z.number(),
  y: z.number(),
  width: z.number().min(0),
  height: z.number().min(0),
});

const RenderableTransformSchema = z.object({
  x: z.number().optional(),
  y: z.number().optional(),
  scale: z.number().optional(),
  rotation: z.number().optional(),
  opacity: z.number().min(0).max(1).optional(),
});

const RenderableAssetSchema = z.object({
  type: z.string().min(1),
  uri: z.string().min(1),
});

const RenderableNodeTypeSchema = z.enum(renderableNodeTypes);

const RenderableShadowSchema = z.object({
  offsetX: z.number(),
  offsetY: z.number(),
  blur: z.number(),
  color: z.string().min(1),
}).strict();

const RenderableSurfaceReliefSchema = z.object({
  angleDeg: z.number(),
  extension: z.number(),
  spread: z.number(),
  upperIntensity: z.number(),
  lowerIntensity: z.number(),
}).strict();

const RenderableStyleSchema = z.object({
  compositeMaskImage: z.string().startsWith("data:image/svg+xml;").optional(),
  shadow: RenderableShadowSchema.optional(),
  alphaShadow: RenderableShadowSchema.optional(),
  textShadow: RenderableShadowSchema.optional(),
  surfaceRelief: RenderableSurfaceReliefSchema.optional(),
  opacityMask: z.object({
    axis: z.enum(["horizontal", "vertical"]),
    start: z.number(),
    end: z.number(),
    beforeOpacity: z.number().min(0).max(1),
    afterOpacity: z.number().min(0).max(1),
  }).strict().refine((value) => value.end > value.start, {
    message: "Renderable opacity mask end must be greater than start.",
  }).optional(),
}).catchall(z.unknown());

const RenderableMetadataSchema = z.object({
  authoringTarget: z.object({
    focusFieldId: z.string().min(1).optional(),
    focusItemId: z.string().min(1).optional(),
    ownerId: z.string().min(1),
    runtimeComponentSlot: z.object({
      collectionFieldId: z.string().min(1),
      itemId: z.string().min(1),
      slotFieldId: z.string().min(1),
      recordClassId: z.string().min(1),
    }).strict().optional(),
    slotFieldIds: z.array(z.string().min(1)),
  }).strict().optional(),
  fontFaces: z.array(z.object({
    family: z.string().min(1),
    uri: z.string().min(1),
    weight: z.union([z.number(), z.string()]).optional(),
    style: z.string().optional(),
  }).strict()).optional(),
  fallbackText: z.string().optional(),
  imageBaseSize: z.number().optional(),
  imageIntrinsicHeight: z.number().positive().optional(),
  imageIntrinsicWidth: z.number().positive().optional(),
  imageOffsetX: z.number().optional(),
  imageOffsetY: z.number().optional(),
  imageReferenceHeight: z.number().positive().optional(),
  imageReferenceWidth: z.number().positive().optional(),
  imageScale: z.number().optional(),
  paintRole: z.literal("moduleBackground").optional(),
}).strict();

export const RenderableNodeSchema: z.ZodType<RenderableNode> = z.lazy(() =>
  z.object({
    id: z.string().min(1),
    type: RenderableNodeTypeSchema,
    frame: z.number().int().min(0).optional(),
    box: RenderableBoxSchema.optional(),
    transform: RenderableTransformSchema.optional(),
    style: RenderableStyleSchema.optional(),
    text: z.string().optional(),
    asset: RenderableAssetSchema.optional(),
    children: z.array(RenderableNodeSchema).optional(),
    metadata: RenderableMetadataSchema.optional(),
  }).superRefine((node, context) => {
    if (node.type !== "cutout") return;
    if (!node.box || node.asset || node.text !== undefined || node.children?.length) {
      context.addIssue({ code: "custom", message: "A cutout requires a box and cannot carry image, text or child paint." });
    }
  }),
);
