import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { isRetiredRepositoryPath } from "./validation/checkRetiredContracts.js";

export type ScopedValidationLevel = "changed" | "revision";

export type ValidationStep = {
  id: string;
  command: string;
  args: readonly string[];
  reason: string;
};

type PreviewManifest = {
  components: Record<
    string,
    { contract: string; resolver: string; renderable: string }
  >;
  modules: Record<
    string,
    { contract: string; resolver: string; renderable: string }
  >;
};

function npmStep(
  id: string,
  script: string,
  reason: string,
  trailingArgs: readonly string[] = [],
): ValidationStep {
  return {
    id,
    command: process.platform === "win32" ? "npm.cmd" : "npm",
    args: ["run", script, ...trailingArgs],
    reason,
  };
}

function gitDiffCheckStep(): ValidationStep {
  return {
    id: "diff-check",
    command: "git",
    args: ["diff", "--check"],
    reason: "all revisions must remain free of whitespace errors",
  };
}

function normalizeRepositoryPath(value: string): string {
  return value.replaceAll("\\", "/").replace(/^\.\/+/u, "");
}

function loadManifest(repositoryRoot: string): PreviewManifest {
  return JSON.parse(
    readFileSync(
      path.join(
        repositoryRoot,
        "src/desktop-preview/desktopPreviewManifest.json",
      ),
      "utf8",
    ),
  ) as PreviewManifest;
}

function previewOwnerForFile(
  file: string,
  manifest: PreviewManifest,
): string | undefined {
  if (!file.startsWith("src/desktop-preview/")) return undefined;
  const relative = `./${path.posix.basename(file).replace(/\.(?:ts|tsx)$/u, "")}`;
  for (const [owner, routes] of Object.entries(manifest.components)) {
    if (Object.values(routes).includes(relative)) {
      return `component:${owner}`;
    }
  }
  for (const [owner, routes] of Object.entries(manifest.modules)) {
    if (Object.values(routes).includes(relative)) {
      return `module:${owner}`;
    }
  }
  return undefined;
}

function previewTestsForOwner(
  repositoryRoot: string,
  ownerSelector: string,
  manifest: PreviewManifest,
): string[] {
  const owner = ownerSelector.slice(ownerSelector.indexOf(":") + 1);
  const routes = ownerSelector.startsWith("component:")
    ? manifest.components[owner]
    : manifest.modules[owner];
  const routeTerms = routes
    ? Object.values(routes)
      .filter((value): value is string => typeof value === "string")
      .map((value) =>
        path.posix.basename(value)
          .replace(/(?:Component|Module)(?:Contract|Resolver|Renderable)$/u, ""))
    : [];
  const stableTerms = new Set(
    [
      owner,
      owner.replace(/^module\./u, ""),
      owner.replaceAll("_", ""),
      owner.replaceAll(".", ""),
      ...routeTerms,
    ].map((value) => value.toLowerCase()),
  );
  const candidates = spawnSync(
    "git",
    ["ls-files", "tests/animation/*.test.ts"],
    { cwd: repositoryRoot, encoding: "utf8" },
  );
  if (candidates.status !== 0) return [];
  return candidates.stdout
    .split(/\r?\n/u)
    .filter(Boolean)
    .filter((file) => {
      const basename = path.basename(file).toLowerCase();
      if ([...stableTerms].some((term) => basename.includes(term))) {
        return true;
      }
      const source = readFileSync(path.join(repositoryRoot, file), "utf8")
        .toLowerCase();
      return [...stableTerms].some((term) =>
        source.includes(`${term}component`)
        || source.includes(`${term}module`));
    })
    .map(normalizeRepositoryPath);
}

function isBroadPreviewPath(file: string): boolean {
  if (!file.startsWith("src/desktop-preview/")) return false;
  const basename = path.posix.basename(file).toLowerCase();
  return file.endsWith("desktopPreviewManifest.json")
    || basename.includes("registry")
    || basename.includes("common")
    || basename.includes("boundary")
    || basename.includes("adapter")
    || basename.startsWith("generated")
    || basename === "visualaccent.ts"
    || basename === "previewgeometryhelpers.ts"
    || basename === "renderablecutoutcompositor.ts"
    || basename === "desktoppreviewcomponents.ts"
    || basename === "desktoppreviewmodules.ts";
}

export function planScopedValidation(
  repositoryRoot: string,
  changedFiles: readonly string[],
): ValidationStep[] {
  const files = [...new Set(
    changedFiles.map(normalizeRepositoryPath).filter(Boolean),
  )].sort();
  if (files.length === 0) return [gitDiffCheckStep()];

  const manifest = loadManifest(repositoryRoot);
  const steps = new Map<string, ValidationStep>();
  const add = (step: ValidationStep) => steps.set(step.id, step);
  const owners = new Set<string>();
  const previewTests = new Set<string>();
  const unclassified: string[] = [];
  let broadPreview = false;
  let application = false;
  let desktopCore = false;
  let desktopUi = false;
  let desktopCompile = false;
  let typecheck = false;
  let architectureContracts = false;
  let architectureGenerated = false;
  let architecturePipeline = false;
  let architectureRetired = false;
  let architectureBoundaries = false;
  let scaffoldingComponent = false;
  let scaffoldingModule = false;
  let tooling = false;
  let database = false;

  for (const file of files) {
    if (isRetiredRepositoryPath(file)) {
      architectureRetired = true;
      continue;
    }
    // Build edges must be checked before a source-directory owner consumes them.
    if (file.endsWith(".csproj")
      || file.endsWith(".props")
      || file.endsWith(".targets")) {
      desktopCompile = true;
      architectureBoundaries = true;
      continue;
    }
    if (file === "scripts/validation/checkDocumentationContracts.ts") {
      architectureContracts = true;
      architecturePipeline = true;
      tooling = true;
      typecheck = true;
      continue;
    }
    if (file === "scripts/validation/checkRetiredContracts.ts") {
      architectureRetired = true;
      architecturePipeline = true;
      tooling = true;
      typecheck = true;
      continue;
    }
    if (file.endsWith("/EditorTextBoxBehavior.cs") || file.endsWith("/FieldDefinition.cs")
        || file.endsWith("/DictionaryTextControl.cs")) {
      add(npmStep("desktop:text-confirmation", "test:focus:desktop",
        "Dictionary text edits preserve line breaks and commit on confirmation",
        ["--", "--exact", "dictionary free-form inputs commit only on confirmation"]));
    }
    if (file.includes("ThemeColorTokenCatalog") || file.includes("ThemeToken") || file.includes("FieldDefinition")
        || file.includes("RuntimeInputDefinition") || file.startsWith("scaffolding/")) {
      add(npmStep(
        "application:theme-token-families", "test:focus:application",
        "Theme family selection must preserve catalog completeness and nested metadata",
        ["--", "--exact", "Theme token families preserve complete catalogs and metadata"],
      ));
    }
    if (file === "scaffolding/modules/module_core_socialPost.json" || file.toLowerCase().includes("reactionemitter")
      || file.endsWith("/GeneratedComponentScaffoldFieldCatalog.cs")
      || file.startsWith("src/desktop-preview/socialPostModule") || file.endsWith("/renderableRootOverlays.ts")
      || file.endsWith("/previewGeometryHelpers.ts")
      || ["DictionaryIntegerControl.cs", "DesignPreviewPlaybackFrameProjection.cs", "eventBurst.ts", "EventBurst.cs", "RuntimeCollectionItemPresentation.cs",
        "ModuleInstanceAnimationEditor.cs", "DesignPreviewTestValues.cs", "RuntimeInputsCollectionEditor.cs", "ComponentPreviewTransientState.cs",
        "EditorPreviewController.cs", "ComponentInputsPanel.cs", "DesignPreviewInputPreparer.cs",
        "ModuleInstanceAnimationDocument.cs", "FieldDefinition.cs", "RuntimeInputDefinitionReader.cs",
        "RuntimeInputAnimationValueContract.cs", "parameterAnimationResolver.ts", "runtimeNestedAnimationFields.ts", "runtimeOwnerTimeline.ts",
        "RuntimeInputDefinitions.cs", "runtimePreviewDocumentContract.ts",
        "RuntimeAnimationFrameOrigin.cs", "RuntimePreviewDocumentContract.cs", "DesignPreviewPayloadFactory.cs",
        "ComponentPreviewActionRuntimeValue.cs"].some(name => file.endsWith("/" + name))) {
      previewTests.add("tests/animation/reactionEmitterComponent.test.ts");
      previewTests.add("tests/animation/socialPostModule.test.ts");
      desktopUi = true;
      add(npmStep("desktop:fixture-event-edit", "test:focus:desktop",
        "Fixture event authoring shares the selected playhead and temporary Design state",
        ["--", "--exact", "Design event keys follow the fixture transport and reset"]));
    }
    if (["linearLabelText.ts", "LinearLabelText.cs", "ModuleInstanceAnimationValueResolver.cs",
        "parameterAnimationResolver.ts", "runtimeNestedAnimationFields.ts", "runtimePreviewDocumentContract.ts"].some(name => file.endsWith("/" + name))
      || file === "scaffolding/components/label.json" || file === "scaffolding/modules/module_core_socialPost.json") {
      previewTests.add("tests/animation/parameterAnimationResolver.test.ts");
      previewTests.add("tests/animation/socialPostModule.test.ts");
      add(npmStep("desktop:linear-label", "test:focus:desktop", "Editor text values match the active animation frame",
        ["--", "--exact", "runtime controls resolve their value at the active owner frame"]));
    }
    if (file === "src/desktop-preview/parameterAnimationResolver.ts"
      || file === "src/desktop-preview/socialPostModuleResolver.ts") {
      previewTests.add("tests/animation/parameterAnimationResolver.test.ts");
      previewTests.add("tests/animation/socialPostModule.test.ts");
      previewTests.add("tests/animation/conversationModuleResolver.test.ts");
      previewTests.add("tests/animation/previewAssetResolver.test.ts");
    }
    if (file.startsWith("src/desktop-preview/conversationModule")
      || file.startsWith("assets/system/avatars/")
      || file === "src/Mockups.Application/SystemAvatarResources.cs"
      || file === "scaffolding/modules/module_core_chat.json"
      || file === "docs/architecture/animation.md") {
      previewTests.add("tests/animation/conversationModuleResolver.test.ts");
      previewTests.add("tests/animation/bubbleComponent.test.ts");
      typecheck = true;
    }
    if (file.startsWith("src/desktop-preview/systemCompositionModule")
      || file === "src/Mockups.Application/SystemCompositionModuleConfigContract.cs"
      || file === "scaffolding/modules/module_system_composition.json") {
      previewTests.add("tests/animation/componentStackComponent.test.ts");
      typecheck = true;
    }
    if (file === "src/desktop-preview/componentCollectionResolverCommon.ts") {
      previewTests.add("tests/animation/collectionStackComponent.test.ts");
      previewTests.add("tests/animation/componentStackComponent.test.ts");
      typecheck = true;
    }
    if (file === "src/desktop-preview/keyboardComponentRenderable.ts") {
      previewTests.add("tests/animation/atomicTemporalComponents.test.ts");
      previewTests.add("tests/animation/keyboardPopupGeometry.test.ts");
      typecheck = true;
    }
    if (/^src\/desktop-preview\/(mediaComponent|galleryComponent|conversationModule|socialPostModule|bubbleComponent|callParticipantComponent|videoCallModule)/u.test(file)
      || /^scaffolding\/(components\/(media|gallery|bubble|callParticipant)|modules\/module_core_(chat|socialPost|videoCall))\.json$/u.test(file)) {
      previewTests.add("tests/animation/mediaCutout.test.ts");
    }
    if (file === "src/desktop-preview/audioComponentResolver.ts"
      || file === "src/desktop-preview/audioComponentRenderable.ts"
      || file === "src/Mockups.Application/AudioComponentConfigContract.cs"
      || file === "scaffolding/components/audio.json") {
      previewTests.add("tests/animation/atomicTemporalComponents.test.ts");
      previewTests.add("tests/animation/bubbleComponent.test.ts");
      add(npmStep(
        "application:audio-badge-config", "test:focus:application",
        "Audio badge is complete Variant configuration across direct and embedded consumers",
        ["--", "--exact", "Audio requires complete Variant-owned badge configuration"],
      ));
    }
    if (file === "src/desktop-preview/bubbleComponentResolver.ts"
      || file === "src/desktop-preview/bubbleComponentRenderable.ts"
      || file === "src/Mockups.Application/BubbleComponentConfigContract.cs"
      || file === "scaffolding/components/bubble.json") {
      add(npmStep(
        "preview:bubble-direction-sizes", "test:focus:preview",
        "Bubble multimedia spacing, audio avatar policy, direction sizes and Actor labels must cross Variant and Overrides",
        ["--", "tests/animation/bubbleComponent.test.ts"],
      ));
      add(npmStep(
        "application:bubble-direction-sizes", "test:focus:application",
        "Bubble configuration requires direction tokens, Boolean Actor label switches and an explicit audio avatar policy",
        ["--", "--exact", "Bubble requires valid message size tokens for every direction"],
      ));
    }
    if (file === "src/desktop-preview/renderDesignPreviewMarkup.tsx"
      || file === "src/Mockups.Desktop/EditorShell/DesignPreviewPayloadFactory.cs") {
      previewTests.add("tests/animation/screenTransitionRenderable.test.ts");
    }
    if (["DeviceMetricRules.cs", "DeviceSettingsFieldContract.cs", "DevicePreviewMetrics.cs",
      "WebDesignPreviewRenderer.cs", "designPreviewPayload.ts", "deviceModuleTransparency.ts"].includes(path.basename(file))) {
      previewTests.add("tests/animation/deviceModuleTransparency.test.ts");
    }
    if (["DesignPreviewPayloadFactory.cs", "DesignPreviewPayloadDataSource.cs",
      "WebDesignPreviewRenderer.cs", "RenderJobSnapshotFactory.cs", "PreparedProductionPreview.cs",
      "renderDesignPreviewMarkup.tsx", "deviceModuleTransparency.ts"].includes(path.basename(file))) {
      add(npmStep("desktop:screen-layer-transparency", "test:focus:desktop",
        "overlapping Screen backgrounds retain their effective Device transparency in Preview and Render",
        ["--", "--exact", "Overlapping Screens preserve each layer's background in Preview and Render"]));
    }
    if (file === "src/Mockups.Desktop/EditorShell/EditorNavigationRenderer.cs"
      || file === "src/Mockups.Desktop/EditorShell/EditorNodeCommandController.cs") {
      desktopUi = true;
      add(npmStep("desktop:shot-screen-order", "test:focus:desktop",
        "Screen layer controls must preserve independent timing and overlap priority",
        ["--", "--exact", "Shot Screen tracks resolve independent lanes gaps and overlap priority"]));
    }
    if ([
      "src/Mockups.Desktop.Host/Program.cs",
      "src/Mockups.Desktop.Host/WorkstationUpdateMaintenance.cs",
      "src/Mockups.Desktop.Host/ApplicationStartupCoordinator.cs",
      "scripts/workstationProject.mjs",
    ].includes(file)) {
      desktopCompile = true;
      add(npmStep(
        "desktop:maintenance-startup",
        "test:focus:desktop",
        "update bookkeeping must never prevent read-only application startup",
        ["--", "--exact", "repository maintenance does not block read-only application startup"],
      ));
      add(npmStep(
        "tooling:workstation-update",
        "test:focus:preview",
        "updates require a closed application and preserve canonical-to-snapshot direction",
        ["--", "tests/tooling/workstationProject.test.ts"],
      ));
    }
    if (file.startsWith("src/Mockups.Desktop.Host/BackupHub")
      || file.endsWith("/IconLibrarySnapshot.cs") || file.endsWith("/IconLibraryPaths.cs")
      || file === "scripts/workstationProject.mjs") {
      desktopCompile = true;
      add(npmStep("desktop:backup-icons", "test:focus:desktop",
        "backup and interrupted restoration preserve the database and complete editable icon library",
        ["--", "--filter", "Backup Hub"]));
    }
    if ([
      "src/Mockups.Application/EditorOperationCoordinator.cs",
      "src/Mockups.Desktop/Common/EditorModalWindowScope.cs",
      "src/Mockups.Desktop/EditorShell/EditorNodeCommandController.cs",
      "src/Mockups.Desktop/EditorShell/EditorAddChildWorkflow.cs",
      "src/Mockups.Desktop/EditorShell/EditorDialogService.cs",
      "src/Mockups.Desktop/EditorShell/RecordCreationDialog.cs",
      "src/Mockups.Desktop/EditorShell/ShotModulePickerDialog.cs",
      "src/Mockups.Desktop/EditorShell/EditorOperationActivityPresenter.cs",
      "src/Mockups.Desktop/EditorShell/WebPreviewPanes.cs",
      "tests/Mockups.Desktop.Tests/TreeActionFeedbackRegressionTests.cs",
    ].includes(file)) {
      desktopUi = true;
      for (const name of [
        "tree deletion prepares its dialog immediately and refreshes once",
        "Application modals preserve Preview and displace siblings",
        "presented editor operations own the shared loading scrim",
      ]) add(npmStep(`desktop:tree-action-feedback:${name}`, "test:focus:desktop",
        "tree actions must separate preparation, confirmation and execution in one modal, suppress background progress, preserve Preview and refresh only after mutation",
        ["--", "--exact", name]));
    }
    if (["src/Mockups.Desktop/App.axaml", "src/Mockups.Desktop/Common/EditorSukiWindowTheme.cs",
      "src/Mockups.Desktop/Common/EditorSukiWindowTemplate.cs",
      "src/Mockups.Desktop/Common/EditorContextMenuBehavior.cs"].includes(file)) {
      desktopUi = true;
      add(npmStep("desktop:context-menu-dismissal", "test:focus:desktop",
        "Suki window content must supply the native popup light-dismiss layer",
        ["--", "--exact", "Suki windows dismiss context menus on outside clicks"]));
    }
    if ([
      "src/Mockups.Desktop/EditorShell/PreviewUtilityLayoutState.cs",
      "src/Mockups.Desktop/EditorShell/EditorShellStateService.cs",
      "src/Mockups.Desktop/EditorShell/PreviewControlsDockController.cs",
      "src/Mockups.Desktop/EditorShell/PreviewPanelLayoutPolicy.cs",
      "src/Mockups.Desktop/MainWindow.axaml.cs",
      "src/Mockups.Desktop/MainWindow.axaml",
    ].includes(file)) {
      desktopUi = true;
      add(npmStep("desktop:utility-layout-persistence", "test:focus:desktop",
        "restored groups, hidden tabs, floating return groups and display geometry survive a new controller session",
        ["--", "--exact", "utility layout survives a new session"]));
      add(npmStep("desktop:shell-visual-state", "test:focus:desktop",
        "shell preferences persist only their declared visual contract",
        ["--", "--exact", "shell window state persists only its exact visual contract"]));
      add(npmStep("desktop:independent-utility-tabs", "test:focus:desktop",
        "declared tool docks preserve live controls, deferred pointer gestures, Escape selection, stable geometry, vertical edge insertion, central tab merge, last group on Close, declared home on return, availability and modal occlusion",
        ["--", "--exact", "Application modals preserve Preview and displace siblings"]));
    }
    if (file === "src/Mockups.Desktop/EditorShell/EditorPreviewController.cs") {
      desktopUi = true;
      add(npmStep("desktop:screen-editor-composition", "test:focus:desktop",
        "selecting either overlapping Screen keeps its editor and presents the Shot layers",
        ["--", "--exact", "Shot Play prepares transparent frames before starting its clock"]));
      add(npmStep("desktop:preview-lock-workspace", "test:focus:desktop",
        "Production pinning and immediate release/repin preserve exact workspace ownership",
        ["--", "--exact", "pinned Production Preview keeps its active Screen while editing Design"]));
    }
    if ([
      "src/Mockups.Desktop/MainWindow.axaml",
      "src/Mockups.Desktop/EditorShell/RuntimeTestActionControl.cs",
      "src/Mockups.Desktop/EditorShell/EditorFieldCommitCoordinator.cs",
      "src/Mockups.Desktop/EditorShell/EditorLayoutCardFactory.cs",
      "src/Mockups.Desktop/EditorShell/RuntimeInputsCollectionEditor.cs",
      "src/Mockups.Desktop/EditorShell/EditorOperationActivityPresenter.cs",
      "src/Mockups.Desktop/EditorShell/WebPreviewPanes.cs",
      "src/Mockups.Application/EditorOperationCoordinator.cs",
      "src/Mockups.Desktop/EditorShell/EditorPreviewController.cs",
      "src/Mockups.Desktop/EditorShell/ComponentInputsPanel.cs",
      "src/Mockups.Desktop/Common/PreviewPlaybackStateBinding.cs",
      "src/Mockups.Desktop/EditorShell/EditorSliderBehavior.cs",
    ].includes(file)) {
      desktopUi = true;
      for (const name of [
        "Runtime action controls reactivate after playback and visual-tree reattachment",
        "Preview Loop shares controls and repeats prepared Design actions",
        "Preview owner changes clear presentation without clearing same-owner frames",
        "Media Design actions consume queued edits and retain exact ownership",
        "Notification Design actions consume queued edits and retain exact ownership",
      ]) add(npmStep(`desktop:design-transport:${name}`, "test:focus:desktop",
        "all Test Values actions share frame scrubbing, pause/resume and exact owner state",
        ["--", "--exact", name]));
    }
    if ([
      "src/Mockups.Desktop/EditorShell/EditorPreviewController.cs",
      "src/Mockups.Desktop/EditorShell/WebPreviewPanes.cs",
      "src/Mockups.Desktop/EditorShell/ModuleInstanceAnimationValueResolver.cs",
      "src/Mockups.Desktop/EditorShell/AnimationTimelineCoordinateSpace.cs",
      "src/Mockups.Desktop/EditorShell/TimelineKeyframeDrag.cs",
      "src/Mockups.Desktop/EditorShell/TimelineSliderMagnet.cs",
      "src/Mockups.Desktop/EditorShell/PreviewScreenTimeline.cs",
      "src/Mockups.Desktop/EditorShell/EditorTimelineTransport.cs",
      "src/Mockups.Desktop/EditorShell/ModuleInstanceAnimationEditor.cs",
      "src/Mockups.Desktop/EditorShell/ModuleInstanceAnimationDocumentStore.cs",
      "src/Mockups.Desktop/EditorShell/ModuleInstanceTimeline.cs",
      "src/Mockups.Desktop/EditorShell/RuntimeInputsCollectionEditor.cs",
    ].includes(file)) {
      desktopUi = true;
      for (const name of [
        "runtime controls resolve their value at the active owner frame",
        "keyframe drag snaps to the Screen authoring grid",
        "Module Instance animation store preserves current documents and explicit writes",
        "animation actions acknowledge pending writes and recover after failure",
        "Production animation activation keeps Payload and navigation mounted",
      ]) add(npmStep(`desktop:animation-feedback:${name}`, "test:focus:desktop",
        "animation feedback must remain immediate and retain the mounted authoring surface",
        ["--", "--exact", name]));
    }
    if (file.endsWith("/PreviewScreenTimeline.cs")) {
      add(npmStep("desktop:timeline-lane-markers", "test:focus:desktop",
        "Visible lanes retain their own keyframes across selection changes",
        ["--", "--exact", "real Preview shell layout remains usable at 1040 and 1440"]));
    }
    if ([
      "src/Mockups.Application/ReferenceUsageModels.cs",
      "src/Mockups.Persistence.Sqlite/ReferenceUsageService.cs",
      "src/Mockups.Desktop/EditorShell/EditorReferenceUsageLink.cs",
    ].includes(file)) {
      desktopUi = true;
      add(npmStep(
        "desktop:usage-breadcrumbs",
        "test:focus:desktop",
        "Usage hierarchy metadata must reach the shared link without changing its destination",
        ["--", "--exact", "Usage breadcrumbs show exact Production ancestry without changing navigation"],
      ));
    }
    if (file === "src/Mockups.Desktop/Common/SvgReplacementService.cs") {
      desktopCompile = true;
      add(npmStep(
        "application:svg-fill",
        "test:focus:application",
        "the SVG transformation service has one focused Application contract",
        ["--", "--exact", "SVG fill transforms keep direct reusable geometry"],
      ));
      add(npmStep(
        "desktop:svg-fill-preview",
        "test:focus:desktop",
        "the generated SVG preview has one focused persistence and rendering regression",
        ["--", "--exact", "generated fill SVG previews preserve their filled geometry"],
      ));
      continue;
    }
    if ([
      "src/Mockups.Domain/RuntimeCollectionDocumentContract.cs",
      "src/Mockups.Application/StructuredCollectionMutation.cs",
      "src/Mockups.Application/StructuredCollectionItemIdentity.cs",
      "src/Mockups.Persistence.Sqlite.Production/SqliteProductionOwner.ScreenWrites.cs",
    ].includes(file)) {
      desktopUi = true;
      add(npmStep(
        "desktop:collection-identities",
        "test:focus:desktop",
        "shared collection commits must preserve exact nested Variant identities and animation ownership",
        ["--", "--exact", "collection mutations retain exact nested Variant identities and animation targets"],
      ));
    }
    if (file === "src/Mockups.Persistence.Sqlite.Core/SqliteProjectContext.cs") {
      add(npmStep(
        "desktop:sqlite-existing-only",
        "test:focus:desktop",
        "normal connections must never create a missing authoring database",
        ["--", "--exact", "SQLite context connections never create a missing database"],
      ));
    }
    if ([
      "src/Mockups.Application/RuntimeInputForwardingContract.cs",
      "src/Mockups.Application/RuntimeInputDocumentContract.cs",
    ].includes(file)) {
      add(npmStep(
        "desktop:forwarded-state-mutation",
        "test:focus:desktop",
        "forwarded state changes must persist through the shared contract before strict Preview reads",
        ["--", "--exact", "forwarded runtime collections expose slot state actions"],
      ));
    }
    if (["src/Mockups.Application/RuntimeInputValueKindContract.cs",
      "src/Mockups.Persistence.Sqlite/SqliteCurrentDatabaseValidator.cs"].includes(file)) {
      add(npmStep("application:timing-identities", "test:focus:application",
        "Runtime timing must distinguish declared local and forwarding identities",
        ["--", "--exact", "BehaviorTiming separates local and forwarding source identities"]));
      add(npmStep("desktop:lock-screen-timing", "test:focus:desktop",
        "Lock Screen creation and rendering must retain exact nested timing fields",
        ["--", "--exact", "Lock Screen composes its runtime Stack and optional system bars"]));
    }
    if ([
      "src/Mockups.Application/DesignPreviewTestValues.cs",
      "src/Mockups.Application/RuntimeInputAnimationValueContract.cs",
      "src/Mockups.Application/RuntimeInputValueKindContract.cs",
      "src/Mockups.Desktop/EditorShell/StructuredCollectionItemFactory.cs",
    ].includes(file)) {
      for (const owner of ["Conversation", "Video Call"]) {
        add(npmStep(
          `desktop:runtime-text-add:${owner}`,
          "test:focus:desktop",
          "shared Runtime conversion must preserve text defaults through real collection Add",
          ["--", "--exact", `${owner} Test Values serialize lifecycle and field edits`],
        ));
      }
    }
    if (file.startsWith("src/desktop-preview/socialPostModule")
      || file.startsWith("src/desktop-preview/contentRowComponent")
      || file.startsWith("src/desktop-preview/labelComponent")
      || file === "src/Mockups.Application/RuntimePreviewDocumentContract.cs"
      || file === "src/Mockups.Domain/ComponentVariantSlotDocumentContract.cs"
      || file === "scaffolding/modules/module_core_socialPost.json"
      || file === "src/Mockups.Application/StructuredRuntimeCollectionProjection.cs") {
      previewTests.add("tests/animation/socialPostModule.test.ts");
      add(npmStep(
        "desktop:reel-screen-labels",
        "test:focus:desktop",
        "two persisted Reel Screens must render independent labels without changing their shared Variant",
        ["--", "--exact", "Social Post two Reel Screens persist independent labels without changing Variant"],
      ));
    }
    if ([
      "src/Mockups.Persistence.Sqlite.Production/SqliteProductionOwner.RuntimeDocuments.cs",
      "src/Mockups.Persistence.Sqlite.Production/SqliteProductionOwner.ModuleVariants.cs",
      "src/Mockups.Application/ProductionRuntimeCreationContract.cs",
      "src/Mockups.Application/ProductionRuntimeFixtureIsolationContract.cs",
      "src/Mockups.Application/RuntimeInputContractTraversal.cs",
      "src/Mockups.Application/RuntimeInputForwardingContract.cs",
      "src/desktop-preview/runtimePreviewDocumentContract.ts",
      "src/Mockups.Desktop/EditorShell/RuntimeInputsCollectionEditor.cs",
      "src/Mockups.Application/RuntimeInputDocumentContract.cs",
      "src/Mockups.Application/DesignPreviewTestValues.cs",
      "src/Mockups.Desktop/EditorShell/NestedRuntimeRecordReferenceResolver.cs",
      "src/Mockups.Desktop/EditorShell/ProductionPreviewRuntimeResolver.cs",
      "src/Mockups.Desktop/EditorShell/DesignPreviewInputPreparer.cs",
      "src/Mockups.Application/CollectionFieldAvailability.cs",
      "src/Mockups.Application/StructuredRuntimeCollectionProjection.cs",
    ].includes(file)) {
      previewTests.add("tests/animation/componentStackComponent.test.ts");
      add(npmStep(
        "application:projected-child-runtime", "test:focus:application",
        "Projected children retain complete Runtime declarations with one persisted owner",
        ["--", "--exact", "Projected child Runtime contracts expose complete independently owned Screen values"],
      ));
      add(npmStep(
        "desktop:production-nested-preview", "test:focus:desktop",
        "Production reference hydration and rendered HTML must exclude Variant source actors",
        ["--", "--exact", "Production nested Runtime preview ignores Variant source Actors"],
      ));
      add(npmStep(
        "desktop:projected-child-runtime", "test:focus:desktop",
        "Child edits must survive persistence and render without a second structural payload",
        ["--", "--exact", "Projected Screen child edits persist and render without duplicated structure"],
      ));
      add(npmStep(
        "application:production-runtime-traversal", "test:focus:application",
        "Creation and isolation must visit only declared Runtime boundaries",
        ["--", "--exact", "Production Runtime traversal visits only declared value boundaries"],
      ));
      add(npmStep(
        "desktop:screen-creation-variant",
        "test:focus:desktop",
        "Screen creation requirements and persisted Runtime must use the exact selected Variant",
        ["--", "--exact", "Screen creation requires Actors only from the selected Variant"],
      ));
    }
    if ([
      "src/Mockups.Application/DesktopChildProcess.cs",
      "src/Mockups.Persistence.Sqlite.Resources/SqliteResourceOwner.IconThemeSearch.cs",
      "src/Mockups.Desktop/EditorShell/ChromiumPreviewRasterizer.cs",
    ].includes(file)) {
      application = true;
    }
    if (file === "data/mockups.sqlite") {
      database = true;
      desktopCore = true;
      broadPreview = true;
      continue;
    }
    if (file === "AGENTS.md"
      || file.startsWith("docs/architecture/")
      || file === "docs/README.md") {
      architectureContracts = true;
      continue;
    }
    if (file.startsWith("archive/")) {
      architectureRetired = true;
      continue;
    }
    if (file.startsWith("docs/")
      || file === "README.md"
      || file === ".gitignore"
      || file === ".editorconfig") {
      continue;
    }
    if (file.startsWith("tests/animation/")
      && file.endsWith(".test.ts")) {
      previewTests.add(file);
      typecheck = true;
      continue;
    }
    if (file.startsWith("tests/animation/")
      && file.endsWith(".ts")) {
      broadPreview = true;
      typecheck = true;
      continue;
    }
    if (file.startsWith("tests/architecture/")) {
      architectureBoundaries = true;
      continue;
    }
    if (file.startsWith("tests/scaffolding/")) {
      if (file.includes("component")) scaffoldingComponent = true;
      if (file.includes("module")) scaffoldingModule = true;
      continue;
    }
    if (file.startsWith("tests/tooling/")) {
      tooling = true;
      continue;
    }
    if (file.startsWith("tests/Mockups.Application.Tests/")) {
      application = true;
      desktopCompile = true;
      continue;
    }
    if (file.startsWith("tests/Mockups.Desktop.Tests/")) {
      desktopCompile = true;
      desktopCore = true;
      desktopUi = true;
      continue;
    }
    if (file === "src/Mockups.Application/ModuleRowCollectionContract.cs"
      || file.startsWith("src/desktop-preview/moduleRowSection")
      || file.startsWith("src/desktop-preview/contentRowComponent")
      || file === "scaffolding/components/contentRow.json") {
      previewTests.add("tests/animation/contentRowComponent.test.ts");
      previewTests.add("tests/animation/socialPostModule.test.ts");
      previewTests.add("tests/animation/videoCallModule.test.ts");
      application = true;
    }
    if (file.startsWith("src/desktop-preview/buttonComponent")
      || file === "src/Mockups.Application/ButtonComponentConfigContract.cs"
      || file.endsWith("/labelComponentRenderable.ts") || file.endsWith("/RenderableSvgAdapter.ts")
      || file.endsWith("/DesktopRenderableHtmlAdapter.tsx")
      || file === "scaffolding/components/button.json") {
      previewTests.add("tests/animation/atomicTemporalComponents.test.ts");
      previewTests.add("tests/animation/socialPostModule.test.ts");
    }
    if (file === "src/desktop-preview/moduleSectionLayout.ts"
      || file === "src/Mockups.Application/ModuleSectionLayoutContract.cs") {
      // Shared placement must retain both concrete consumers in the plan.
      previewTests.add("tests/animation/socialPostModule.test.ts");
      previewTests.add("tests/animation/videoCallModule.test.ts");
    }
    if (file === "src/desktop-preview/previewAssetResolver.ts") {
      previewTests.add("tests/animation/previewAssetResolver.test.ts");
    }
    if (file === "src/desktop-preview/iconRowComponentResolver.ts"
      || file === "src/desktop-preview/runtimePreviewDocumentContract.ts") {
      previewTests.add("tests/animation/textInputBarRuntimeConfig.test.ts");
      previewTests.add("tests/animation/conversationModuleResolver.test.ts");
      previewTests.add("tests/animation/runtimePreviewDocumentContract.test.ts");
      desktopCore = true;
    }
    if (file.startsWith("src/desktop-preview/")) {
      typecheck = true;
      const owner = previewOwnerForFile(file, manifest);
      if (owner && !isBroadPreviewPath(file)) {
        owners.add(owner);
        for (const test of previewTestsForOwner(
          repositoryRoot,
          owner,
          manifest,
        )) {
          previewTests.add(test);
        }
      } else {
        broadPreview = true;
      }
      continue;
    }
    if (file.startsWith("src/Mockups.Application/")
      || file.startsWith("src/Mockups.Application.PersistencePorts/")
      || file.startsWith("src/Mockups.Domain/")) {
      application = true;
      desktopCompile = true;
      // Application contracts are consumed by both prepared Preview sessions
      // and isolated editor controls, not just the Application test assembly.
      desktopCore = true;
      desktopUi = true;
      if (file.startsWith("src/Mockups.Application.PersistencePorts/")) {
        architectureBoundaries = true;
      }
      continue;
    }
    if (file.startsWith("src/Mockups.Desktop/")
      || file.startsWith("src/Mockups.Desktop.Host/")) {
      desktopCompile = true;
      desktopCore = true;
      if (file.endsWith(".axaml")
        || file.includes("/MainWindow.")
        || file.includes("/EditorShell/")
        || file.includes("/Common/")) {
        desktopUi = true;
      }
      continue;
    }
    if (file.startsWith("src/Mockups.Persistence.")) {
      desktopCompile = true;
      desktopCore = true;
      database = true;
      continue;
    }
    if (file.startsWith("assets/")) {
      database = true;
      desktopCompile = true;
      if (file.endsWith(".svg")) {
        add(npmStep(
          "desktop:icon-theme-svg",
          "test:focus:desktop",
          "SVG assets must remain valid through the strict Icon Theme owner",
          [
            "--",
            "--exact",
            "Icon Theme repository preserves rows and strict token files",
          ],
        ));
        if (path.posix.basename(file).includes("_fill")) {
          add(npmStep(
            "desktop:svg-fill-preview",
            "test:focus:desktop",
            "generated fill SVG assets must preserve visible geometry",
            [
              "--",
              "--exact",
              "generated fill SVG previews preserve their filled geometry",
            ],
          ));
        }
      }
      continue;
    }
    if (file.startsWith("scaffolding/components/")) {
      scaffoldingComponent = true;
      architectureGenerated = true;
      database = true;
      continue;
    }
    if (file.startsWith("scaffolding/modules/")) {
      scaffoldingModule = true;
      architectureGenerated = true;
      database = true;
      continue;
    }
    if (file.startsWith("src/development-scaffolding/")) {
      typecheck = true;
      if (file.toLowerCase().includes("component")) {
        scaffoldingComponent = true;
      } else if (file.toLowerCase().includes("module")) {
        scaffoldingModule = true;
      } else {
        scaffoldingComponent = true;
        scaffoldingModule = true;
      }
      continue;
    }
    if (file.startsWith("src/shared/")
      || file.startsWith("src/visual/")) {
      typecheck = true;
      broadPreview = true;
      continue;
    }
    if (file.startsWith("scripts/validation/")
      || file === "scripts/runRepositoryGates.ts"
      || file === "scripts/runRepositoryValidation.ts"
      || file === "scripts/runScopedValidation.ts"
      || file === "package.json"
      || file === "package-lock.json"
      || file === "tsconfig.json"
      || file.includes(".github/workflows/")) {
      tooling = true;
      architecturePipeline = true;
      typecheck = true;
      continue;
    }
    if (file.startsWith("scripts/")) {
      tooling = true;
      typecheck = true;
      continue;
    }
    unclassified.push(file);
  }

  if (unclassified.length > 0) {
    throw new Error(
      "Scoped validation stopped because these paths have no declared "
      + "validation owner:\n"
      + unclassified.map((file) => `  - ${file}`).join("\n")
      + "\nClassify each path and its focused checks before validating it. "
      + "The complete repository suite is never selected implicitly.",
    );
  }

  if (typecheck) {
    add(npmStep("typecheck", "typecheck", "TypeScript or validation code changed"));
  }
  if (desktopCompile) {
    add(npmStep(
      "desktop-compile",
      "desktop:compile",
      "compiled Desktop code, tests or resources changed",
    ));
  }
  if (application) {
    add(npmStep(
      "application",
      "test:unit",
      "Application or Domain behavior changed",
    ));
  }
  if (broadPreview) {
    add(npmStep(
      "preview-all",
      "animation:test:preview",
      "a shared Preview, fixture or persistence change can affect many owners",
    ));
    add(npmStep(
      "desktop-exhaustive",
      "animation:test:desktop:exhaustive",
      "shared Preview output requires every manifest fixture",
    ));
  } else {
    for (const test of previewTests) {
      add(npmStep(
        `preview:${test}`,
        "test:focus:preview",
        "focused Preview coverage imports or names the changed owner",
        ["--", test],
      ));
    }
    for (const owner of owners) {
      add(npmStep(
        `owner:${owner}`,
        "animation:test:desktop:owner",
        `only the ${owner} Preview owner changed`,
        ["--", "--owner", owner],
      ));
    }
  }
  if (desktopCore) {
    add(npmStep(
      "desktop-core",
      "animation:test:desktop:core",
      "Desktop or persistence behavior changed without an exact declared test",
    ));
  }
  if (desktopUi) {
    add(npmStep(
      "desktop-ui",
      "animation:test:desktop:ui",
      "shared or native visual-tree code changed",
    ));
  }
  if (database) {
    add(npmStep(
      "database",
      "desktop:db:validate",
      "persisted data or a referenced Project asset changed",
    ));
  }
  if (scaffoldingComponent) {
    add(npmStep(
      "component-scaffolding-tests",
      "test:focus:preview",
      "Component scaffolding changed",
      ["--", "tests/scaffolding/componentScaffold.test.ts"],
    ));
    add(npmStep(
      "component-scaffolding-verify",
      "scaffold:verify",
      "integrated Component artifacts must remain deterministic",
    ));
  }
  if (scaffoldingModule) {
    add(npmStep(
      "module-scaffolding-tests",
      "test:focus:preview",
      "Module scaffolding changed",
      ["--", "tests/scaffolding/moduleScaffold.test.ts"],
    ));
    add(npmStep(
      "module-scaffolding-verify",
      "scaffold:module:verify",
      "integrated Module artifacts must remain deterministic",
    ));
  }
  if (tooling) {
    add(npmStep(
      "tooling",
      "test:tooling",
      "repository tooling or its executable tests changed",
    ));
  }
  if (architectureContracts) {
    add(npmStep(
      "contracts",
      "validate:contracts",
      "normative active documentation changed",
    ));
  }
  if (architectureGenerated) {
    add(npmStep(
      "generated",
      "validate:generated",
      "generated integration contracts changed",
    ));
  }
  if (architecturePipeline) {
    add(npmStep(
      "pipeline",
      "validate:pipeline",
      "validation orchestration changed",
    ));
  }
  if (architectureRetired) {
    add(npmStep(
      "retired",
      "validate:retired",
      "retired implementation paths must remain absent",
    ));
  }
  if (architectureBoundaries) {
    add(npmStep(
      "architecture",
      "validate:architecture",
      "compiled or Preview dependency boundaries changed",
    ));
  }
  add(gitDiffCheckStep());
  return [...steps.values()];
}

function gitLines(
  repositoryRoot: string,
  args: readonly string[],
): string[] {
  const result = spawnSync("git", args, {
    cwd: repositoryRoot,
    encoding: "utf8",
  });
  if (result.status !== 0) {
    throw new Error(result.stderr.trim() || `git ${args.join(" ")} failed`);
  }
  return result.stdout.split(/\r?\n/u).filter(Boolean);
}

export function discoverChangedFiles(
  repositoryRoot: string,
  level: ScopedValidationLevel,
  base?: string,
): string[] {
  const staged = new Set(gitLines(
    repositoryRoot,
    ["diff", "--cached", "--name-only"],
  ));
  const working = [
    ...gitLines(repositoryRoot, ["diff", "--name-only", "HEAD"]),
    ...gitLines(repositoryRoot, [
      "ls-files",
      "--others",
      "--exclude-standard",
    ]),
  ];
  const scopedWorking = excludeUnstagedWorkstationDatabase(
    working,
    staged,
  );
  if (level === "changed") return [...new Set(scopedWorking)].sort();
  const revisionBase = base
    ?? (scopedWorking.length > 0 ? "HEAD" : "HEAD^");
  const committed = revisionBase === "HEAD"
    ? []
    : gitLines(repositoryRoot, [
      "diff",
      "--name-only",
      `${revisionBase}...HEAD`,
    ]);
  return [...new Set([...committed, ...scopedWorking])].sort();
}

export function excludeUnstagedWorkstationDatabase(
  files: readonly string[],
  stagedFiles: ReadonlySet<string>,
): string[] {
  return files.filter((file) =>
    file !== "data/mockups.sqlite" || stagedFiles.has(file));
}

function run(): void {
  const { values } = parseArgs({
    options: {
      level: { type: "string" },
      base: { type: "string" },
      file: { type: "string", multiple: true },
      list: { type: "boolean", default: false },
    },
    strict: true,
  });
  const level = values.level ?? "changed";
  if (level !== "changed" && level !== "revision") {
    throw new Error(
      `Unknown scoped validation level '${level}'. Expected changed or revision.`,
    );
  }
  const repositoryRoot = process.cwd();
  if (!existsSync(path.join(repositoryRoot, "package.json"))) {
    throw new Error("Scoped validation must run from the repository root.");
  }
  if (level === "revision") {
    process.stdout.write(
      "\n[workstation-update-maintenance] "
      + "node scripts/workstationProject.mjs require-update\n"
      + "  the repository update must be registered; Desktop startup remains available\n",
    );
    if (!values.list) {
      const maintenance = spawnSync(
        process.execPath,
        ["scripts/workstationProject.mjs", "require-update"],
        {
          cwd: repositoryRoot,
          env: process.env,
          stdio: "inherit",
        },
      );
      if (maintenance.error) throw maintenance.error;
      if (maintenance.status !== 0) {
        process.exit(maintenance.status ?? 1);
      }
    }
    process.stdout.write(
      "\n[workstation-database-parity] "
      + "node scripts/workstationProject.mjs check-if-present\n"
      + "  a local operational database must match its repository snapshot\n",
    );
    if (!values.list) {
      const parity = spawnSync(
        process.execPath,
        ["scripts/workstationProject.mjs", "check-if-present"],
        {
          cwd: repositoryRoot,
          env: process.env,
          stdio: "inherit",
        },
      );
      if (parity.error) throw parity.error;
      if (parity.status !== 0) process.exit(parity.status ?? 1);
    }
  }
  const files = values.file?.length
    ? values.file
    : discoverChangedFiles(repositoryRoot, level, values.base);
  const plan = planScopedValidation(repositoryRoot, files);
  process.stdout.write(
    `Scoped ${level} validation for ${files.length} changed file(s):\n`,
  );
  for (const file of files) process.stdout.write(`  ${file}\n`);
  for (const step of plan) {
    process.stdout.write(
      `\n[${step.id}] ${step.command} ${step.args.join(" ")}\n`
      + `  ${step.reason}\n`,
    );
    if (values.list) continue;
    const result = spawnSync(step.command, step.args, {
      cwd: repositoryRoot,
      env: process.env,
      stdio: "inherit",
    });
    if (result.error) throw result.error;
    if (result.status !== 0) process.exit(result.status ?? 1);
  }
}

const executedPath = process.argv[1] ? path.resolve(process.argv[1]) : "";
if (executedPath === fileURLToPath(import.meta.url)) run();
