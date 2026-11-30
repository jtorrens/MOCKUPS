# UX and UI

Status: normative.

Settings exposes **Review resource cleanup…** as a bounded maintenance action.
It reads the persisted pending list without executing it. Each explicit Retry
confirmation shows the resource label, exact original path and last error.
No pending task is retried by opening Settings or starting the application.
Successful record deletion with retained resource files reports that cleanup
is pending rather than presenting the record deletion as a failure.

## Two workspaces

The top-level navigation separates two user intentions:

- **Design** defines reusable visual resources, Components, Variants, Apps and
  Modules.
- **Production** assembles Episodes, Shots and Screens from those definitions
  and authors each Screen payload and animation.

Cross-workspace navigation is explicit. Opening a Usage reference or class
action activates the correct workspace, expands the exact tree branch, selects
the item and opens its editor.

Design and Production share one active Project. Only selecting a Project in
Design or through the Production Project selector changes that shared identity.
Selecting a global definition or another navigation node preserves it, and
Preview continues to use only that active Project's resources.
The selected navigation row uses the standard blue selection background. When
another row is selected, the active Project row remains visible with an amber
background. The last active Project is restored on the next application start
before Design, Production and Preview are prepared.

Both workspaces expose the same permanent **External Media** Project section.
It opens a read-only central inventory with the sortable columns **System
item**, **Absolute path** and **File name**. Selecting the system item routes to
the exact owning Component Variant, Module Variant, Test Values surface or
Production record and focuses its declared field or stable collection item.
Missing references stay visible. Media directories and Production Font family
directories show the directory path once and use `Media folder` or
`Font family folder` in the File name column instead of listing directory
contents.

Right-clicking the Absolute path or File name cell opens the same contextual
menu. It offers replacement of that exact media or font-family reference,
including a missing target, plus a separate `Show in Finder` action
when the target exists; opening the menu itself never reveals a file. File and
directory rows use their corresponding shared picker. A successful replacement refreshes the complete
inventory without resetting its active sort; cancelling leaves the row and
authored data unchanged.

## Three-panel shell

The desktop shell has:

1. navigation tree;
2. contextual editor;
3. Preview and Preview authoring.

`EditorWorkspaceCoordinator` owns the immutable session snapshot and decides
tree refresh, workspace, Production, root selection, embedded context and
revision transitions. `MainWindow` owns only visual composition, event wiring
and application of those transitions to navigation, editor and Preview hosts.
Each editor owns its domain fields and collections.

Responsive behavior protects the current task:

- dividers are resizable;
- the top-left navigation-panel action collapses the complete left panel and
  its splitter while retaining its exact expanded width;
- the action belongs visually to the Navigation header; while collapsed, only
  its narrow left-edge recovery rail remains;
- collapsing Navigation keeps Preview at its exact current width and gives the
  complete released width, including the hidden splitter, to Editor;
- restoring the panel, including after restarting the application, returns to
  the retained Navigation, Editor and Preview widths;
- an explicit routed navigation from Usage, Preview, an embedded reference,
  history or a newly created owner reveals the panel before selecting and
  bringing the exact tree node into view;
- the horizontal division between Preview authoring and Preview is resizable;
- compact widths preserve the selected editor and Preview controls;
- each panel owns its scroll instead of creating nested page scroll traps.

## Context and breadcrumbs

The editor header identifies the complete current context. For a Component or
Module it includes the selected Variant as part of the breadcrumb/context row,
aligned with status and lifecycle actions.

Changing between records of the same class keeps the same open card and scroll
level. Returning to another editor restores that editor class's session point.
This memory lasts only for the current application session.
Committing a scalar field keeps its exact editor card, registered control and
Preview-authoring surface mounted. The confirmed value updates that control in
place, while Preview or the immutable Production catalog refreshes through its
own revisioned boundary. A field that is named by layout visibility metadata,
emits a Runtime-contract change or changes declared collection structure
prepares only the required structural replacement; ordinary values never
reload the tree or replace the complete editor or Screen Payload surface.
Navigation is rebuilt only when its complete presentation changed. Loading
surfaces are reserved for transitions that do not already present that exact
owner.

A navigation request acknowledges the click immediately with the shared loading
scrim and the requested destination. The editor cue is outside both scrolling
viewports, covers the departing editor's controls, and does not take focus or
block navigation and workspace buttons. It is visible while a workspace's tree
and Preview context are preparing, not only after they commit. Root and embedded
editor preparation use the same scrim instead of a loading card inside the scroll.
Loading scopes are revisioned presentation state: an obsolete completion or
cancellation cannot dismiss a newer request's cue. Success removes its cue;
failure removes it and reports the existing preparation error. A no-op workspace
click does not cancel an editor preparation already in progress.

Component and Module headers expose compact Back and Forward actions after the
Variant actions. They traverse the exact sequence of Design editor visits,
including the selected Variant and embedded breadcrumb context. Navigation
restores the existing card and scroll memory but does not undo authored data,
Variants or Overrides. A new visit after moving back discards the forward
branch, missing owners are skipped and the complete history starts empty in
each application session.

## Cards and internal navigation

Cards represent meaningful owner groups, not arbitrary nesting. Shared metadata
chooses flat stacks, vertical child navigation or separated sections.

Tabs are used when the views are peers of the same task. Breadcrumbs identify
location; tabs change a local view; cards group authored ownership. These
patterns are not substituted for one another.

Embedded navigation actions use the shared compact action set:

- Variant selector;
- navigate to class;
- local Overrides;
- Forward state when declared.

Fixed Component boundaries do not ask the user to select a Component that the
contract already fixes.

## Preview authoring

Design places Preview authoring above the Preview in two horizontal tabs:

- **Test Values**
- **Preview**

Actor, media-file and media-directory controls in Design Test Values are
bounded selectors backed by the synthetic System Preview fixture catalog. They
do not open Project media browsers. The equivalent Production Runtime Inputs
retain their Project-owned selectors and browsers.

Preview combines the visual-context setup and the generic Preview controls in
one scrollable Design surface. Both sections retain their existing semantic
owners and state. Production uses the same combined Preview surface; its
production context and Shot transport remain visible within that tab.
Each utility tab can move independently between the original Preview utility
panel, vertically stacked groups below the central editor and its own resizable topmost
window. `PreviewControlsDockController` owns placement through declared dock
sites and one transfer operation. It moves the exact live content without
creating another authoring controller, Preview session or clock.
Tab and floating-header drags use one transaction. The header captures the pointer
on press so a fast move outside its bounds is still received. Below an eight-logical-pixel
threshold, input remains a click. Beyond it, a nonactivating lightweight header
preview follows the cursor; the live content, floating window and panel sizes
remain unchanged until release. A central group’s top/bottom edge and adjacent
divider insert a new independent group above/below it. A narrow insertion band
shows that result. The middle of a group merges the tool as a tab and highlights
the group body with “Add as tab”. The original right panel accepts tabs only.
An empty central area accepts the bottom band of the editor and creates its
first group. No side-by-side splits or arbitrary nested layouts are supported.
Each stacked group has its own selected tab and adjustable height. The shared
layout policy reserves a 120 px minimum for central groups; row proportions
share the available height with the editor. Empty groups collapse without
leaving a splitter targeting an invisible row. A temporarily empty group is
retained only while a floating or unavailable tool still references it, so window Close
can restore its exact last group. Unreferenced dynamic groups are removed.
Releasing outside all destinations floats or repositions the tool while
preserving the pointer’s grab offset. Escape or lost pointer capture removes
the drag preview and restores original group selections; no intermediate
placement is committed. Unavailability or a modal cancels an active drag.
Floating tools have one content header for dragging and docking. The return triangle
always restores the tab to its declared original Preview panel, independently of
the saved layout or last central group. Its tooltip names that destination.
Window Close restores the last group. Each dock group retains its detach
button. Tabs and floating headers have no placement context menu; insertion and
grouping are expressed directly through drop zones. Remaining tabs retain their
original order. The editor stays above the groups with its breadcrumb, cards and
scroll and recovers all height when no tool remains below it.
The common `EditorSukiWindowTemplate` integrates Suki chrome with Avalonia's
`PART_VisualLayerManager` control-template contract. The platform initializes
popup, light-dismiss and text-selector layers on that named part. The adapter
preserves Suki's exact named chrome controls and fails if the vendor template
already declares another layer owner. Window content is presented once through
the vendor presenter; a content DataTemplate must not wrap/re-present it.
The Preview title and rendered frame remain in the right panel. When no
available tab remains there, its utility region contracts to a small labelled
drop zone and releases the remaining height to the frame. Each group remembers
its own expanded height during the session. Content, internal selection and
scroll survive host transfers; playback continues through the existing owner.
Availability remains context-owned: an unavailable detached tab is hidden and
returns in its own window when available again. Unavailable docked tabs retain
their location and return in that group. The title follows the current
Payload/Test Values or Timeline context. Explicit authoring focus selects the
tab in its current group or activates its floating window; ordinary navigation
does not move it. Utility selection memory observes both dock groups.
Utility placement is workstation-local visual state in `window-state.json`.
`PreviewControlsDockController` captures and restores exact tab identities,
ordered central groups, selected tabs, divider heights and each floating tab's
return group and geometry. `EditorShellStateService` owns file serialization;
the shell only wires restore after opening and capture before disposal. The
optional `UtilityLayout` preference is absent until a layout has been saved;
without a saved layout the declared initial docks apply. A present layout must
contain every declared tab/root exactly once with valid group references.
Unavailable tabs retain their placement and preferred selection. Session editor
history may explicitly select a tab, but an absent history entry does not replace
the restored group selection. Editor cards, internal selections and scroll are
never part of this preference.

Application modals always take precedence over those topmost utility windows.
Before native presentation, the common modal presenter closes application
tooltips, flyouts and popups, temporarily removes topmost from every auxiliary
application window and disables those siblings. Every detached utility window is
also hidden for the modal lifetime because its native owner relationship would
otherwise keep it above the owner's modal surface; each window’s exact session geometry
and detached state are restored when the modal closes. `ShowDialog` then presents the
modal with its exact visible owner. Closing or failed presentation restores the
captured sibling topmost and interaction state once.

Closing the owner or quitting the application preserves detached placement; only
an explicit close of the utility window returns its tab to the last group.
Floating position and size survive application sessions. Before showing a utility
window, the placement owner constrains its size and screen-pixel position to the
current monitor working area, accounting for display scaling. If its saved origin
is no longer on a connected display, it uses the owner's current display. Native
minimum sizes still apply. This also applies after modal occlusion.
In Production, Fit, playback route, markers, canonical frame, reference mode
and the unlabelled Orientation selector share one compact responsive row.
Shot navigation follows directly below. The timeline slider occupies the
remaining width of the next row and its numeric current/maximum frame sits at
the right; no redundant Shot/Screen timeline label is visible. When Split is
active, its reference controls follow immediately below the slider.

The far-right Production transport action uses the shared Video icon to toggle
the selected Shot's resizable topmost reference-video window. Shot General
associates the video through the registered `VideoFilePath` Browse control.
The reference window starts muted and provides Audio, Set In and marker
actions. Its marker strip supports stable-marker selection and drag; the lower
text area edits the selected marker and the delete action removes it. The same
markers appear as amber ticks on the Shot slider and the selected Screen ruler
after In is marked. The video surface exposes no browser-native controls. Its
shared compact navigator owns previous frame, Play/Pause, next frame, a video
frame slider and current/total frame count. Until In, that navigator remains
independent so the author can seek and play to choose the exact frame. After
`Set In`, the same controls route to the shared Shot playhead and the window
labels the synchronized frame. Replacing the associated video clears its prior
In and markers.
Cancelling the reference picker is silent. A selected video that cannot be
associated reports an explanatory modal message and preserves the prior value.
Opening an authored reference whose file is missing or unavailable reports an
explicit error message while the window retains its `Sin media` presentation.

The Test Values view keeps temporary-data actions and Play/Restore controls in
a fixed upper surface. Every finite action also exposes shared previous-frame
and next-frame chevrons immediately after Restore. A compact numeric current
frame and read-only maximum frame sit between the chevrons. The numeric field
uses the shared compact numeric density rather than the form-field padding.
The generic action control places one compact full-width frame slider below
that transport row. It uses the same zero-to-maximum frame range and stays
bidirectionally synchronized with direct frame entry, stepping, Restore and
playback. Its host preserves the complete theme-owned thumb bounds while
overlapping the transport row vertically, so the track has no artificial gap
and the thumb is never clipped.
Play, Restore and both chevrons stay available while the action exists,
including during playback and at either endpoint. Restore holds frame zero. A
frame step or direct frame entry stops active playback and leaves the resolved
frame visible. Values below zero resolve to zero and values beyond the action
duration resolve to its maximum frame. The scrollable value groups remain
below, so playback actions stay visible while editing long input sets.

Production places the selected Screen Payload in the corresponding Preview
authoring area. Runtime Inputs and structured slots are edited beside the
result they control. Persisted payload remains owned by the Screen. The utility
tabs use the order **Screen Payload**, **Timeline**, **Preview**. Screen Payload
keeps the animation activation glyph beside every animatable Runtime field, but
contains no Animation detail sections: activating a field creates its track and
the selected owner lane in Timeline is the only detailed animation editor. A
**Timeline** tab appears for a Production Shot or Screen. With a Shot selected,
it reuses the same timeline surface with one lane per ordered Screen, without a
General lane, Runtime collection lanes or animation detail editor. Screen lanes
may move before frame zero. A calculated Shot expands when a lane's complete
effective end moves beyond it; an explicit Shot may retain lanes after its
clipping interval. Only explicit-duration Screens expose their action-duration
resize edge. Each Screen block includes
its Shot-owned entry and inverse exit extensions as subdued diagonal hatches;
the hatch is clipped to the Shot interval. Overlaps and gaps remain
visible exactly as authored. With a Screen selected, Timeline
uses one compact transport
above a tick ruler, then a General lane and one labelled group per Runtime
collection with one lane per stable item. Collection groups are collapsible and
use the standard card affordance at the right (`>` closed, `v` open); their
expansion state is session-only. The complete tick band is the playhead's input
surface, while the line crossing the lanes remains visual only. The ruler is relative to the Screen:
entry transition and waiting appear before frame zero, content begins at zero,
and exit transition appears as postroll. Pre- and postroll use a subdued
diagonal hatch rather than authored-boundary guides. One uninterrupted playhead
crosses the ruler and every visible lane. It snaps to visible lane boundaries
and, when exposed, keyframes; a snapped playhead becomes amber. Item blocks use
a denser, higher-contrast diagonal hatch over the effective owner Motion/Fade
span at their leading edge and, only when they have an explicit outgoing
boundary, at their trailing edge. Its diagonal direction keeps it visually
distinct from the vertical boundary handles. The hatch does not change the
block's authored timing or editing behavior. Blocks can move horizontally and
can be shortened only from their outgoing edge. Their
edges snap to the playhead and the boundaries of other visible blocks, showing
one thin amber guide across the complete timeline while snapped. The active
block outline also becomes amber; when its detent is the playhead, the playhead
becomes amber as well. Collection collapse and zoom remain session-only.
Releasing an editable block commits through the collection's declared offset
or presence-duration field and refreshes Preview from the newly prepared
payload. The viewport always retains a session-only authoring horizon on both
sides of the effective Screen range, including when a collection item begins
before frame zero, ends after the Screen, or zoom changes. While an item boundary
is dragged, that horizon expands and the scale rebases the active drag so the
boundary does not jump in frame value. General, the content boundary and the
frame counter remain tied only to the independent Screen duration. Releasing an
item persists its declared offset or presence field without changing Screen or
Shot duration. The horizon itself is never persisted. An outgoing-edge edit
never scales owner clocks or authored keyframes.

Selecting General or any item lane highlights the complete lane, including its
label, and opens one Keyframes section after the final visible lane. The section
reuses the standard animation track and field editor but aligns its ruler and
markers to Screen time. The Keyframes editor lists tracks owned by the selected stable target. Each visible
lane shows its own enabled keys at their projected Screen frames. The selected
lane uses diamonds. Other lanes use hollow yellow circles as visual references.
Their displayed positions follow the lane when it moves; the authored values
remain relative to the lane and are not rewritten. Collapsing a collection
whose selected lane is hidden returns the selection to General.

Every serial collection-item block starts at its resolved position in the
Screen. In relative mode, a declared pre-duration field is edited as a signed
gap from the prior block's sequencing edge: positive separates, zero joins and
negative overlaps. In absolute mode, the editor shows `Start frame` and lane
movement writes a frame relative to the Screen start. The Conversation Screen
Payload exposes this choice as `Position from Screen start`; switching it keeps
all messages at their current positions. Collections without a positioning
declaration keep their existing behavior. Stack State lanes instead span
the Screen and show filled active intervals over a subdued hatched inactive
range. Multiple filled intervals on one lane represent re-entry. Their shared
In/Out boundaries edit the existing selector keyframes.

A compact scale control shares the transport row and aligns to its right edge,
followed by the same Shot reference-video action exposed in Preview. The action
opens or hides the one shared reference window; Timeline never creates another
video controller. The ruler and lanes retain the complete remaining width. Its larger thumb,
visible center tick and pointer detent restore `1:1`, where the viewport is
exactly the declared Screen range. Moving right zooms in; moving left zooms out
and reveals additional time before and after that range. Each scale change
anchors on the current playhead position. Scale and viewport are session-only.
Collection item entry may be dragged before Screen frame zero and its outgoing
edge may be dragged beyond the current Screen range when the expanded viewport
reveals it. Both values remain authored, while Preview and Render clip the item
to the independent Screen range.

The visible Preview utility headers remain in one horizontal row at the
supported 1040 px minimum and the 1440 px default window widths. Navigation
has a real minimum that preserves a clipped text column beside its complete
row actions, and the Preview column has a real minimum that preserves the
Production time slider. The upper Preview utility region also has a policy-owned
minimum height, so responsive wrapping cannot push that slider below the visible
region. These minima are independent of star sizing. If all three expanded
panels cannot satisfy them, Navigation collapses to its rail automatically;
resizing wider restores the exact session widths unless the user explicitly
left Navigation collapsed. The setup section uses
four columns only when its measured content width allows them, otherwise it
reflows to two rows and finally one scrollable column. Splitter movement, the
selected utility tab and session state remain intact across these layout
changes.

Preview state is visibly distinct:

- idle;
- resolving;
- preparing HTML;
- playing;
- cancelled or failed.

Repeated playback of unchanged input is immediate. Escape works during
resolution, preparation and playback.

Fixing a Preview context retains its exact visible breadcrumb and context label
through refreshes and editor or workspace changes. Releasing it keeps that
chrome mounted until the newly selected Preview context is ready.
Activating that retained context navigates through `EditorWorkspaceCoordinator`,
switches to its exact Design or Production workspace and opens the editor for
the item visible in Preview without releasing the lock.

In the interactive Preview, hovering a resolved element shows its exact
renderable identity. Right click pins that element and presents its ordered
rendered ancestor path. Every path level with an explicit authoring target is
selectable and carries the shared forward indicator; informational levels have
neutral styling and no indicator. Selection first fixes the current Preview
context with the same lock owned by the Preview chrome, then opens the exact
Screen Payload or Design owner and Variant followed by the exact nested
Overrides context represented by its declared slot chain. When that
target also declares an exact visible dictionary field, the completed editor
transition expands the unique top-level card containing that field and brings
it into view, including when the card was already open. A structured field may
also declare the exact stable item id that governs the rendered element; its
registered dictionary control selects that item without deriving it from the
renderable name or collection position. Full Component Variant references
cross to that referenced Variant as the new authoring owner, while
`ComponentVariantSlot` boundaries retain their current owner and append their
declared local Overrides path. A Runtime collection slot first resolves its
exact collection field, stable item and declared slot field through the
registered Runtime control, then opens that same local Overrides context.
This explicit focus supersedes pending session
scroll restoration only for that navigation. A missing or ambiguous
field-to-card or field-to-item match reports a warning and never falls back to
a label, prefix, position or first match. A level without an explicit target is
disabled and reports that it has no associated editor. The interaction never
derives authoring context from a renderable id, primitive type, label,
hierarchy position or visual geometry.

When the exact field belongs to an internal editor section, the shared section
navigator selects that section before revealing the field or stable collection
item. This applies equally to every Screen Payload and Test Values collection;
the structured-collection host expands the exact stable item and the focus
controller never infers a section or item from a concrete field name. A
successfully resolved Preview-authoring focus also activates its Screen Payload
or Test Values utility tab; the previously locked Preview remains mounted as
the retained visual context.

When a visible value originates in Screen Payload and is explicitly forwarded
through Component Runtime Inputs, the leaf row navigates back to that exact
Runtime field and stable collection item. Its surrounding rows may still lead
to the Component Variant or local Override that owns their appearance. A
cross-workspace destination switches the editor workspace only after Preview
has retained the original context with its session lock.

The shared Preview transport exposes one Loop toggle with a visible checked
accent state and an accessible name. All Design action, Screen Timeline,
keyframe and Shot transports observe the same `PreviewPlaybackState`; changing
visual hosts does not fork that state. Loop starts off in each session and
repeats the complete current Preview scope, not a selected lane or only the
remaining frames after Play. It does not affect exports or authored data.

When a finite action completes with Loop off, its final frame remains visible and Play
becomes available again. Play repeats the same initial-to-final action without
repreparing unchanged frames. Restore returns to the captured initial state.
Moving the authoring surface between visual hosts does not leave either
transport control disabled.

## Render Queue

Every Shot row keeps one compact Render action visible independently of
selection. The action remains enabled when no output route is currently
available: it still opens the add modal, shows the local Actor and defaults,
derives the route from the Project contract and stable Shot number, and
explains a missing workstation root in place.

The Project Production Output card exposes the explicit Shot Managed switch.
Manual mode keeps the workstation root and current naming/route fields. Shot
Managed mode browses a workstation-local `production.json` and presents only
workstreams and folders declared by that document, without interpreting their
meaning. Its resolved optional suffix is informative. Episode association is
an optional selector ordered and labelled by external Episode order. Shot
association is an optional selector filtered by the owning Episode's exact
external id and labelled with canonical Shot names. Clearing a Shot association
immediately restores manual output; missing referenced items become visibly
free while retaining their identity for later recovery. Project state
distinguishes not associated, setup incomplete, associated and connected, and
associated but disconnected. A disconnected association keeps its captured
Episode path segments, destination and naming values but cannot create or
refresh selectors.

That modal owns only creation of a new batch. Actor is informative and
immutable. Device, Theme, appearance, output mode, predefined route and base
name are explicit. Every new batch starts with Light appearance and MOV ProRes
4444 with alpha; changing either value affects only that new batch. The route
control shows the resolved relative directory,
whether manual or Shot Managed, and proposes the first available option
when no prior selection applies and has no arbitrary folder alternative. The
proposed automatic version and final
child names update before enqueue. A missing physical route directory does not
disable the form: the render worker safely creates missing subdirectories from
the frozen manual or Shot Managed route when the job starts. The root itself
must already exist; symbolic links, files in the route and escapes are rejected.
The modal paints its loading state before draft preparation and output-path
inspection. Database reads and filesystem probes remain cancellable and run
outside the UI thread; initial control population triggers one proposal pass.

Confirming the modal creates independent `PENDING` Light/Dark live plans without
preparing frames. **Render pending** captures the exact pending set and launches
those children sequentially. Each child enters `PREPARING` only at its own
execution start and reads the latest authored data. Its stable determinate bar
shows the exact Screen, prepared and remaining frames, not rendered output.
Cancellation affects that child; jobs enqueued later wait for another launch.

Production also exposes a permanent **Render Queue** section alongside
Episodes and Production Data. Its central panel remains accessible with an
empty queue or without a configured local Production Output root. It groups Light/Dark children by batch
and shows phase, frame progress, errors and final output. Pending or active
work can be canceled; retry creates a pending live plan and reads current data
at execution, without retaining a prior snapshot; completed work can reveal its output; terminal history can be
cleared. Each job row and progress control remains mounted while values change;
render progress is monotonic and cannot visually restart on every frame.
Pause lets the active job finish and prevents the next pending job from
starting.

The **Production Data** card lists Actors, Devices, Production Fonts, Themes
and Production Palette Colors. The last editor shows the fixed System color
name and edits only the current Production RGB. System Palette identity and
lifecycle remain a separate Design editor.

## Lifecycle consistency

Tree lifecycle actions acknowledge activation before awaiting persistence. A
bounded dialog opens through `EditorModalWindowScope.ShowPrepared` with a
loading message and no enabled accept action; the same dialog then presents
its prepared confirmation, selection or Dictionary form. Closing it cancels
queued reads and prevents late results from publishing. Preparation errors stay
in that dialog with Close available. Creation, duplication, Add Screen and
deletion share this lifetime. Native modal ownership, including nested dialogs,
keeps the dialog above the exact visible owner without snapshotting, hiding or
reloading the resident Preview. Preview is not a modal occlusion participant.

Deletion reads current typed Usage once before confirmation. It does not reload
the tree or prepare the Production Preview catalog merely to ask a question.
The persisted command still enforces current deletion rules. A successful
mutation performs its one normal atomic tree/catalog refresh. The shared
operation presenter suppresses the Navigation/Editor scrim whenever a native
modal is active. Waiting for confirmation is not execution and shows no activity.
After Delete is accepted, the same modal owns progress through the write and
refresh, blocks closing during execution, and retains errors with Close available.
The shared `ExecuteConfirmed` lifecycle closes it only after success. Preview
remains stable; no second progress surface appears behind a modal. Non-dialog tree commands use the same activity lifetime. `dialog.open`,
`dialog.prepare` and `editor.operation` diagnostics distinguish native opening,
preparation, queue wait and worker execution without including user decision
time in preparation measurements.

An action may be available in more than one useful context.

When an action is valid both in the tree and editor, it uses the same label,
rules, result and confirmation in both places. Rename is therefore consistent
between Design and Production surfaces.

App and Module definitions expose Rename by default. An App with the declared
Module-creation capability also exposes Add Module and opens the shared
dictionary-backed creation form; Apps without that capability expose no Add
action. The Module tree row exposes Add Variant and creates it from that
Module's protected Default Variant. A Variant
row exposes Duplicate, which clones that exact Variant, plus Rename and
conditional Delete. Component Class and Component Variant rows follow the same
creation-versus-duplication distinction. Other records expose only actions
allowed by their exact owner and Usage state.

Changing a Component or Variant reference in a polymorphic Content Stack slot
always replaces the slot's local Overrides and Runtime document with fresh
values from the new exact Variant. Runtime values from the previous reference
are never retained by matching shape or field name. When the owning Module
Variant is used by Screens, the editor asks for confirmation first; acceptance
reconciles affected Screens by declared stable identities, preserving unrelated
values, items and tracks. Only removed destinations lose their animation tracks.
The Variant and all affected Screens save atomically; validation failure keeps
the previous authored state.

Usage links show their exact Production ancestry below the source name:
Project / Episode / Shot for a Screen, and the corresponding parent path for
an Episode or Shot. The existing referenced-field label remains a separate
line. The shared Usage query supplies that path from relational ownership,
independently of the active Project; labels wrap at the available width.
This is presentation metadata only and never changes navigation or selects a
different Project automatically. The Usage card and deletion confirmation use
the same link presentation.

Deletion confirmation presents each blocking Usage reference as a navigable
link. Activating it closes the dialog, switches workspace when necessary,
opens the exact tree branch and selects the owner.

## Selection and Overrides

A selector displays the current complete Variant. Crossing into another class
chooses its protected Default Variant only at that explicit boundary.

Overrides are local and visible through the shared action. The UI never hides a
class change, silently replaces a Variant or manufactures Overrides from
position.

A read-only referenced value may still own editable local Overrides. In that
case its selector remains disabled while the shared Overrides action remains
available; value editability never disables independently declared boundary
actions.

An Overrides action is neutral white while its boundary has no local
Overrides, and Restore is absent. Whenever any descendant local value is
authored, the boundary label and Overrides action become amber and an amber
Restore action appears immediately to the right; this remains true when that
value equals its inherited value. Restore clears the complete local boundary
recursively. Inside the contextual editor, each authored field label is amber
and its own Restore removes only that field.

That state propagates through dictionary containment: structured-collection
fields, their owning card icons and internal-navigation entries are amber when
any descendant boundary contains authored Overrides. A container does not gain
its own Restore unless it owns an inheritable value; descendant Restore remains
the operation that clears the descendant document.

Every Overrides action that reveals editable dictionary fields is contextual
editor navigation. It publishes one exact coordinated context, breadcrumb,
central card set and session view-memory key. It never opens a modal, utility
window, parallel panel or temporary editor. Modals remain bounded confirmation,
selection, import or search workflows and never host persistent dictionary
authoring.

When that context represents authored Component Overrides owned by an editable
Module Variant or Component Variant boundary, the header exposes `Convert
overrides to variant…`. Its required confirmation form collects the new Variant
name and states that the parent reference will change. Accepting creates a
complete, unlocked, unprotected Component Variant from the currently referenced
Variant plus this boundary's Overrides, updates the exact owning Variant to
reference it and clears only this boundary's Overrides. Nested component
boundaries retain their own Overrides. Cancellation performs no write, and
contexts without authored Overrides or with a locked owner do not expose the
action.

The action is enabled only by a declared `ComponentVariantSlot` boundary.
Structural slot metadata may locate nested contexts, but never acts as an
alternate value-kind or persistence route.

Bounded modal dialogs reach native `ShowDialog` only through the shared modal
lifetime presenter and use their exact visible owner. The presenter dismisses
transient application surfaces synchronously and proceeds directly to native
presentation; it never waits behind Preview or other queued dispatcher work.
It temporarily lowers and disables visible sibling windows, while Avalonia's
owned `ShowDialog` contract alone establishes the native modal relationship.
Its `finally` boundary restores captured sibling state after close or failed
presentation. No concrete dialog, timer, native window-level override or
reactive focus recovery participates in window ordering.

Record creation that needs explicit values uses one shared modal generated
from `RecordCreationDefinition`. Every scalar is rendered by its registered
Dictionary control; the confirmation action stays disabled until the complete
definition validates. Actor, Theme and Shot do not own creation dialogs.
Import, refresh and bounded selection remain distinct operations and their
navigation labels state that operation explicitly.

Design begins with one permanent **Projects** navigation card. Its header owns
the declared **New project** action and remains available when the database has
no Projects. Its content is an expanded tree of Project rows; each row selects
that Project and exposes Rename and Delete, but never another Add action. The
shared Dictionary-backed creation modal collects the Project identity, frame
rate and manual Production Output fields, then reloads and selects the new root.

The global Design sections—Apps, Component Classes, System Palette and Icon
Themes—render once using the active Project as their exact Preview and asset
context. No Project is selected by tree order. External Media is likewise shown
once for that active Project. Changing the selected Project in Design or
Production replaces that contextual section set in both workspaces; global
sections are never duplicated once per Project. Project Delete always shows its destructive
confirmation; persistence either removes a Project with no Shots or reports
that its Shots block deletion.

Within each Episode, the Production navigation tree presents Shots in stable
alphabetical order by the authored Shot name. Creation order and persisted
`sortOrder` do not determine this navigation projection.

Production hierarchy transfer uses one modifier-owned drag gesture.
Command-drag copies a Shot onto another Episode or a Screen onto another
existing Shot; Option-drag moves the same source types. The valid destination
receives an amber outline, the operation appends there and selects the resulting
node after the atomic tree/catalog refresh. The mutation remains active until
that refresh completes; navigation expands the destination ancestry and brings
the copied or moved node into view before completing the command. Plain drag,
mixed Command+Option drag and an invalid or same-parent destination perform no
mutation.

Declared `RecordReference` Overrides use this same action and standard
inherited controls. Their metadata declares the referenced class, sparse local
document and exact field set; shell and shared editor services never route by a
concrete field, record or owner pair. Screen Device Overrides retain their
Screen-local non-geometric values when the Shot Device changes; each field's
Restore removes only that local value. The Screen and Device editors contain no
override-specific controls or branches.

Component and Module Variant editors also expose a flat `Overrides (N)` peer
view. It shows the standard controls for every locally overridden inherited
field owned by that Variant, across its declared embedded boundaries and every
declared Component boundary nested in structured collections. It hides
all inherited fields and all direct Variant fields. One path header identifies
each owning boundary. Fields with the same owner path share that header and
form one continuous compact group. The group fits the measured Overrides
viewport without horizontal clipping. Restore uses the normal field action and
the row disappears after the confirmed write.

## Structured collections

Collection rows display stable identity, useful summary and owner actions.
Add, remove, reorder, duplicate and State changes preserve ids and explicit
references according to the collection contract. All structural actions use
the shared collection command surface for both Variant and Runtime authoring;
an editor never implements a collection type's lifecycle locally.

Every conversation message exposes one required Actor independently from its
incoming, outgoing or system direction. Changing direction preserves that
selection. Direction and the chat-level Actor expose standard animation
activation and discrete `hold` keyframes; resolving a direction keyframe
immediately applies the complete corresponding Bubble appearance.
Every scalar Runtime field of each Button in the message actions Icon Row uses
the same standard activation and discrete `hold` keyframes. Text, icon, sizes,
Badge values, colors, `enabled` and `pressed` remain independent tracks under
the stable message and Icon Row item identities; Variant selection, item ids,
order and collection structure do not expose animation activation.
Each message also exposes the Boolean `Show actions`, animatable only with
discrete `hold` keyframes. Its transition reveals the Conversation-owned
external Icon Row and displaces the Bubble according to direction: right-side
actions for incoming/system and left-side actions for outgoing. The Bubble card
selects the actions Icon Row Variant, gap and timing, but this row remains a
sibling of Bubble and is distinct from Bubble's internal optional Icon Row.
The icons carry no editor command. Authors use the existing message visible
duration to place an Out when the visual action should remove the whole message;
the normal Out Motion and reflow then apply to Bubble and actions together.
The Conversation Layout card exposes `Messages reflow timing` as duration and
easing only. It controls both the upward/downward displacement that closes a
message gap and the auto-scroll that accommodates a newly visible message;
message presence and composer viewport Motion remain separate fields. The
Conversation Screen Runtime Timing group exposes `Reflow at message Out start`
as a Boolean, disabled by default. Disabled starts gap closure after Out
completes; enabled starts it on the same frame as the message Out Motion/Fade.
While both run, the exiting message moves with the same reflow as the adjacent
messages and disappears only when its Out completes.

## Animation UX

The selected Screen shows its effective local range while Preview retains the
absolute Shot playhead internally. Its internal keyframes remain relative to
the action origin after transition and delay. Keyframe selection and drag use
one standard interaction. Owner, target and field identity remain visible
enough to avoid position-based editing.

The animation authoring playhead and its keyframe lane are one compact control:
a directly draggable, ticked frame ruler whose vertical cursor begins at the
tick baseline and reaches the lane, with only a 2–4 px visual gap between them.
Its compact head terminates at the tick baseline and its visual line has a wider
invisible pen/touch capture area. Both share the identical
horizontal extent, excluding only the session-only `+` horizon action, so frame
positions have one unambiguous visual meaning. The selected track is
distinguished with compact amber diamonds; keyframes from other tracks remain
small circles and the current-frame marker is blue. These tracks always share
the exact temporal owner: a Screen field uses the Screen ruler, while fields in
one collection item use that item's local ruler from its first appearance.
Different collection items never share a lane. Every authored keyframe,
including frame zero, is editable and filled; labels never depend on Unicode
glyph coverage.

The Shot General card exposes the shared boundary Transition through the
registered Motion control used by Components and its exact Duration through the
registered integer control in frames. The Screen General card exposes only its
Action delay. Playing the Shot resolves each lane independently: the declared
direction drives exit and entry comes from the opposite edge, while action time remains fixed
during both boundary intervals and the delay. Alignment is a user-authored
timeline decision; the editor does not repair overlaps or gaps.

Play and Restore apply to the currently visible authoring context. Cancelling a
drag or playback returns to the current authored frame without writing
temporary values.

## Input behavior

Text and numeric fields follow standard desktop selection for mouse, Wacom Pen,
touch and keyboard. Double click selects the full numeric value. Text and numeric drafts persist on Enter or focus loss. Shift+Enter inserts a line break in multiline fields. A typing pause never commits. Every desktop
slider uses the shared input behavior: native mouse, touch and keyboard remain
intact, while primary Wacom Pen press owns a stable capture across the full
track from the initial press. Pen motion keeps only the latest value and applies
it at render priority, while release commits the exact final position
synchronously without retaining an event backlog. Shared
text input behavior suppresses native contextual editing popups, including
those produced by compound numeric templates, while standard keyboard
cut/copy/paste shortcuts remain available. Shared action buttons and icons are
reused throughout; editors do not invent alternative chrome for an existing
operation.
