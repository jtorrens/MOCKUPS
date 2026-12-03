# Validation and enforcement

Status: normative.

## Validation principle

Architecture rules are executable wherever a stable check is possible.
Documentation describes ownership; validation prevents a future change from
silently restoring a second owner, implicit route or invalid persisted shape.

Runtime boundary regression checks include compiler-negative consumers for
unversioned Design writes and raw Preview registry dispatch, exact mutation
engine callers, immutable Override contexts, publication only after successful
persistence, stale Design rejection, and identity-based transient snapshots.
Behavioral tests cover declared field transitions with different collection
schemas and real Design default promotion and Production panel retention.
Override regressions exercise two concrete Component fixtures through one live
addressed store: independent openings, intervening authoring edits, stable-item
reorder, delayed confirmation, failed edit/Restore, deleted items and replaced
Variant/Theme references. Real shared controls must restore without emitting a
second save event, and flat Overrides must consume that same owner path.

Validation workspaces pair their disposable database with a copied external
icon library. Mutating an isolated icon must not change repository or workstation
resources (`repositoryValidationPipeline.test.ts`). Desktop fixture contexts
resolve that library from their database, using the same path contract as the app.

Nested Runtime preparation is covered by `textInputBarRuntimeConfig.test.ts`,
`conversationModuleResolver.test.ts` and `runtimePreviewDocumentContract.test.ts`;
removing the common child preparation fails both Text Input Bar and Conversation.
Production snapshot preparation is exercised by the isolated pinned Preview,
workspace navigation and responsive shell tests.

### Contract-to-test coverage map

This is a navigation map to executable owners, not a claim that every possible
violation is detectable. Update the relevant row when a contract changes; extend
the existing owner rather than creating a second guard or validation route.

| Contract | Executable evidence | Required breach or observable result |
| --- | --- | --- |
| Screen transparent edge | [Device gradient regression](../../tests/animation/deviceModuleTransparency.test.ts) | Top and bottom select opposite mask endpoints and exported SVG pixels have complementary edge alpha. Variable placement follows transformed, clipped foreground toward the selected edge. |
| Screen editor Shot composition | Desktop `Shot Play prepares transparent frames before starting its clock` | Selecting each overlapping Screen in the editor prepares its owning Shot over the Screen range with both ordered layers at the overlap. |
| Screen transparency during Shot overlaps | Desktop `Overlapping Screens preserve each layer's background in Preview and Render` | A transparent Conversation above a Reel retains the Reel wallpaper in both HTML paths. The exported pixel between media and gallery matches the opaque Reel rendered alone at the same frame. |
| Screen timeline layer markers | Desktop `real Preview shell layout remains usable at 1040 and 1440` | Switching between General and an item keeps both sets of projected keyframes in their own rows and selects one editor. |
| Production timeline frame shortcuts | Desktop `Production animation activation keeps Payload and navigation mounted` | Routed arrows outside the Preview step the playhead. An editable text control retains its arrows. Shift+Right on an empty frame leaves the playhead in place. At a keyframe it advances both the persisted stable key and the playhead. |
| Keyboard special-key vector content | `atomicTemporalComponents.test.ts`: `Keyboard Shift Backspace and Emoji remain theme-independent vector glyphs in normal scaled and popup states`; `keyboardPopupGeometry.test.ts` | All three keys require exactly one vector glyph even with an empty Icon Theme mapping, including pressed popups, and no painted special-key text. Restoring theme lookup or the text branch fails the glyph-type assertion. Existing geometry checks retain the continuous popup silhouette. Test execution requires authorization. |
| Embedded target-action transport | `collectionStackComponent.test.ts`: `embedded Runtime actions reject filtered entries and inferred play identities` | Option and toggle targets with explicit stable ids preserve prepared transient play/time values in active and inactive states. Missing target identities and non-target play identities still fail. Restoring unconditional play-id validation rejects valid target commands. Test execution requires authorization. |
| Audio Play geometry shared by Preview and Render | `atomicTemporalComponents.test.ts`: `Audio Play uses centered vector geometry independent of playback and font metrics` | Multiple sizes and playback positions require a centered path primitive with no text on its circle or glyph. Restoring the typographic Play character fails the primitive assertions. Pixel parity remains a manual native Preview/export check; test execution requires authorization. |
| Preview update feedback before queue admission | Desktop Media/Notification `Design actions consume queued edits and retain exact ownership`; `Preview owner changes clear presentation without clearing same-owner frames` | A held operation gate still exposes the mounted `Actualizando preview…` status in the shell message box immediately after a Runtime edit. Overlapping activity ids retain the resident view and only the last completion clears status. Removing admission activity fails the two-fixture visibility assertion. Native Variant/Payload review covers publication and errors; test execution requires authorization. |
| Preview lock workspace ownership | Desktop `pinned Production Preview keeps its active Screen while editing Design` (also in isolated UI selection) | Actual lock controls release and immediately repin a Production Screen from Design before queued preparation publishes. Selection transition must not throw and the resulting Design authoring owner cannot be a ModuleInstance. Restoring the assignment of the Production key to active Design identity fails this transition. Execution requires test authorization. |
| Bounded Design frame requests | Application `latest editor requests replace only adjacent pending work`; Desktop Media/Notification `Design actions consume queued edits and retain exact ownership` | A held operation gate receives 200 seeks: only the final adjacent request may execute. Running work, intervening writes/steps and another owner retain submission order. Both real mounted action sliders retain the requested thumb and publish the final frame with at most two successful preparations, rather than one per value. Removing replacement admission must fail the preparation-count assertion. The coordinator and controller select these UI regressions explicitly. Compilation does not claim execution; tests and negative controls require authorization. |
| Shared Module floating sections | [Social Post and Reel](../../tests/animation/socialPostModule.test.ts), [Video Call](../../tests/animation/videoCallModule.test.ts), `ModuleSectionLayoutContract` | Both owners consume exact layouts; floating/hidden sections reserve no flow space, Reel Media covers the Screen below its sections, and all eight message/input/keyboard visibility combinations remain independent. Restoring floating reservation fails the unchanged-media/participant bounds assertions; incomplete or unknown modes fail explicitly. Test execution and native/pixel review are separate evidence. |
| Generic Module Runtime collections | [Social Post](../../tests/animation/socialPostModule.test.ts), [Video Call](../../tests/animation/videoCallModule.test.ts), Desktop `collection item presentation summarizes configured fields`, `ModuleRowCollectionContract` | Both real resolvers and renderables consume zero, one and four rows; missing prepared membership fails. Runtime titles stay ordinal despite authored names. Independent Media survives Gallery changes and missing mediaSource fails. Selection includes both Modules when shared row owners change. Tests are authored coverage, execution requires authorization. |
| Social Post Screen emissions | [Social Post layer ordering and per-Screen events](../../tests/animation/socialPostModule.test.ts) | Two posts target distinct emoticon item tracks at the same local frame, and each post can hide its particles. Disabling and re-enabling the shared layer preserves the emission, between Media and the action icons. |
| Social Post Screen labels | `Social Post two Reel Screens persist independent labels without changing Variant` in [Desktop integration](../../tests/Mockups.Desktop.Tests/Program.cs), [independent Screen projection](../../tests/Mockups.Application.Tests/SocialPostRuntimeLabelTests.cs), [Content Row Button modes](../../tests/animation/contentRowComponent.test.ts), [Social Post prepared labels](../../tests/animation/socialPostModule.test.ts) | Two actual Reel Screens are created through the shared workflow in a disposable database. Distinct action and footer labels survive reopening, Production preparation and HTML rendering; the entire Module config, Variant metadata and Design defaults remain byte-identical. Two Screen values plus explicit empty text survive stable-id reordering and Variant text changes through the shared projection. Content Row preserves icon/text/iconText; Reel consumes action and footer Runtime labels. Reintroducing a text structure binding breaks the Screen assertions; forcing icon mode breaks the child-label assertions. Shared Content Row changes select Social Post, Video Call and Application coverage. |
| Button and Label shadows | [Button glyph and Label shadow combinations](../../tests/animation/atomicTemporalComponents.test.ts) | Independent switches apply the Theme shadow to the masked icon and text in all four combinations. |
| Button Label position | [Button geometry and strict values](../../tests/animation/atomicTemporalComponents.test.ts), [Reel embedded Buttons](../../tests/animation/socialPostModule.test.ts), `ButtonComponentConfigContract`, TypeScript union | Four positions assert ordering, centering and content bounds for fixed/content sizing. Missing/unknown positions fail. Reel asserts bottom-positioned nonempty Labels through its exact embedded Overrides. Reversing top/bottom breaks ordering assertions. The selection owner includes both direct Button and Reel when Button changes; test execution requires authorization. |
| Decorative accents | [shared recipes and two prepared owners](../../tests/animation/visualAccent.test.ts), TypeScript clock arguments, existing owner-timeline regressions | Button and Surface Stack consume identical hold activation, preserve measured bounds and child transforms, and produce repeatable frames at equivalent FPS. Unknown types and absent activation fail. Disabled is neutral and enabling the cycle adds no duration. Removing the transform wrapper fails the child/box assertions. The common helper selects shared Preview coverage; execution and pixel/native review remain separate and require the applicable authorization. |
| Test Values minitimeline and Play/Pause | Desktop `Runtime action controls reactivate after playback and visual-tree reattachment`, `Preview Loop shares controls and repeats prepared Design actions`, and Media/Notification queued Design action regressions | A routed mouse drag moves the real thumb to an integer frame. Two real prepared action owners retain the target through pause, resume from the selected interior frame, and replay from zero only at completion. Restoring the unconditional start-at-zero assignment fails the resume assertion. The scoped selection includes the shared control, session, binding and slider behavior. Regressions require explicit test authorization; native platform review remains separate. |
| Cursor independence from message presence | [Conversation frame regression](../../tests/animation/conversationModuleResolver.test.ts), `Conversation cursor keyframes preserve message presence, Motion, reflow and composer timing`, and [Bubble cursor coverage](../../tests/animation/bubbleComponent.test.ts) | False/true/false/true keys change only the forwarded cursor value for incoming, outgoing and system messages, both reveal modes and composer enabled/disabled. Before In and at Out the message stays absent; while present, Motion, reflow, sibling timing and composer match an unchanged-cursor baseline. Restoring cursor-based suppression fails the visible-message comparison. Execution and negative controls require explicit test authorization. |
| Conversation delivery after text completion | [Conversation frame regression](../../tests/animation/conversationModuleResolver.test.ts), `delivery waits for text completion and preserves resolved status values` | Incoming, outgoing and system status stays hidden before text completion and uses resolved status at the exact boundary, for base write-on and explicit text tracks with a shifted message origin. Later false visibility still hides it. Removing the visibility gate fails the pre-completion assertion. Execution requires explicit test authorization. |
| Assembly and Preview ownership | [compiled graph guards](../../tests/architecture/dotnetProjectBoundaries.test.ts), [Preview graph guards](../../tests/architecture/previewModuleBoundaries.test.ts) | Forbidden dependency edges and negative compiler consumers fail; registries only route prepared documents. |
| Conversation Variant origin and sender identity | [Conversation frame regression](../../tests/animation/conversationModuleResolver.test.ts), `Bottom-origin Conversation and custom senders` | Checks chronological positions, viewport anchoring, independent sender labels and palette colors, and the shared avatar. |
| Bubble Actor label direction visibility and color | [Bubble Preview regression](../../tests/animation/bubbleComponent.test.ts), [strict config regression](../../tests/Mockups.Application.Tests/BubbleConfigTests.cs), [Conversation identity gate](../../tests/animation/conversationModuleResolver.test.ts) | Two Variants cross local Overrides with each direction switch, master switch and parent visibility gate; enabled labels produce renderable nodes and Actor color. The rendered name uses Bubble incoming/outgoing/system text colors in Light/Dark when Actor color is disabled; restoring Label color selection fails the final text-node assertion. Missing/nonboolean switches fail even when disabled. Conversation retains the group/individual gate without a direction veto. Selected by the Bubble resolver/renderable/config/scaffold and Conversation resolver owners; execution and negative controls require explicit authorization. |
| Production Runtime declared traversal | [Traversal regression](../../tests/Mockups.Application.Tests/ProductionRuntimeTraversalTests.cs), `RuntimeInputContractTraversal` | Component item and explicit item Runtime boundaries request and validate only actual Actor values, preserving Design source metadata. A negative control restores the fixture Actor inside each declared boundary and requires the isolation diagnostic. Scoped creation selection includes this regression and `Production nested Runtime preview ignores Variant source Actors`, which prepares the persisted notification Screen at frames 0 and 20 and checks resolved Actors and rendered HTML. The Content Stack forwarding regression uses two collection ids different from their forwarding field ids and requires the Production values to reach config. |
| Module Content Stack horizontal padding | `SystemCompositionModuleConfigContract`, [Content Stack layout regression](../../tests/animation/componentStackComponent.test.ts) | None, nonzero and oversized spacing tokens produce bounded inset viewports in the actual Module renderable. Missing Variant padding fails explicitly. Shared module owner selection includes this regression; suite execution requires authorization. |
| Audio Variant-owned badge | [Audio/Bubble rendering regression](../../tests/animation/bubbleComponent.test.ts), [strict Audio config](../../tests/Mockups.Application.Tests/AudioConfigTests.cs), `AudioComponentConfigContract` | Two Audio Variants, icon/text and enabled/disabled badge states reach both direct Audio and Bubble in an individual chat. Resolved badge configuration and painted icon/text must agree; restoring Bubble suppression or Runtime reads fails these assertions. Missing, malformed and out-of-range Variant fields fail even while hidden. Schema 39 removes the seven retired Audio Runtime declarations and promotes current values to complete Variants. Scoped Audio owner selection includes Application and direct/embedded Preview coverage. Execution and negative controls require explicit authorization. |
| Bubble multimedia spacing and audio avatar policy | [Bubble Preview regression](../../tests/animation/bubbleComponent.test.ts), [strict config regression](../../tests/Mockups.Application.Tests/BubbleConfigTests.cs), `BubbleComponentConfigContract` | Image, sticker, video and audio with whitespace text omit the Text Box and have identical media-only geometry in all four positions; captions restore it. Two Bubble Variants cross local Overrides, both chat gates, three directions and the Audio master switch; the rendered audio avatar retains the exact message Actor while outer avatar/name remain hidden in individual chats. Missing/invalid policy fails in C# and Preview. Restoring the old audio/video text reservation or unconditional individual-chat avatar suppression breaks these assertions. Schema 38 requires explicit policy in existing complete configurations. Scoped Bubble selection includes both suites; execution and negative controls require explicit authorization. |
| Bubble message size by direction | [Bubble Preview regression](../../tests/animation/bubbleComponent.test.ts), [strict config regression](../../tests/Mockups.Application.Tests/BubbleConfigTests.cs) | Distinct incoming/outgoing/system tokens cross Variant and local Overrides into Text Box measurement; explicit typing size wins. Missing direction fields and invalid tokens fail the current config owner instead of inheriting Text Box size. Execution requires explicit test authorization. |
| One effective property document | [Runtime preparation](../../tests/animation/runtimePreviewDocumentContract.test.ts) | Animation > Runtime > Override > Variant, including false/zero/empty; undeclared or missing required inputs fail; two concrete owners share the contract. |
| Screen units across embedded layout boxes | [Surface helpers](../../tests/animation/previewSurfaceHelpers.test.ts) | Nested boxes of different sizes retain root Screen scale and identical shadows; using the nested width instead fails the scale assertion. |
| Framed Media and participant border geometry | [generic adapters](../../tests/animation/desktopRenderableHtmlAdapter.test.ts), [Call Participant](../../tests/animation/callParticipantComponent.test.ts), [Video Call](../../tests/animation/videoCallModule.test.ts) | HTML and SVG retain the same outer box and radius with an inward border. Component and Module fixtures require background, Media, final border and overlays in order across main, grid and PIP participant sizes; moving the border below Media or dropping the rounded owner clip fails. |
| Linear Label text | [Parameter animation](../../tests/animation/parameterAnimationResolver.test.ts) and [active-frame editor values](../../tests/Mockups.Desktop.Tests/Program.cs) | Single-line and multiline fields agree on decimal precision, descending counters, clock rollover and incompatible text at intermediate frames. |
| Media visibility | [Media and Gallery](../../tests/animation/mediaCutout.test.ts) | A hold key hides the entire playing video component, including controls and cutout, while retaining its source and viewport. Hidden Gallery items retain their count and omit cutouts. |
| Media cutout and ordered alpha compositing | [Media/Gallery and adapter pixels](../../tests/animation/mediaCutout.test.ts) | Missing video sources do not load; image zoom leaves the hole fixed; Gallery forwards one hold value to every item. Actual HTML/SVG pixels assert alpha zero through ancestor backgrounds, retained overlays, translated geometry and rounded clipping. Replacing destination-out with hidden image paint leaves opaque pixels and fails. |
| Empty Runtime text on collection creation | [Desktop integration registry](../../tests/Mockups.Desktop.Tests/Program.cs), `RuntimeInputDefaultsUseValueKindOwner` and Conversation/Video Call Test Values lifecycle regressions | The actual shared Add action publishes declared text defaults as strings, including empty text; whitespace survives conversion and an optional empty icon remains null. Reintroducing blanket empty-to-null conversion fails the string assertion. |
| SQLite connection admission and UI test teardown | Desktop `SQLite context connections never create a missing database`, `flat Variant Overrides include only local inherited fields`, and pinned Preview regressions | Normal and validation connections reject absent files without creating them. UI test windows await their real `Closed` event before fixture deletion. Reverting normal connection mode to `ReadWriteCreate` fails the absence assertion. |
| Forwarded state reads and authored transitions | Application `forwarded states reconcile only during contract mutations and reject invalid reads`; Desktop `forwarded runtime collections expose slot state actions` | Two metadata shapes reject invalid state/origin and mutation of already-invalid content. A real Design Variant deletion reconciles persisted Screen content before Preview and database reopen; Design action transport retires its old target. Restoring the former read-time replacement makes the invalid-read assertions fail. |
| Stable collection identities and time | [collection projection](../../tests/animation/runtimeCollectionProjection.test.ts), [nested mutation regression](../../tests/Mockups.Desktop.Tests/CollectionIdentityRegressionTests.cs), [owner timeline](../../tests/animation/runtimeOwnerTimeline.test.ts) | Opaque item identities and ordered arrays survive projection; mutations consume the prepared nested target graph, fixed boundaries retain identity, and movement preserves local keyframes. |
| Exact Production context | [Desktop integration registry](../../tests/Mockups.Desktop.Tests/Program.cs), `Shot Device and Screen Theme resolve independently across Production` | Changing Actor/Device cannot substitute a Screen's authored Theme. |
| Persistence-free frames and multi-Screen Shots | Same Desktop registry: `Production frame evaluation and signatures never reread persistence`, `Production playback prepares gaps and multiple Screen boundaries`, `Preview dependency catalogs preserve required Variants and rendered output` | Prepared frames/signatures do no further reads; lazy ranges, gaps, overlaps and scoped dependencies retain correct output. |
| Preview presentation lifetime | [real browser pixel regression](../../tests/Mockups.Desktop.Tests/webPreviewBrowserChecks.mjs), Desktop registry's owner-change and obsolete-result checks | Same owner retains resident pixels until ready; departure clears; stale work cannot publish; re-entry, morph and transparent frames work. Three disposable HTML mutations must fail the exact intended assertion. |
| Animation action feedback and retained Payload | Desktop registry `animation actions acknowledge pending writes and recover after failure`, `Production animation activation keeps Payload and navigation mounted`, and `Module Instance animation store preserves current documents and explicit writes` | Mounted buttons show pending before write completion, reject repeated input and recover on failure. Real Production activation retains Payload controls and tree identity after Preview refresh. Single-Screen ranges equal full Shot ranges across current fixtures. Regressions are registered for focused selection; execution requires explicit test authorization. |
| Usage Production breadcrumb | Desktop registry `Usage breadcrumbs show exact Production ancestry without changing navigation` | Real query results for multiple Screens match their Project/Episode/Shot ancestors. The mounted shared links display those paths and the field label; activation preserves the exact workspace and node id. Omitting or substituting the path fails the text assertion. |
| Tree actions and immediate prepared dialogs | Desktop registry `tree deletion prepares its dialog immediately and refreshes once`, `Application modals preserve Preview and displace siblings`, `presented editor operations own the shared loading scrim` | Real Screen and Actor delete controllers open a modal before a blocked Usage read completes, expose no Delete while preparing, perform no pre-confirmation reload, show no execution activity while awaiting confirmation, and retain the same modal with progress until the single post-write refresh completes. Closing preparation cannot reopen it. Nested native owners and displaced utility windows restore correctly; resident Preview remains mounted. These are compiled regressions; execution requires explicit test authorization. |
| Context menu dismissal | Desktop registry `Suki windows dismiss context menus on outside clicks` | Real Suki main/utility surfaces open a context menu and dispatch an outside pointer click through the window; the menu must close without replacing content. The regression requires `PART_VisualLayerManager`, exactly one logical occurrence of the content and real popup opening/dismissal. Replacing the control-template integration with the prior content DataTemplate fails popup creation and duplicates logical content; this also breaks the four real Design defaults confirmation cases. Execution requires explicit authorization; native macOS review remains required. |
| Utility layout persistence | Desktop registry `utility layout survives a new session`, `shell window state persists only its exact visual contract` | Closing the real owner must reach capture with its utility still detached and must not cancel shutdown. Two fresh controllers round-trip serialized layout: ordered stacked groups, hidden Timeline placement/selection, visible floating content, return group and off-screen origin recovery. Duplicate tabs and missing return groups must fail validation before restoration. The shell state rejects undeclared authoring/session fields. Native close/reopen and multi-monitor scaling remain manual checks. Regression execution requires explicit authorization. |
| Independent utility tab placement | Desktop registry `Application modals preserve Preview and displace siblings` | Two real tab contents detach into distinct windows, remain the same instances, retain values, hide and restore together around nested modals, follow availability and title changes, and return independently in original order. From the central dock, each real return button restores its declared Preview home; Close retains its last-group semantics. Routed drops move both contents to the central dock, preserve the independent editor, publish selection from either group, restore the last dock after floating and retain height across availability changes. Edge drops split two real contents into separate stacked groups; center drops merge them again; returning all tools collapses the central area. Placement context menus are absent. Removing per-tab placement fails the second-window identity assertion. Routed pointer gestures for both tabs assert deferred placement and unchanged panel height, Escape restores selection, floating geometry remains unchanged until release, and floated tools expose one header. Scroll, playback, native pointer capture and display scaling require manual platform review. Regression execution requires explicit authorization. |
| Immediate selection feedback | Desktop registry, `rapid visual selection commits only the latest prepared editor` | A blocked preparation queue still shows the requested workspace immediately; subsequent record selections retain the newest cue outside scroll viewports; obsolete completions cannot clear it and an injected layout error exits loading. Navigation remains enabled. |
| Current data at Render execution | Desktop registry, `Render execution captures current data through the shared operation boundary` | An edit after planning appears in the next execution; a queued edit waits for the shared preparation gate and appears on the following execution. |
| Missing resources never substitute another source | [resource and identity regressions](../../tests/animation/architectureAuditContracts.test.ts) | Missing icons paint a red square at authored size; media cannot search another root or reuse an older successful video frame after extraction fails. |
| Atomic authoring and propagation | Desktop registry's Theme duration, Component Variant and Override promotion tests | Injected write failures leave all affected documents and durations unchanged, on temporary database copies. |
| Automatic bursts and Social Post media labels | [Emitter schedule](../../tests/animation/reactionEmitterComponent.test.ts) and [Social Post composition](../../tests/animation/socialPostModule.test.ts) | Independent Screen schedules share the same emitter Variant. Sampled frames check jitter bounds, stagger, overlap and repeatable choices. The screen-anchored Label keeps its position with the Media section disabled. Text and subtext sample independent tracks beneath reactions. |
| Event track authoring and frame projection | [Reaction Emitter](../../tests/animation/reactionEmitterComponent.test.ts), Desktop case `Design event keys follow the fixture transport and reset` | Variant-wide staggered and simultaneous bursts apply to repeated triggers and retain independent ages on direct seeks. Particles start at the same origin and retain distinct destination zones as other births appear and expire. [Social Post](../../tests/animation/socialPostModule.test.ts) checks that editing Variant placement moves the same particle at the same frame. Standalone emission starts at bottom center and travel uses root screen height. The Design field moves one item to frame zero, accepts an empty value to remove it, and resets to the stored sequence without modifying authored data. |
| Update admission and independent startup | [workstation tooling](../../tests/tooling/workstationProject.test.ts), Desktop registry `repository maintenance does not block read-only application startup` | An application marker rejects update begin before snapshots change; an update marker permits application access and successful read-only session preparation. Reintroducing either startup rejection fails the success assertion. Packaging bootstrap preserves an existing database while maintenance is registered. `runScopedValidation.ts` selects both owners for changes to either side. |
| Active rules and test selection | [documentation controls](../../tests/tooling/architectureValidationContracts.test.ts), [scope selection](../../tests/tooling/scopedValidation.test.ts) | Current schema and canonical index agree; exact known retired claims are rejected; build graphs and isolated UI consumers cannot be omitted by an earlier directory match. |

Screen creation's exact Variant requirement is covered by Desktop regression
`Screen creation requires Actors only from the selected Variant`. Disposable
Social Post and Video Call fixtures oppose the base and selected Variant's
Avatar/icon/empty slot kinds, assert the actual creation fields, reject missing
required Actors without inserting a Screen, then reopen the saved Screen and
check its exact Variant, Runtime projection and Actor value. Reverting either
creation step to Module base config must break preparation or completion.
The production Runtime and Variant owners select this regression through
`runScopedValidation.ts`; execution requires explicit test authorization.

Application regression `Node workers share their installation with child tools`
checks the resolved executable and child-only PATH, then starts a nested Node
process with only the resolved installation directory in PATH. A missing
directory prefix fails the PATH assertion; a different executable fails the
child identity check. Icon search and Chromium use that same process owner.
Their changes select the Application suite; native packaged icon search remains
a manual check. Suite execution requires explicit authorization.

The shared SVG media reader is covered by `previewAssetResolver.test.ts` with
Project and System Preview roots, exact file bytes and explicit missing-file
notices. The asset owner is selected by `runScopedValidation.ts`. Removing SVG
MIME recognition must fail the successful URI assertions; execution and negative
controls require explicit test authorization.

Text checks enforce bounded documentation and metadata contracts only. They do
not establish behavior or replace compiler/graph, integration or pixel tests.
Negative controls require the intended diagnostic; unrelated exceptions,
timeouts, missing dependencies and compilation failures do not count as proof.
They operate on disposable fixtures, never canonical data or production switches.
The Chromium pixel test does not prove native WKWebView/Windows WebView behavior.
Manual platform checks, external codecs and another workstation remain separate
evidence; do not claim them from a headless or single-machine run.

## Standard checks

Local agent validation is compile-only by default. Tests require explicit user
authorization, including at handoff, merge or push. When authorized, use the
narrowest applicable suite. To inspect the proposed revision scope without
executing tests:

```text
npm run test:revision -- --list
```

It derives the exact required checks from the changed semantic owners and
fails when any path has no declared validation owner. Passing every selected
check covers that declared revision scope; it does not prove unselected behavior.
Run the plan only when its scope is authorized. A focused run, compilation,
manual review and complete gate are different evidence and must be reported as such.

CI and explicitly requested complete local validation use:

```text
npm test
```

The public gate reads `data/mockups.sqlite` from the Git index
into a disposable file and supplies that path to every database-backed check.
It is also the only SQLite database permitted anywhere under `data/`;
historical, migration and parallel snapshots are prohibited repository
artifacts and the architecture gate rejects them recursively.
It never replaces, opens for writing or validates against the workstation's
active authoring database. Its disposable workspace exposes the repository
assets read-only at the same relative boundary used by normal Project
resolution. The internal `test:repository` command is owned by that wrapper
and is not the normal entrypoint.

It includes:

- desktop Preview bundle build;
- TypeScript type checking;
- desktop restore/build preparation before compiler-backed analysis;
- unused desktop-code analysis;
- typed startup classification for missing or invalid Preview bundles, missing,
  empty or invalid databases, read-only successful preparation and
  cancellation before session publication;
- exclusive visual-editor lease acquisition, exit before Avalonia construction
  for a concurrent launch and successful reacquisition after the first owner
  exits;
- per-context SQLite write coordination, covering an independent write while a
  second database gate is held and serialized concurrent writes inside one
  database context;
- UI-independent editor-operation coordination, covering worker execution,
  submission ordering and cancellation of queued work at session disposal,
  plus compiled constructor enforcement for every visual persistence writer
  and post-commit presentation reader, and failed Runtime Override persistence
  retaining the confirmed document without an early Preview publication;
- exhaustive `ValueKind` commit-policy coverage, free-form text and numeric
  drafts remaining unpersisted across a typing pause, confirmation on Enter or
  focus loss, Shift+Enter inserting a multiline draft break in the Desktop case
  `dictionary free-form inputs commit only on confirmation`, and continuous controls committing only their final interaction
  value;
- prepared root and embedded editor content, including compiled operation
  coordination, field and dictionary snapshot-only visual card construction
  and a headless rapid selection test proving that only the latest owner
  reaches the visual state;
- declared `RecordReference` Overrides using a distinct non-castable focused
  persistence port plus headless activation of the real shared action, proving
  one coordinator-owned context, exact reference breadcrumb, central cards,
  session view-memory restoration and no owned modal window;
- generic Override discovery and aggregation, covering
  `ComponentVariantSlot` fields inside structured collections, nested
  collection paths, amber propagation through field/card/internal navigation,
  and Restore persistence through the stable item path;
- exhaustive owner rendering for calculated embedded inputs and forwarded
  structured collections, rejecting duplicate Runtime storage keys and any
  effective collection field omitted by its complete declaration;
- shared modal lifetime, including the single presenter owning the exact native
  `ShowDialog` call, dismissal of transient surfaces and displacement of
  auxiliary siblings before that call, one-time restoration after close or
  presentation failure, nested owner preservation and absence of native level
  overrides, dispatcher deferral, polling or reactive focus recovery;
- Production tree Shot ordering by authored name rather than creation or
  persisted sort order;
- Preview authoring exposes no synchronous Runtime Input visual-construction
  or fallback-load method; the cancellable prepared surface is its only
  compiled entrypoint;
- prepared Preview visual context, proving that Device options and metrics,
  Theme options and Project media root form one read-only snapshot, and that
  the visual controller exposes only an operation-coordinated asynchronous
  refresh boundary;
- prepared Production Preview session data, proving exact Shot FPS, ordered
  Screen ranges, keyframes, Variant configs and Actor-owned Shot context, while
  preventing the visual controller from retaining timeline or Shot-context
  data sources, plus headless create/reload/select and failed-preparation
  regressions proving that a new Shot cannot reach Production navigation before
  its refreshed Preview session commits and that a strict catalog failure keeps
  the prior tree, catalog and selection;
- strict Shot reference-video documents, including relative and absolute video
  paths, nullable In projection, source-change reset, stable video-time markers
  and focused repository round trips, plus loopback byte-range streaming for
  large seekable local sources;
- generic Production hierarchy transfer, covering Command-copy and Option-move
  gesture intent, valid cross-Episode Shot and cross-Shot Screen destinations,
  aggregate identity replacement versus retention, Shot Manager release,
  preserved signed Screen origins and atomic calculated-duration synchronization;
- shared Component/Module Variant document commits, covering exact dependency
  propagation into nested Screen Runtime collections, retained item identities,
  authored values and tracks, and whole-aggregate rollback on a forced Screen
  write failure; Override promotion covers its new Variant, referencing owner,
  affected Screens and derived Shot durations in the same transaction;
- operation-coordinated Production playback payload preparation, covering exact
  frame order, preserved local frames, Actor and animation documents,
  cancellation, byte-for-byte read-only persistence and exact owner/frame
  lookup and covered-range reuse from the resulting immutable playback
  snapshot without signature recomputation;
- Preview Loop contract coverage: inclusive positive, signed and single-frame
  ranges; session-only shared toggle publication and visual reattachment;
  repeated prepared Design actions across distinct Component owners, without
  recapturing origins or preparing frames each cycle, and normal completion
  after disabling Loop;
- Shot playback with leading, intermediate and trailing alpha-zero gaps,
  complete empty intervals, contiguous Screens and overlapping Screen layers;
  prepared null frames remain successful exact-owner lookups, HTML/raster share
  the empty surface, and the real Shot Play command must prepare before starting
  its clock even when a gap exists. Read-only committed multi-Screen Shot samples
  verify the same preparation against independently requested boundary frames;
- operation-coordinated static Production payload preparation, covering
  worker-thread execution, latest-revision ownership, close-time cancellation
  and reuse of the already prepared playback frame rather than a visual-thread
  payload read;
- compiled header-constructor enforcement proving that breadcrumb and
  context-strip rendering cannot receive Component, Preview or timeline
  persistence ports and requires an exact prepared header;
- UI-independent `EditorWorkspaceCoordinator` tests compiled against
  Application alone, covering workspace selection memory, invalid/deleted
  selections, Production removal, embedded-context rebasing, worker-thread
  execution, public async-only loading, rapid workspace reversal, cancellation,
  disposal, obsolete revision rejection and session-only Design editor
  back/forward transitions across exact root and embedded locations, including
  forward-branch truncation and deleted-owner skipping;
- window-close Preview lifetime coverage, including cancellation of Design and
  Production preparation, ahead preload and playback timing plus release of
  frame-cache and external rasterizer resources;
- Component scaffolding contract, collision, no-overwrite draft
  materialization, semantic integration transaction, deterministic generated
  routes, persisted-spec adoption and integrated-owner verification tests;
- Module scaffolding read-only planning, exact child Runtime-contract
  derivation, duration-policy validation, non-overwriting semantic
  materialization, transactional integration and deterministic generated
  registry/dictionary/config/slot verification, including the explicit source
  Variant path used by derived nested Runtime collections;
- macOS display-aware launcher ownership and command tests;
- Preview and desktop animation tests, including failed and rapid desktop
  commands that prove rollback to the confirmed document and ordered
  composition over the latest successful snapshot, plus Shot-owned Screen
  entry/exit boundaries proving exact-duration inverse Motion, arbitrary
  multi-lane overlap, stable owner-local frames, frozen action time,
  post-transition action delay, effective Screen/Shot duration and strict
  current transition documents, including Shot-clipped outer preroll/postroll;
- headless Avalonia Preview shell visual-tree layout at 1040 and 1440 px,
  including real measure/arrange, panel bounds, tab headers, responsive Setup
  reflow and workspace restoration;
- headless Avalonia editor view-state navigation across record classes and
  embedded breadcrumb levels, including card expansion and post-layout scroll
  restoration by exact `recordClassId`, plus the header Back/Forward controls
  restoring both embedded breadcrumbs and root editor view state, scalar
  same-owner commits retaining the exact mounted card, registered control and
  Preview-authoring surface without a tree reload, declared structural fields
  replacing only after preparation, structured Runtime item text retaining its
  expanded card while refreshing metadata-owned presentation and natural
  timing dependents in place, and fixed Preview contexts retaining their exact
  breadcrumbs while their authoring identity resolves to the current canonical
  project tree;
- headless Avalonia List Item/List authoring surfaces, including Variant
  selection, stable-ID active-set and state Runtime values, shared List item
  dimensions, General plus promoted Content Set sections, compact Avatar/Label/
  Icon Row rows, ordinal-only List item navigation, exact nested child Runtime
  contracts, absence of duplicated child dimensions, collection add/duplicate/
  reorder actions, delayed nested commits retaining the moved stable item id,
  static Present plus its Presence playback action, distinct List and List
  Item boundary Motion ownership,
  repeated navigation across existing items without reparenting controls,
  active-set edits resolving the selected embedded Actor,
  horizontal containment with compact Runtime navigation, and collision-free
  rebasing of editable nested target ids while fixed boundary-local ids remain
  unchanged across parent add/duplicate operations;
- protected Default Variants remaining persistently locked while their edit
  unlock is session-only, with a new database session restoring the lock
  without a startup write;
- Incoming Call Avatar/Icon Row boundaries, independently authored placement
  and fixed structural Runtime reconciliation from zero to two Button rows
  while preserving matching stable-id values;
- generic Runtime action completion, visual-tree reattachment, repeat from the
  captured origin, Restore and exact prepared-frame reuse;
- manual Production Output naming, stable Episode/Shot codes, portable route
  derivation, strict read-only Shot Manager projection, exact Episode/Shot
  association states and retained provenance, canonical naming plus folder
  suffix, exact external Episode-path-segment routing, atomic same-Production refresh,
  offline resolution, missing-item free/recovery behavior, explicit manual
  behavior for free Shots, unsafe-path rejection, safe additive subdirectory
  creation and retained output folders on Shot deletion;
- Render Queue naming and shared Light/Dark version resolution, persisted live
  plans with no enqueue-time preparation, job-start resolution of the latest
  Shot and Screens, transient content-addressed frame preparation and cleanup,
  bounded one-frame consumption, local recovery, strict stored-route containment,
  no-overwrite publication, sequential child jobs, permanent Production
  monitoring with explicit closed pending-batch launch, later enqueues retained
  for the next launch, stable monotonic progress controls, job-start route
  materialization, exact ProRes/H.264 profiles, proportional even-dimension
  normalization for odd H.264 Device rasters, black-premultiplied alpha output,
  decoded ProRes 4444 opaque alpha remaining at its exact full-scale value,
  per-Screen authored Theme context in Preview and Render
  control, session-only checkerboard and alpha-channel inspection with compact
  switches whose track and thumb follow the checked state without duplicate
  labels, explicit Play/Pause transport glyph contrast, and an always-openable
  Shot add action;
- explicit Conversation text tracks retaining Keyboard and Text Input Bar
  presence for the outgoing write interval, plus message Out values preserving
  independent Screen duration and serial arrival;
- Conversation Screen-instance positioning conversion preserving every current
  message In in both relative-delay and Screen-local-start modes, with timeline
  movement writing only the active representation;
- explicit Conversation Actors on incoming, outgoing and system messages,
  direction changes that retain the same Actor, and hold tracks for message
  direction and chat Actor resolved from a prepared same-Project catalog;
- architecture enforcement;
- desktop application build.

The executable `Mockups.Desktop.Host` MSBuild target regenerates Preview
artifacts incrementally when a TypeScript, TSX, Preview JSON manifest or build
input changes, then refreshes their manifest for the current build. A separate
source stamp prevents manifest-only generation from accepting artifacts built
from another source hash. npm orchestration does not run a second implicit
generation step. Direct `dotnet build`, `dotnet run` and `dotnet publish`
therefore produce the same manifested bundle. Startup and tooling tests verify
its schema, source hash, required artifacts, per-file SHA-256 hashes and
aggregate hash. The desktop suite runs
in three fresh processes: `core`, native visual-tree `ui`, and manifest-wide
`exhaustive`.
This preserves complete coverage while preventing native UI state from leaking
between unrelated tests.

Architecture enforcement treats the Preview manifest as the complete executable
Component and Module catalog. It checks exact owner files, registry routes,
declared embedded dependencies and committed database parity. A matrix derived
from that manifest requires each owner contract, resolver, renderable, declared
embeds, registry route and committed fixture. The desktop integration test
renders every current Component and Module Variant at local frames 0, 1, 12 and
60; Component Variants are exercised in both Light and Dark. The explicit
Preview capability matrix inventories every root action, collection-item
action and frame-owned behavior, and validation requires exact parity with the
persisted Runtime contracts. Focused resolver tests characterize Motion,
write-on, playback, controls fade, reflow, key presses, authentication progress
and Cursor propagation through embedded boundaries, including non-measuring,
unclipped placement from the final visible-glyph line during write-on erasure.
Text Box validation also proves that a resolved line outside its painted viewport
cannot become Cursor's vertical origin. The manifest is a current
contract rather than a migration ledger; inert migration-state fields are
rejected.

The clean-checkout gate is:

```text
npm run test:cold
```

It removes desktop build outputs before running the complete validation. The
repository CI executes this cold gate so analyzer results cannot depend on a
previous local build. On Linux, the workflow installs Xvfb and WebKitGTK 4.1,
then runs the same gate on a virtual display so tests can construct the real
`MainWindow` and its native Preview WebView.

Available focused checks (execute only within the authorized test scope):

```text
npm run test:changed
npm run test:changed -- --list
npm run test:revision
npm run test:revision -- --base <git-ref>
npm run test:focus:preview -- tests/animation/<owner>.test.ts
npm run test:focus:application -- --exact "<Application test name>"
npm run test:focus:application -- --filter "<stable name fragment>"
npm run test:focus:desktop -- --exact "<desktop test name>"
npm run test:focus:desktop -- --filter "<stable name fragment>"
npm run animation:test:desktop:owner -- --owner "component:<manifest id>"
npm run animation:test:desktop:owner -- --owner "module:<manifest id>"
npm run test:guard
npm run check:architecture
npm run validate:contracts
npm run validate:generated
npm run validate:pipeline
npm run validate:retired
npm run validate:architecture
npm run test:architecture
npm run desktop-preview:build
npm run desktop:build
npm run desktop:db:validate
git diff --check
```

`test:changed` derives the iteration plan from tracked and untracked workspace
paths. `test:revision` uses the same ownership plan for the current workspace
revision; when the workspace is clean it compares `HEAD^` with `HEAD`, and an
explicit `--base` selects a larger coherent revision. `--list` prints every
selected command and its reason without running it. Repeated `--file <path>`
arguments allow a deliberately narrower inspection when the shared workspace
contains unrelated authoring data.

The operational workstation database is outside the repository and is the
canonical authoring authority. Every writing task starts with `npm run
desktop:update:begin`, which checks that MOCKUPS is closed, registers the
update, validates the database and atomically captures the baseline in
`data/mockups.sqlite`. `test:revision` requires that marker and then compares the
exact canonical and snapshot bytes. The snapshot is classified normally and
must be staged with every intentional persistence change. `--file
data/mockups.sqlite` may still select its exact validation owner before
staging.

Persisted-contract maintenance migrates only the canonical workstation
database. `npm run desktop:update:checkpoint` validates and snapshots that
migrated authority with the database closed. The marker never blocks application
startup. After validation and commit, `npm run desktop:update:end` requires
parity and removes the marker.

Desktop tests validate the snapshot before preparing a disposable test source.
Their required Production Shot and Screens are then created through the real
generic mutation owners in that temporary source, so normal authoring changes
cannot silently become test preconditions.

The committed Production Screen sampling test instead reads a disposable copy
of the original parity source, before those synthetic fixtures are created.
It renders the first, middle and last action frames in Light and Dark and
verifies byte-for-byte database preservation. It covers every Project by
default. An explicitly requested scope may select one exact Project id:

```text
npm run test:focus:desktop -- --exact "committed Production Screens render sampled frames without changing authored data" --production-project <project-id>
```

This selector applies only to that exact test. Unknown Projects and empty
Screen scopes fail. It never changes authored data, substitutes assets or
suppresses a failure inside the selected Project. Output reports the scope,
each checked Screen and the total number of rendered samples; an excluded
Project must not be reported as validated.

The scoped owner is conservative about coverage but never selects `npm test`
implicitly. A path without a declared validation owner stops immediately,
prints every unclassified path and requires the route plus its focused checks
to be added before validation continues. This makes validation ownership an
explicit current contract instead of hiding a missing classification behind
the slow complete suite. Shared boundaries expand the proposed coverage, not
the authorization. The complete suite runs in CI or when explicitly requested.

An exact Application or Desktop name, Preview owner or filter that does not
exist, an unknown selector or a filter that matches nothing fails explicitly.
Owner selectors use the exact stable manifest key, such as `component:label`
or `module:module.core.chat`; more than one `--owner` may be supplied in one
run. A local owner change starts with its owner-specific Preview and Desktop
tests. These commands reach Preview generation through the Desktop project
before running, so they cannot exercise stale web output.

Validation scope follows the changed owner:

- a concrete Preview contract, resolver or renderable runs its matching
  characterization files and only that manifest owner;
- a shared Preview helper, boundary, registry, renderer or bridge runs the
  complete Preview suite and manifest-wide render;
- an Application or Domain change selects Application tests plus Desktop core
  and isolated UI consumers of those shared contracts;
- a local Desktop behavior runs Desktop core coverage, adding native UI only
  for shared visual-tree, EditorShell controller or XAML surfaces; changes to
  the shared Desktop test assembly also retain its isolated UI group. Exact declared regressions replace
  the broad group when the owner has a stable mapping;
- project and MSBuild files select compilation and architecture guards before
  source-directory classification can consume them;
- persistence, parity data and referenced assets add read-only database
  validation;
- scaffolding, tooling and architecture paths run only their focused
  executable owners;
- normative documentation runs contract validation; non-normative
  documentation needs only the common diff check.

The manifest-wide Desktop exhaustive process is reserved for changes that can
affect more than one owner: manifest or registry changes, common Preview
helpers, generic renderer or bridge changes, shared resolver contracts,
persistence/schema/fixture changes, generated scaffolding, broad Desktop
surfaces, phase handoff, merge or publication. `npm test` and CI keep that
complete sweep, but local iteration never reaches it as a fallback. An
unchanged successful focused gate is not repeated; any
subsequent source, contract, database, asset or generated-file change
invalidates the applicable result.

## Architecture enforcement

Architecture validation has focused entrypoints:

- `validate:contracts` owns canonical normative documentation and archive
  isolation;
- `validate:generated` owns Component and Module scaffolding contracts and
  generated-artifact parity;
- `validate:pipeline` owns npm and CI orchestration;
- `validate:retired` owns only the finite exact path list for architecture
  surfaces that have been removed and must not return;
- `validate:architecture` owns compiler- and parser-backed dependency
  boundaries.

`check:architecture` aggregates those owners once. Important dependency rules
do not inspect source text. The .NET suite evaluates the actual MSBuild graph,
project references, package references and resolved compiler assemblies. It
also allowlists friend assemblies and external resources, rejects direct
assembly references, custom analyzers, external compiled source, custom SDKs
and project-local MSBuild imports, and compiles negative fixture projects that
must fail when a consumer tries to use a transitive Domain or SQLite
capability. An Application-only fixture must also fail when it attempts to use
the separately compiled synchronous persistence ports.

The .NET graph has one canonical exact matrix for every production project's
project and package references, plus one resolved-assembly matrix for
capabilities whose absence must be proven after MSBuild resolution. Layer-
specific prose tests do not repeat those same edges. The four negative compile
fixtures remain independent because they prove that forbidden source cannot
compile rather than merely restating the positive graph.

The Preview suite parses every
static, exported, import-assignment, `require` and dynamic TypeScript import
recursively with TypeScript module resolution, rejects computed module loads,
then derives permitted concrete owner edges from the current manifest.
Pipeline validation parses its ordered command stages and compares the exact
declared owner sequence. It does not accept a command merely because an
expected substring appears somewhere in it. Retired-contract validation names
only removed roots and executable entrypoints. Individual implementation
filenames are not architecture boundaries; project graphs, import graphs and
focused behavior tests own those rules. The shared validation context has
no implementation-source blacklist API; remaining text-presence checks belong
only to normative documentation, where prose is the contract being validated.

That structural suite also requires:

- the production persistence assembly contains no `SqliteProjectEngine` or
  other universal project object; `SqliteProjectSessionFactory` has no public
  surface or Application interface and publishes only the focused session
  ports;
- read-only startup contract checks belong to the internal
  `SqliteCurrentDatabaseValidator`, which exposes no public surface or
  Application interface;
- every session capability exposes exactly the public methods declared by its
  own port;
- Production, Design and Resource record-field adapters are pairwise
  non-castable and expose only their owner-specific contract;
- the generic `RecordReference` Override adapter exposes only its focused
  document contract and is non-castable with every scalar record-field adapter;
- Component-field adapters cannot be cast to Component-document adapters, and
  animation-write adapters cannot be cast to timeline-read adapters;
- test fixtures reach navigation through the focused navigation owner;
- Design, Production and Resources reads and writes cannot reappear as
  composition forwarding methods;
- Component document and embedded-boundary overloads exist only on their
  focused store;
- Component reference catalogs, Runtime contracts and reference validation
  cannot reappear as composition forwarding queries;
- Component Variant commands and reference details cannot reappear on the
  session or its factory;
- Module Variant fields, selection, lifecycle commands and effective Runtime
  reads cannot reappear as a composition facade;
- Module Instance Runtime writes, collection lifecycle, Production scalar fields,
  animation and read models cannot reappear as composition operations;
- Shot fields, Design scalar fields, Resource scalar fields and default path
  discovery remain on their focused owners;
- exact manifest owner files, categories and declared embeds;
- exact Component and Module registry parity;
- registries whose factory entries are direct owner calls without business
  conditions;
- generic renderers with no dependency on concrete Preview owners;
- filesystem imports confined to explicit asset and request boundaries.

Behavior is not owned by architecture validation. Strict Preview payloads,
dictionary and Runtime Input contracts, Variant references, Overrides, timing,
animation, UI interaction and Render Queue behavior belong to their focused
tests. The manifest-wide desktop test renders every committed Variant fixture.
Focused fixtures cover required Actor references in Audio and Avatar without
automatic selection or synthetic replacements, while preserving declared
optional empty references. Compiled Desktop checks also reject the unprepared
dictionary service and direct dictionary option dependencies in animation controls.
Design Preview checks require a persistence-free input-session constructor and
field set, prepare List and List Item values on the operation worker and preserve
immutable captures across later edits. Headless selection and close regressions
also cover the Design payload preparation lifetime. Collection UI tests await
the shared operation queue before checking consecutive nested edits and verify
creation against the declared Runtime owner Variant, even when no current item
uses it.
Compiled Desktop tests require every visual persistence writer, including
Runtime Input and Module Instance animation stores, to receive the session
operation coordinator and expose task-returning mutation methods.
They also require Production Screen preparation to carry the animation source,
Screen origin and duration together, and verify that the visual Runtime Input
store exposes no synchronous animation read path.
The same constructor rule covers persistence-backed resource pickers, preventing
new synchronous token queries from being wired directly into visual callbacks.
Headless UI coverage verifies that deferred cards perform no load while
collapsed and load exactly once across repeated expansion.
It also reverses the selected record while editor preparation is in flight and
requires the committed card owner to match the latest session revision.
Production payload regressions commit through real dictionary controls both
in Production and with that Screen pinned while navigating Design. They require
a refreshed Production timeline catalog without moving the playhead, changing
the pinned owner or remounting the payload and collection controls.
They wait beyond persistence for the prepared catalog refresh, repeat a
collection-field commit and require a structural mutation to replace the view.
Design defaults regressions use temporary databases and the real Dictionary
collection commit and defaults-confirmation actions for Conversation and Chat
List. Collection-only edits must enable saving even when the mounted document
is unchanged. Cancel preserves temporary edits; confirmed saving preserves item
identities and the edited values, leaves unrelated owners untouched, clears the
saved owner's transient collection and recognizes the new persisted baseline.
The editable-collection fixture also duplicates an item after editing it and
requires the new stable item to retain the current temporary values when saved.
Further Conversation and Chat List cases change scalar and collection values
after the confirmation snapshot, then require persistence to save only that
snapshot while later drafts remain dirty through another full Preview preparation.
The editable fixture also duplicates, moves and deletes items after capture.
Module and Component store tests inject SQLite failure and require no
acknowledgement or draft loss, then retry successfully and hold acknowledgement
open to prove the next operation cannot pass the gate. Unchanged confirmed values
are cleared while changed values and another owner's drafts remain intact.
Action-membership regressions prepare two independent collection contracts,
duplicate/reorder/delete items, return to an owner, remove its final item and
change one action contract. They require stable scalar drafts and surviving
action values, precise retirement of deleted action keys and restore snapshots,
and no whole-session reset for membership or isolated action-contract changes.
Target-overlay regressions use Media and List to require direct Test Values
edits in the effective Preview before Play, unchanged authoring during playback,
repeatable origin/Restore behavior and exact retirement after a target edit.
The real collection Dictionary tests inspect the prepared visual document as
well as the saved defaults. Real Media and Notification controls require queued
target edits to remain authored while Play uses a separate overlay, and Restore
to preserve a subsequent edit. Pending-frame tests release an old preparation
after a target edit and require that it cannot restart the retired origin;
an unrelated field edit must not prevent that action from starting.
Runtime document regressions add a declared field to both List and Notifications
and require their real resolvers to accept the prepared document unchanged.
Undeclared keys must fail at the shared preparation boundary, including nested
structured and embedded collections. Resolved reference, action transport and
boundary keys are accepted only through their metadata declarations. Current
composed collection fixtures cross that same boundary without local allowlists.
Sparse Test Values regressions use a Module and a Component on a temporary
database, visit two Variants, and promote defaults through the real owner store.
Returning to an unedited Variant and refreshing the mounted owner must expose
the new baseline while preserving unrelated edits. An explicit edit equal to
the current default must survive a later default change until Reset. Separate
scalar cases preserve null (when allowed), empty text, zero and false without
creating transient authoring merely by preparing the Preview.
Queued Test Values lifecycle regressions exercise real Conversation and Video
Call collection actions: a field edit followed immediately by two duplications,
then move/delete, an immutable Add prototype, a rejected mutation without publication and a subsequent
successful operation. Neither fixture writes its temporary values to persistence.
Both fixtures also hold the shared operation gate, enqueue an edit and duplicate,
then activate the real Reset button before publication. They require Reset to
discard both pending changes even when the owner initially has no temporary
values, preserve another owner's values, and retain an edit queued after Reset
with the original collection identities. The gate is always released in cleanup.
Design transport regressions exercise the real Media and Incoming Call Notification
Play and Restore buttons after pending edits. They verify the captured origin,
ordered frame selection/stepping and cancellation of commands from an old owner
after navigation, including a destination declaring the same action id. Both
fixtures preserve persisted defaults and exercise the shared preparation route.
Transport-isolation regressions duplicate real Media and Incoming Call Notification
Variants on a temporary database and run their identical action ids at different
frames. Returning to either owner must preserve its own playhead, selected
action and scrubbed/completed hold. Reset of another owner, including an empty
scope, must not emit a playback stop or change the active transport. Reset of
the active owner returns to its baseline and retires pending preparation, while
an unrelated Reset lets that preparation finish. Real controller-queue tests
also Reset an unvisited owner while the visible action holds a frame. Database
hashes must remain unchanged by all transport and Reset operations.
A declared editable nested fixture checks that child mutations and field edits
preserve the complete root, its siblings and the original source document.
Runtime scalar regressions queue Conversation item edits and duplication before
changing positioning through the real dictionary control, then verify item
identities, preserved starts and the relative/absolute round trip. A declared
two-collection fixture requires one publication of the mode and both converted
roots, rejects invalid fields/types without publication, and tests owner-exact
transient cleanup without an active Preview. List and List Item exercise scalar
preparation through the same worker contract. Production regressions retain the
mounted controls after root and item commits, including a pinned Screen in Design.
The C# startup validator and persistence tests own the complete staged SQLite
contract. Scaffolding read-only, collision, materialization and integration
behavior belongs to executable tests over temporary workspaces and databases;
generated validation compares deterministic artifacts exactly instead of
searching implementation text. The repository pipeline is an ordered
executable gate list with tests for order, early failure, staged-database
isolation and cleanup. Generated artifacts, documentation and CI keep their
separate validators.

Architecture enforcement reads only active documentation through one guarded
repository reader. It rejects absolute paths, parent traversal, alternate
separators that resolve outside the repository and every path below `docs/old`;
archive isolation is checked from active rules and active links without
consulting the sealed archive.

## Persistence validation

Database validation is read-only and confirms:

- schema version and expected tables, columns, indexes and foreign keys;
- exact JSON root kinds;
- exact Device metric objects and nested properties, including rejection of
  retired geometry and scale fields, incomplete Module transparency policies,
  separation of background opacity from the global gradient mask, the required
  minimum fully-opaque extent for variable starts,
  global Palette ids without a required RGB value in the same Production;
- the complete System Palette value set for every Production, valid System
  defaults and valid Production RGB values;
- complete Component and Module Variants;
- full reference formats and same-Project integrity through the same guard used
  by repository writes;
- required Shot Actor, its nullable Device override and each Screen's required
  exact Theme with same-Project Production context;
- strict Screen-local non-geometric Device override documents, rejection of
  geometry keys, per-field Restore, preservation across Shot Device changes and
  identical effective metrics in Preview and Render preparation;
- signed Screen starts, fixed calculated action duration, resizable explicit
  action duration, Shot-owned hatched entry/exit extensions, ordered overlap
  composition, Shot-clipped outer transition spans and transparent Shot gaps;
- exact Production Output settings and derivable Shot plans;
- declared font, icon and media assets;
- rejection of every direct Production Font reference outside Theme; authored
  typography uses only `theme`, `theme.system` or `theme.emoji`;
- manifest-to-row agreement.

Lifecycle and migration tests operate on disposable database copies.

Backup Hub integration regressions use a temporary vault and a disposable copy
of the parity database, passed through the same explicit vault owner as the
Host. They exercise public publication and restore services, not reflected
private replacement methods. No test may discover the real vault, rewrite
application-data environment variables or target the canonical database.
Publication is supported on macOS/Windows; Linux checks its explicit unsupported
platform result as well as portable handoff validation, cancellation and crash
recovery. These tests do not verify Backup Hub's external encryption/sync layer.
Additional fixtures interrupt decision staging, result delivery, rollback and
cleanup. They require immutable applied outcomes even when cleanup promotion
fails, identical result bytes after retry, retained rollback authority while
delivery is blocked, rejection of conflicting results and preservation of edits
made after entering cleanup-only state. A worker-thread regression and a real
headless confirmation dialog verify the disk/UI boundary separately.

Close-serialization regressions hold a write beyond the former three-second
timeout and require shutdown to remain pending without blocking its caller.
They also cover queued-work cancellation, rejection of duplicate closes/new
work, waiting for asynchronous cancellation cleanup, and resuming the queue
after a failed shutdown callback. Backup lifecycle fixtures verify that the
published snapshot contains the completed write and that a failed publication
permits further editing and a successful close retry, using only temporary data.

Resource-deletion regressions use isolated font and Icon Theme files. They
force record and token-mapping rollback, preserve pending cleanup across a
read-only reopen, retry interrupted file work, protect changed/new/referenced
files, reject root and symlink escapes and retain unavailable or foreign-platform
targets without touching another location.

Resource directory-transfer regressions exercise font and icon fixtures through
the same file owner: SQL failure, late retirement-outbox failure, explicit
recovery after commit/reopen, directory-only interrupted writes, empty nested
directories, changed sources, occupied/overlapping destinations and symlink
rejection. Icon Theme regressions also preserve mappings, stable rename ids and
explicit provider metadata, reject malformed manifests before writing and
verify that duplicate originals survive. All files and SQL rows are disposable
fixtures, never workstation resources.

Icon discovery regressions cover non-destructive refresh for Lucide and
Material, explicit non-token filenames, unavailable directories/files,
unlisted SVGs, exact-id relocation, stale import snapshots, first discovery,
duplicate identities, invalid manifests, symlink rejection and SQL rollback.
Resource recovery-notice tests exercise the real shared workflow with a native
headless window: committed cleanup versus uncommitted restoration, delivery
from a worker, observer-failure isolation and detachment on window close.

Focused resource-consumer regressions cover root Actor and nested Palette
keyframe references (including disabled keys) blocking deletion, Theme timing
changes updating only dependent Shot durations with late-failure rollback, and
repeated execution of the same render plan observing the latest committed data.
An edit queued during render preparation must wait for the complete preparation;
the next execution must include it. Asynchronous operation tests prove ordering
across awaits and cancellation through the same session lifetime.

Screen-write regressions force a late derived-duration failure and require
content, animation, metadata, lifecycle changes and Screen/Shot timing to roll
back together. They exercise more than one Module, reject scalar/item writes
when an existing track is invalid, and prove that unrelated Shot durations
remain unchanged.

Repository validation derives its pristine source from the staged parity
artifact. This keeps workstation-local Production Output roots and other local
authoring changes out of test expectations while still validating the exact
database intended for the revision.

Component scaffold verification has a narrower boundary than persistence
validation. It checks the development-owned integration surfaces, stable
Component Class identity and editor layout created by the scaffold. It never
compares later application-authored names, notes, config, Design Preview or
Variants with their initial scaffold values.

## Manual UI validation

Timing identity separation is covered by `BehaviorTiming separates local and
forwarding source identities`, including a negative control that rejects a
source alias as a missing local field. The projected child fixtures cover both
native and explicitly forwarded fields. The Screen render regression joins
rendered text nodes so authored line wrapping cannot cause a false failure.

Projected child Runtime ownership is covered by Application regression
`Projected child Runtime contracts expose complete independently owned Screen values`
using two differently named projection fixtures, and Preview regression
`Projected child Runtime documents cross only their declared stable boundaries`.
The latter rejects an incorrect parent identity as a bounded negative control.
The Application fixture also rejects declaring a child collection as parent
metadata, which would create a second persisted Runtime owner.
`RuntimeInputForwardingContract` owns declarations and parent/child projection;
`RuntimePreviewDocumentContract` guards the exact transport boundary before dispatch.
Schema 41 rejects the obsolete duplicated payload contract. The scoped selection
includes these owners and the existing Production nested-preview regression.
`Projected Screen child edits persist and render without duplicated structure`
reopens a disposable Screen after the shared persistence mutation and checks its
rendered caption and declaration-only parent payload.
It also prepares the animated state selector after stripping parent structure,
covering `RuntimeInputAnimationValueContract` option closure against the explicit
Variant source rather than a duplicate Runtime collection.
Manual review must edit both the root Actor and a child Runtime value through
Screen Payload, revisit the Screen and verify its rendered content.

Choose relevant checks for the changed contracts and report which were actually
exercised. This checklist is not a claim that every item ran:

1. Design selection, Variant change and class navigation;
2. temporary Test Values, Play, Restore and Escape;
3. fixed and polymorphic embedded Component authoring;
4. Overrides and explicit Forward presentation;
5. structured collection add, reorder, selection and deletion;
6. internal Content Stack, Surface Stack and Collection Stack slots and States;
7. Production Episode → Shot → Screen selection and context;
8. Screen Payload editing beside Preview;
9. keyframe selection, Wacom/mouse drag and playback;
10. Usage navigation across Design and Production;
11. tree/editor Rename consistency and destructive confirmation links;
12. resizable panels, compact layout and scroll restoration; detach each utility
    header independently, return by header drop, Return to panel and Close, cancel
    with Escape, move tabs between the original and lower central group, resize its divider,
    float all tabs, restore the default layout, switch Design/Production and open a modal while
    multiple tabs float. Confirm live playback and scroll survive transfers.
13. Production Output mode switch, manual nomenclature and root, local Shot
    Manager `production.json`, workstream/folder selectors, Episode-filtered
    Shot association, canonical generated nomenclature, explicit unassociated
    manual behavior, broken-association errors and retained output folders on
    Shot deletion.
14. Shot Render action on a pre-association Shot, Actor loaded before routing,
    automatic route proposal, Shot Device and exact per-Screen Theme/visual overrides,
    Light/Dark/Both naming,
    safe manual and managed job-start folder creation, missing-root rejection, queue
    progress, cancel/retry/pause and output
    reveal.
15. Shot reference Browse, missing/out-of-range `Sin media`, Set In, muted and
    audible playback, shared Shot/Screen scrubbing, marker add/drag/text/delete
    and marker ticks across Screen boundaries.
16. Screen Device Overrides opening in the central contextual editor with the
    exact breadcrumb, per-field Restore, retained card/scroll memory on return
    and no modal window.

Component-specific changes add an isolated Design case and a Production case
that reaches the same owner through a Screen payload.

## Windows package validation

For a Windows release, or a revision that changes WebView, child-process or
Preview transport behavior, validate from a clean `main` checkout on Windows
10 or Windows 11 with Node.js, the .NET 10 SDK and the current Microsoft Edge
WebView2 Runtime installed:

```powershell
npm ci
npm run desktop:db:validate
npm run desktop:publish:win
Copy-Item ".\data\mockups.sqlite" ".\data\.windows-smoke.sqlite"
& ".\out\desktop\win-x64\Mockups.Desktop.Host.exe" --db ".\data\.windows-smoke.sqlite"
```

The smoke test uses only that ignored disposable database. Confirm Design and
Production navigation, editor-to-Preview updates, playback, timeline input,
panel visibility restoration and routed navigation. Preview text must preserve
Spanish punctuation and accents, `áéíóúüñ¿¡`, a single-code-point emoji and a
multi-code-point emoji. Repeated selection changes must commit without a
five-second Preview pause, retain the last valid Preview on failure and leave
no MOCKUPS or Preview process after normal close.

After closing, remove only `data\.windows-smoke.sqlite`, confirm the worktree is
clean and report the tested commit, Windows version, CPU architecture, display
scale, tool versions, command results and any screenshots or exact failures.

## Delivery gate

A revision is ready for review only when:

- affected code compiles and every authorized check actually run passes;
- selected but unexecuted tests, untested platforms and manual-review gaps are
  reported explicitly; full validation is claimed only after `npm test` passes;
- `git diff --check` passes;
- no unintended code, database or asset changes remain;
- required parity files are included;
- the worktree is clean after the local commit;
- the latest validated app is open for UI review, or the handoff states why a
  UI launch is not applicable;
- on macOS, the open app was rebuilt, installed at
  `/Applications/MOCKUPS Editor.app` and launched through `npm run
  desktop:launch:mac`; a development process or pre-existing bundle is not a
  delivery artifact.

### Opaque collection identity coverage

- `RuntimeCollectionDocumentContract.CreateItemId` feeds the common Add,
  Duplicate and nested editable-item rebasing paths. Application regression
  `collection animation preserves fixed boundaries and exact declared paths`
  checks the opaque format, fixed-child identity, reorder stability and nested
  track rebasing for both direct and Runtime-document-wrapped collections.
- Desktop regression `collection mutations retain exact nested Variant
  identities and animation targets` uses two Screens and one shared Icon Row
  Variant. Its disposable negative control removes a nested persisted row while
  leaving a valid effective animation target: the raw mutation must leave that
  orphan, whereas the real shared persistence commit must duplicate, move and
  delete with complete target ownership and reopen successfully.
- Schema 28 retires the previous authored vocabulary through explicit
  maintenance, guarded by `SqliteCurrentDatabaseValidator`'s exact version check.
  Collection migration requires before/after rendered-pixel comparison, alongside
  array-order and local-keyframe preservation; name substitution alone is not
  visual validation. `scripts/runScopedValidation.ts` explicitly selects the
  nested identity regression when the shared identity or Screen commit changes.

### Timeline gesture geometry

`KeyframeDragSnapsToScreenGrid` covers the shared frame/pixel round trip at
multiple widths, signed frames and both marker sizes. The scoped animation
selection includes coordinate, drag, slider magnet and Screen timeline owners
and retains real UI animation publication cases. Geometry assertions alone do
not validate native capture loss, Escape or rendered alignment; manual review
must also drag Conversation and another collection owner, cancel both marker
and block gestures, and compare marker centers at several zoom levels.

Write-on editing selection is covered by `RuntimeControlsResolveActiveFrameValue`
for root and item targets, exact keys, interior frames and outside ranges. It
separately checks that resolved capture values remain partial. The shared
animation selection includes the value resolver and mounted animation UI cases.

### Theme token family selection

`ThemeTokenFamilyTests.CatalogAndMetadataStayComplete` checks complete spacing and
representative numeric/color family boundaries, checks Social Post and Video
Call margin metadata, preserves Runtime-to-binding family projection, rejects
unknown families, mixed family/options and truncated fixed lists, and preserves
an exact keyboard metric. `ThemeTokenSelectionContract` is the shared runtime
guard; catalog initialization and Runtime definition reads enforce it. Scoped
validation includes this regression for token, field, Runtime definition and
scaffold changes. Manual UI review must open the actual shared picker for spacing
and another family; a metadata-only test does not prove dialog publication.

Editable icon library persistence is guarded by the Host content graph (no
packaged editable icons), workstation maintenance tests (authored SVG survives
bootstrap/update and parity snapshot), and focused `Backup Hub` regressions:
SVG-only changes publish a backup; restore replaces multiple collections; an
interrupted directory swap restores both resources; unsafe archive paths fail
before extraction. `runScopedValidation.ts` selects these on either library
owner, Backup Hub or workstation lifecycle changes. All restore fixtures are
disposable and never target canonical authoring data.

Media playback regressions in parameterAnimationResolver, socialPostModule and
conversationModuleResolver cover static Play, owner/target isolation, source
offsets, pause/resume and reverse seeks. previewAssetResolver covers actual
video timestamps and final-frame clamping. The scoped validation selector includes
these consumers when the common playback clock changes.

Production tree Screen ordering selects the existing “Shot Screen tracks resolve independent lanes gaps and overlap priority” regression for the persisted order and prepared overlap layers. Check the tree controls separately at both ends of a multi-Screen Shot.

Screen offset coverage includes the signed instance write in the Screen transaction rollback regression. The frame composition boundary selects the Screen transition suite; verify signed displacement and viewport clipping by comparing composed Preview and Render pixels.
