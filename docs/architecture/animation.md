# Animation and time

Status: normative.

Embedded Runtime actions distinguish declared animatable play fields from
transient transport signals for `targetMode: option` or `toggle` commands. A
target command requires the target's stable field identity. If its play signal
is not a declared or explicitly forwarded field, collection preparation keeps
the already prepared signal and elapsed time; it does not invent a parameter
track identity for transport. Declared play fields retain the common animated
clock resolution and strict stable-id validation.

## One frame clock

Preview uses one absolute Shot playhead internally. Editors project that clock
into the selected Screen's local authoring scale.

```text
Shot frame
→ Screen origin
→ temporal-owner appearance origin
→ owner-local property frame
```

Frame conversion belongs to the common timeline. Editors, payload factories,
resolvers and renderers do not reproduce the formulas.

Shot reference video joins that same absolute clock only after its nullable In
is marked. Before In, the floating player's own native playhead locates the
reference frame. Persisted In and markers remain video-relative Project-FPS
frames; the common Production timeline then projects them to Shot and Screen
ruler frames. The floating player may drop visual frames to follow the shared
playhead, but it never becomes a second timing owner after synchronization.

Production Preview exposes a Screen-relative Timeline over that same clock.
Its visible range includes three contiguous zones: negative preroll for the
Shot-owned entry transition plus action delay, editable Screen content beginning
at frame zero, and positive postroll for the inverse Shot-owned exit transition.
The playhead may traverse all three zones. General remains the
Screen-duration lane. Collection-item lanes may be authored before or after the
content zone; the parent Screen still clips their resolved output outside its
own interval. Transition preroll and postroll remain parent-owned playback
context and use an unfilled presentation.

During write-on, a content-sized Bubble is positioned from its current visible
bounds on every frame. Right-aligned outgoing Bubbles therefore keep their
right edge fixed and grow towards the left; centered Bubbles retain their
current center and left-aligned Bubbles retain their left edge. The final
Bubble bounds remain reserved only for vertical message reflow.

Every write-on interval has one exact frame distribution. Its owner-local frame
zero contains no revealed grapheme. Frame one reveals the first complete
grapheme, independently of text length or interval duration. Every remaining
grapheme is distributed across the remaining interval so the final grapheme is
reached at the track end; a one-grapheme value therefore appears at frame one
and holds. Parameter-animation write-on uses the same operation distribution
for removals and insertions. Parent-owned Screen entry holds that empty frame
zero, and Screen exit holds the completed final frame; neither boundary retimes
the write-on.

Timeline edits commit through the existing temporal owners. Collection
movement writes the position field selected by its declared positioning mode;
outgoing resize
writes its declared parent-owned presence-duration field. Presence duration is
not retime and never changes the item's local clock, its sequencing completion
or its keyframes. Neither operation rewrites owner-local keyframes.
Collection item lifetime defaults remain collection-contract owned rather than
inferred from the Screen or collection name. Keyframes outside a resized item
or Screen range remain authored at their existing owner-local frames.

Each serial collection lane begins at the parent-owned position resolved by
the common owner timeline. By default, a declared `preDurationFieldIds` value
is the signed offset from the preceding item's sequence end, or from Screen
frame zero for the first item. Positive values create a gap, zero makes the
items contiguous, and negative values overlap them. A collection may also
declare `animationTimeline.positioning` with one Boolean mode input, that
relative-offset field and one absolute-start field. In absolute mode every
item start is a frame relative to the Screen start and sibling duration or
movement cannot displace it. Changing the mode rewrites the newly active
representation for every item in one owner operation while preserving all
current Screen-local starts; local keyframes are unchanged. Moving a lane
writes only the active position field. Collections without a declared offset
use zero.

A collection may declare `animationTimeline.presenceDurationFieldId`. Zero is
the explicit automatic sentinel: the item remains present through the end of
the Screen. A positive value is the number of Screen frames from the item's In
to its explicit Out. The collection's shared item Motion runs forward at In and
backward so that it completes at an explicit Out. An automatic Out coincident
with the Screen end does not start a redundant item exit; Screen Motion owns
that boundary. Presence never contributes to the owner's calculated duration.
Changing an Out therefore changes only that item's parent-owned presence
interval and never the Screen duration, collection sequencing or local
keyframes. The Screen boundary clips any portion before frame zero or after its
independent calculated or explicit duration. Conversation messages use this
contract and share one Motion recipe from the Conversation Module Variant.
An item's forward Motion/Fade clock starts at its own resolved In, including a
negative In. The Screen does not restart that clock at frame zero: when the
Screen first becomes visible, a preroll item is already at the progress reached
since its track In.

Conversation `Show Text Input` is non-sequencing Screen state, not a message
presence interval. It keeps the Text Input Bar for the complete Screen while
outgoing write-on alone supplies text; otherwise the Text Box owns placeholder
rendering. Keyboard presence remains tied to outgoing writing.

Conversation clips delivery-status visibility until the common owner timeline's
`text` completion frame, including explicit text tracks. At that exact frame it
exposes the resolved `statusVisible`, `status` and `statusText` values; false
visibility remains hidden. This message-owned visibility boundary does not
retime status keyframes or change authored values. Bubble receives the already
resolved visibility and does not calculate a second writing clock.

Each Conversation message also owns the non-sequencing Boolean
`Actions revealed`. It uses `hold` from the message owner start. A value change
drives the Conversation Variant's reveal timing while Conversation displaces
Bubble and reveals the external actions Icon Row on the direction-owned side.
The row and Bubble remain one temporal message: shortening that message's
existing explicit Out removes both through the shared message Motion and
reflow, while returning `Actions revealed` to false only closes the actions.

Conversation owns message geometry separately from message presence. Its
`Messages reflow timing` is one duration/easing contract for both keyed
vertical reflow after an explicit message Out and the vertical auto-scroll
needed when a newly visible message exceeds the viewport. The Bubble remains
the owner of its resolved appearance and the Conversation message Motion
remains the owner of Enter/Exit; neither owns sibling displacement. The Screen
Runtime Input `Reflow at message Out start` selects the disappearance boundary:
disabled starts sibling displacement when Out completes, while enabled starts
it on the exact frame that the shared message Motion/Fade begins. During the
concurrent interval the exiting message remains painted, combines its own
Motion/Fade with the same resolved reflow displacement as the adjacent
surviving messages and leaves the layout only when Out completes. At either
selected discrete frame boundary, the first frame consumes the first reflow
sample so no unchanged hold frame separates that boundary from movement.
When an advanced reflow reaches its final sample before the longer Exit
Motion/Fade completes, Conversation holds that final displacement through the
last painted Out frame. It never restores the pre-reflow layout between reflow
completion and the parent-owned disappearance boundary.
An appearance or viewport-overflow event that begins during that advanced Out
window does not replace its active reflow; the Out keeps its original start and
the target layout at track completion includes every message visible there.

## Temporal ownership

Every temporal entity follows one rule:

- appearance, disappearance, activation and selection are authored by the
  declared parent owner;
- an inactive field follows its owner-relative semantic origin and completion;
- once a field has an animation track, its keyframes use the local clock of
  the Screen or collection item that owns the field and replace that field's
  semantic origin and completion;
- moving or reordering an entity recalculates its projected Screen frames
  without rewriting owner-local keyframes;
- re-entry restarts parent-owned Enter/Exit Motion but does not restart the
  entity's internal timeline;
- stable ids, never indices, bind owners and tracks.

This applies recursively to Shots, Screens, stack slots, States, structured
collections and nested Components.

A Screen boundary is an independent Shot lane with one signed persisted
`start_frame`. Its reusable Motion is a local entry from transparency; it never
uses another Screen as an outgoing composite. After entry, the Screen consumes
its non-negative action delay at local frame zero and then starts its internal
timeline. Its effective extent is entry frames plus delay plus calculated or
explicit action duration. Calculated duration is fixed; explicit (`Free`)
duration is resizable at Shot level. Moving or resizing does not rewrite local
keyframes. Shot calculated duration uses the sum of effective Screen extents,
excluding the first entry and last exit and counting one shared transition for
each internal ordered Screen boundary, as its base aggregate. Its resolved
duration is the greater of that aggregate and the latest complete effective
Screen end from its signed authored start. An explicit Shot duration remains
authoritative.
The Shot interval clips Preview and render. Outside it no frame is produced.
Within it, gaps produce alpha zero and overlapping lanes resolve to the highest
ordered Screen.

The event clock and the visual Motion recipe have distinct owners. A child
Component Variant may declare its reusable boundary Motion, while the parent
still owns the appearance or disappearance event, its start frame and any
resulting collection reflow. List follows this rule: List Item defines how one
item enters or exits, List times `Present` and reflow, and List defines a
separate boundary Motion for the complete List.

A Runtime collection whose items use a config-owned presence Motion declares
that source as `animationTimeline.ownerPhase` with `kind: configMotion` and an
exact config path. `RuntimePreviewDocumentContract` hydrates it to
`resolvedMotion`; the common owner timeline and Screen Timeline consume that
same prepared contract. Resolvers never become an alternate timing-contract
source merely because they also paint the resolved Motion.

## Persisted tracks

Parameter animation is persisted only as version 2 tracks identified by stable
`fieldId` and `targetId`. Every keyframe frame is relative to its declared
temporal owner. A Screen-owned field uses Screen-local frames; a field owned by
one structured collection item uses frames relative to that item's internal
property clock.

Keyframe frames are signed integers in that owner-local coordinate space. A
negative keyframe is authored pre-roll: it never makes the owner appear before
its parent-owned appearance, but it participates in value resolution at and
after local frame zero. For example, linear keyframes at `-10` and `10`
resolve their midpoint at owner-local frame zero. Pre-roll alone never extends
the owner's calculated end duration. Every track contains at least one enabled
keyframe, but no frame—including local frame zero—has protected editing
semantics.

An inactive field keeps the semantic timing declared by its Module contract.
Activating a track transfers complete value timing to its keyframes: the first
enabled keyframe holds backwards, declared interpolation applies between
keyframes and the final keyframe holds forwards. Runtime and Preview do not add
the field's former semantic origin to an active track; only the temporal
owner's common entry phase remains outside its internal property clock.
Parent-owned visibility still clips the resolved value, so a local keyframe
never makes its message, item or nested owner appear early.

Moving a keyframe preserves its stable id, value, interpolation and enabled
state. Crossing another keyframe only reorders the track by signed frame;
interpolation is then evaluated between the new chronological neighbours.
Two keyframes in one track may not occupy the same frame. The editor exposes a
session-only left authoring horizon for pre-roll and a right authoring horizon
for post-roll; neither horizon is persisted.

An animatable field inside nested structured Runtime collections keeps the
outer temporal owner's `targetId`. Its `fieldId` is the complete dotted stable
path formed from each declared field id and collection item id; storage wrapper
keys such as `runtimeInputs` are not path segments. For example, a message-owned
Icon Row Button state is addressed as
`iconRowRuntime.<iconRowId>.buttonInputs.<buttonId>.enabled` with the message id
as `targetId`. The common owner timeline, editor target catalog, persisted-track
validation and Preview resolution all consume this same identity.

`runtimeNestedAnimationFields` is the shared traversal for parameter values as
well as timeline fields. `resolveRuntimeDocumentAnimationValues` evaluates
declared root inputs and collection items; `resolveRuntimeAnimationValues`
evaluates one collection owner, including its nested structures and embedded
Runtime contracts. Conversation, Social Post, Video Call and generic Component
collections use this traversal instead of enumerating scalar property names.
The evaluator copies the prepared document, preserves explicit `false`, `0`,
empty strings and null, and requires every declared Runtime scalar to have its
prepared value. It never reads defaults or Variant configuration. Numeric pair
interpolation uses the declared `ValueKind`, not the field name. Variant and
calculated fields remain outside Runtime parameter substitution.

The traversal obtains each field's local frame from the common owner timeline.
Its results include the source keyframe and previous value so behavior owners
can derive playback, release and reflow events without evaluating the parameter
again. Nested collection reflow snapshots retain the complete nested document,
and transition metadata stays on the exact nested value owner. Presence and
Enter/Exit Motion continue to use the independent parent-owned event clock.

Discrete Conversation direction and chat-Actor tracks use `hold`. Direction is
message-owner-relative and changes presentation without changing the message's
stable Actor reference. The chat Actor is Screen-owner-relative, resolves
through the prepared Runtime record-reference catalog and remains independent
from the Shot Actor. A message also owns the animatable Boolean
`keepCursorAfterWrite`. It uses `hold`, originates at that message's `text`
completion and does not extend collection sequencing or owner duration. It
controls only cursor presentation through Bubble and Text Box. Message presence,
Enter/Exit Motion, reflow and the composer write interval remain governed by
their timeline; changing this Boolean never hides or reintroduces a message.

Discrete path values use that same generic parameter-animation contract. A
`MediaFilePath` keyframe is validated through its declared Runtime Input
`ValueKind`, accepts only the field's declared interpolations and resolves with
`hold`: the prior path remains effective until the destination keyframe. In
Conversation keeps `mediaSource` hidden until text completion when that field
has no track. Once its track is active, message-owner-local keyframes govern the path
for every frame and replace that semantic delay. Conversation still clips the
resolved media with the message's parent-owned visibility. The common animation
document remains the authored source; Conversation only consumes the resolved
path projected for the requested Screen frame.

Every scalar Icon Row Button Runtime value uses the same nested identity and
supports `hold` interpolation. Button label text also offers `linear`. Other discrete fields include icon, sizes, Badge values,
colors, `enabled` and `pressed`. The complete ordered `buttonInputs`
collection is retained in the owner payload; resolution changes only the
declared scalar value without replacing ids, topology, order, the full Button
Variant reference or its local Override boundary.

The common owner timeline derives:

- effective origin;
- completion dependencies;
- finite action duration;
- non-sequencing fields;
- absolute Preview frame projection;
- exact owner-local to Screen frame translation without time scaling.

A serial Runtime collection may declare
`animationTimeline.sequenceCompletionFieldIds`. When present, only completion
from those exact declared item fields advances the next item's start. Other
field tracks and finite actions remain on the item's local timeline and may
extend the owner's total duration without delaying later collection items.
Conversation uses this boundary so only the message text/write-on completion,
followed by its hold and the next message delay, sequences message arrival;
delivery state, media playback and full-screen actions may overlap later
messages.

An editor never stores absolute Shot or projected Screen frames in a child-owned
keyframe. The persisted value is always relative to its declared temporal owner.

Production Screen animation authoring receives one immutable prepared snapshot
containing the exact animation document, Screen origin and current duration.
Persistence and timeline reads run through the session operation coordinator
before visual construction. Animation controls consume that snapshot, reject a
snapshot for another Screen and perform no synchronous persistence read while
creating or refreshing their visual surface. A committed animation write
returns the replacement snapshot through the same boundary.

Animation edits are serialized semantic commands over the last confirmed
snapshot. Each command creates its candidate only after the previous command
has succeeded or failed. Success replaces the complete prepared snapshot;
failure restores the confirmed document and reports the error in the editor.
The visual timeline never treats an unawaited write as committed and rapid
keyframe or track commands cannot overwrite one another from a shared
stale JSON copy.

Track activation and keyframe buttons acknowledge the click immediately through
`EditorTimelineTransport.BindAnimationAction`: a pending indicator replaces the
glyph and repeated activation is disabled until completion. Only confirmed
snapshots update track state; failures restore the action and report the error.
Timeline mutation also disables its editing hosts while a command is pending,
including controls rebuilt by playhead changes. Payload publishes the confirmed
snapshot to its mounted animation bindings (including track-owned duration
fields), then requests the normal Preview refresh without reloading navigation.
Animation-only refreshes retain the Payload surface and dictionary controls.

In a Production timeline, Left and Right step the playhead by one frame independently
of zoom and pointer position. Shift with either arrow moves the enabled keyframe at
the playhead on the selected lane and property track. Repeated nudges are serialized.
The playhead follows a confirmed move. An empty frame, an occupied destination or a
timeline boundary leaves the keyframe and playhead in place. Editing controls retain
their own keyboard input. The main window, detached timeline and Preview WebView
route these shortcuts to the same timeline commands.

A mutation reads the current animation document inside the operation gate and
prepares one complete snapshot after the write. Single-Screen ranges use the
same range projection as Shot ranges, but load only that Screen and its explicit
Shot timing; they never prepare neighboring Screens. Theme tokens are reused
from that operation's prepared source. Transaction validation and Shot duration
synchronization remain unchanged. `animation.mutation` diagnostics separate
queue, candidate preparation, validated save and snapshot preparation times.

Production Preview navigation separately receives a Project-wide immutable
timeline catalog. Shot controls use its ordered Screen ranges and absolute
keyframe frames; visual callbacks do not reload a Screen, walk persisted slots
or recalculate the Shot timeline.

## Duration policies

A Module declares the allowed Screen duration policies and one default:

- `calculated`: finite actions and collections determine Screen extent;
- `explicit`: the Module Instance frame count is authoritative.

Each Screen instance stores its selected allowed policy. A Module that declares
only one policy keeps that policy fixed; a Module that declares both lets the
instance switch between them. Switching to explicit preserves the current
effective duration as its initial editable frame count. Switching back to
calculated immediately restores the common owner calculation.

Those policies determine action duration, not the Shot-owned boundary intervals.
The common Screen timeline prepends the exact Shot transition and authored
action delay, then appends the same transition duration for inverse exit when
it calculates each effective Screen extent. Shot calculated duration instead
adds every action and delay plus one shared transition for each internal
ordered boundary: the first entry is preroll before Shot In and the last exit
is postroll after Shot Out. It then expands when a signed Screen origin places
that Screen's complete effective end beyond the aggregate. A truly disabled
Motion adds zero boundary frames.

An explicit default declares a positive frame count. Once selected, duration is
edited only on the Screen instance, through either its Duration field or the
right edge of the General timeline lane. Both surfaces write the same value.
Child keyframes and composition cannot extend it silently; content beyond an
explicit Screen end is clipped without retiming or rewriting child animation.

The authoring horizon is session-only for both policies. The Screen timeline
always reserves trailing frames to the right independently from the playhead
anchor and zoom; extending a lane grows only its semantic duration, and the
Screen timeline projects the resulting calculated extent live while dragging
and expands its viewport as needed to preserve the trailing horizon.
On release the declared mutation is persisted, the common owner recalculates
the effective Screen and Shot durations, and the refreshed viewport reserves a
new trailing horizon. The compact animation track may additionally expose its
`+` action. Neither form of horizon is duration or persisted data.

## Behavioral timing

BehaviorTiming references use the exact sibling `id` in a prepared Runtime
contract. Raw forwarding declarations validate against their explicit
`sourceInputId` namespace before rebasing. The two namespaces are never searched
as interchangeable identities.

Reusable action duration uses dictionary `BehaviorTiming`:

- fixed mode resolves authored frames;
- natural mode resolves semantic units × the Module-owned base rate × a
  `theme.motion.naturalPace.*` multiplier.

The owning resolver determines deterministic internal cadence inside the final
duration. Bridge and renderer receive only the resolved state for the requested
frame.

An animatable text field whose completion references a `BehaviorTiming` field
uses that standard action while no parameter track exists. Activating its track
converts the action to an equivalent explicit pair: editable frame zero stores
empty text with `hold`, and the resolved completion frame stores the full text
with `writeOn`. The track then becomes the single timing owner and the referenced
duration field is disabled until the track is removed. This conversion changes
no visible frame and avoids composing two independent text reveals.

Contract-declared finite and base durations use the shared reference-duration
lane. Animation documents contain only `schemaVersion` and `tracks`.
Owner clocks are never scaled: there is no Screen or target-duration retime.
Finite actions, entry/exit Motion, natural timing and explicit Screen duration
retain their own declared contracts; they do not stretch parameter keyframes.

### Event tracks

A Runtime input can declare an event output with `eventOutputJsonKey` and
a positive lifetime from `eventDurationConfigPath` in the effective Variant.
The same Variant supplies `eventBurstConfigPath`, with a positive integer `count`
and nonnegative integer `intervalFrames` shared by every trigger. Each enabled
collection event track addresses one stable item by `targetId`. Its hold keyframes
carry the declared trigger value at owner-local frames. Different items can emit on the same frame. Embedded event inputs can
declare `sourceVariantSlotPath` to resolve both timing paths against their exact
Component Variant and local Overrides during shared Runtime preparation. Birth number i occurs at trigger frame
plus i times the interval, starting with i = 0. Zero interval creates simultaneous
births. Each particle retains identity from the stable keyframe id and its
ordinal within the burst. Frame projection returns only live births and their
owner-local ages. Duration covers the latest birth across all enabled triggers
plus its lifetime, including bursts that extend beyond a later trigger.
Design Test Values can carry the same v2 document in `testValues.animation`.
The Design fixture supplies it to the instance envelope for its own transport.
Social Post starts with an empty Design sequence. Each fixed-value event item
exposes one optional integer emission frame. Blank removes its Design track.
Zero creates an emission at the start. Changing the frame moves the same key.
The main Play transport supplies the Screen-local sample frame, converting its
declared time unit using the Preview frame rate. Its sampled media time is
already at that frame. Production retains all authored keys for each item.
Reset discards session edits and Save
as defaults promotes the sequence after checking the class Variants.

Reaction Emitter owns its stable emoticon catalog, final size, rise height and
duration, total horizontal dispersion width, fade start, entry duration, initial scale and
initial opacity. Its prepared emissions refer to catalog items by stable id.
Rise height is a percentage of the root screen height. Dispersion uses design pixels,
with half the authored width on either side of the placed origin. Each trigger divides that width into as many equal zones as its burst count.
It samples one destination per zone and shuffles their assignment to births using
the stable trigger id. All particles start at the placed origin and move toward
their destinations in proportion to their rise. Projection retains the original
birth index and total count even when only part of the burst is alive.

Manual emission uses the authored catalog event tracks. In Automatic mode the emitter
schedules bursts on its local frame clock. Start frame and frequency are general integer Runtime Inputs, owned per Screen or by the standalone Design fixture. Variation, emission mode, count and interval are Variant settings. The first burst starts at
`startFrame`; each following gap is an integer from
`max(1, frequencyFrames - variationFrames)` through `frequencyFrames + variationFrames`.
Each birth independently samples the configured catalog with replacement. Its
burst index drives both the stable identity and the existing dispersion rule.
Both modes use the same count, interval, lifetime and live-birth projection.
Automatic events occupy the existing owner interval and never extend it. Seeking
backwards, playing and rendering the same frame reproduce the same particles.

## Action transport

Every Test Values action uses the same frame transport. Dragging its slider
selects integer frames and pauses on the resolved frame. Pause retains that
frame and the existing action target; Play resumes there without recapturing
the origin or toggling the target again. Only Play at the completed endpoint
restarts from the captured origin. A held interior frame is not completion.
While frame requests are pending, transport feedback cannot move the
slider away from the latest requested position; after publication it follows
the common owner playhead again. Absolute selections use the bounded pending
request contract in `preview_rendering.md`; relative steps remain ordered.

Loop belongs only to the shared Preview playback session, starts disabled and
is never serialized into action, Screen, Shot or Render documents. Both Design
and Production clocks consume `PreviewPlaybackTiming.ResolveFrame` for inclusive
range completion/repetition. Loop repeats the complete active action, Screen or
Shot range, including all Shot Screens and transparent gaps, even when Play
starts in the middle. It retains the original action origin and prepared frames;
it does not execute a new action or capture a new origin on each cycle. Disabling
Loop finishes the current cycle normally. Pause, frame navigation, Restore and
owner changes retain their existing stop/cancellation semantics.

Design transport requests retain the exact owner and declared action id.
Preparation and command application share the Runtime-edit operation queue;
pending earlier edits publish before an action captures its origin. Requests
from superseded owners are canceled rather than redirected to the active owner.
This ordering boundary does not hold the queue while generating or playing frames.

A finite Runtime action captures one temporary origin before its first Play.
With Loop disabled, completion leaves the visible result and playhead at the final frame, returns
the transport to idle and enables Play again. Repeated Play first restores that
same captured origin internally and then executes the same initial-to-final
action; it does not reinterpret a toggle from the previous final value.

Action targets are presentation overlays, never authored Test Values. Preparing
an idle action does not create a target overlay. Root, collection-item and
embedded actions read their current target through the declared action owner;
only executing or scrubbing the action creates its separate target value.
The shared preparer captures authored targets before applying overlays and
compares them by exact owner and action id. A changed target retires only that
action's overlay, origin and playhead. Restore cannot undo the newer edit, and
the next Play captures the updated origin. Changes to other fields or actions
do not retire it. A retired origin cannot resume when an earlier asynchronous
frame preparation completes. An option overlay whose declared option has been
removed is retired; Preview uses the current authored target, never the first
available option as a replacement.

Prepared Design frames are session-only and keyed by an exact cryptographic
request signature containing the resolved payload, complete action and Preview
setup. An unchanged replay retains and reuses that preparation. A changed
payload, action, Theme, Device, orientation, route or visual setup produces a
different signature and prepares a new result.

Restore stops the action, consumes its temporary origin and returns immediately
to its initial frame and values. Reparenting an editor surface must not detach
its transport-state observation permanently; Play and Restore follow the
current common playback state whenever the surface is attached.

## Keyframe interaction

Animation controls require both the prepared dictionary context and the exact
Screen animation snapshot. They expose no live dictionary-options data source
and cannot build a field through an unprepared dictionary service. Missing
preparation fails explicitly before an editable track is constructed.

Keyframes are selected and dragged through the shared timeline interaction.
Drag reads pointer movement in the selected Screen ruler, converts the selected
track back into its temporal owner's local scale and commits that signed local
frame. Tracks from another selected owner never become editable in the active
lane, but every visible track is projected onto the same Screen ruler so their
relative positions remain directly comparable.

The animation playhead and visible keyframe lane use the same bounded
Screen-local scale. Preview projects that Screen frame to the absolute Shot
playhead while persistence retains owner-local frames. The
active track uses compact amber diamonds, other tracks from the same owner use
discrete circles, and any keyframe at the current playhead is blue while
retaining its track shape. A
selected track is painted after inactive tracks so coincident markers cannot
intercept its drag. Every keyframe, including Screen frame zero, uses the filled
editable form. A destination keyframe owns interpolation for the
preceding segment: `hold` preserves the source value, while `writeOn` resolves
the source-to-destination text at every intervening frame. That one resolved
value is shown by Preview and captured when inserting a keyframe. Between
text keyframes whose destination interpolation is `writeOn`, the dictionary
editor displays and edits the complete destination value and labels its owner-local
frame. Editing value or interpolation updates that existing destination; it does
not insert a keyframe at the playhead. This policy belongs to the shared animation
editor for every text field and target, independent of Module identity. A concrete
Module must not apply a second text reveal after track resolution, while its
composer and keyboard remain visible for the resolved field-completion interval.
Literal Label text and subtext, including declared Content Row slots and Button labels,
offer destination-owned linear interpolation. Two decimal strings use the greater
fraction precision and a common decimal separator. Matching two- or three-part
clocks count in base 60, with two-digit lower units in 00–59. Intermediate
values round to the nearest displayed unit (ties away from zero). Incompatible
strings hold the source until the destination. Exact keys preserve the authored
string. Editor frame readout and capture follow the same rules as Preview and Render.

Inserting a keyframe within a segment captures that exact resolved value and
inherits the destination interpolation, preserving the segment before further
editing.

The compact ruler and keyframe glyph centers share the frame/pixel transform
in `AnimationTimelineCoordinateSpace`, independently of glyph size. The ruler
uses the same keyframe capture policy as keyframe dragging. Capture loss and
Escape cancel block edits without persistence; a snap guide is retained only
when an effective block boundary still coincides with the snapped frame.
Keyframe drag updates Preview without rebuilding the captured marker.

During drag:

- the keyframe keeps its stable track and owner;
- preview playhead updates through the common frame projection;
- bounds come from the owner timeline and current duration policy;
- cancellation restores the uncommitted position.

No drag path identifies a keyframe by visual position or collection index.

Production Screen Timeline presents this same Screen-relative coordinate space
as a compact multi-lane surface. Its single continuous playhead snaps to visible
item boundaries and to keyframes once keyframe markers are projected into that
surface. Screen Payload owns only Runtime values and the
per-field activation glyph that creates or removes a track; it never embeds a
second Animation detail editor. Selecting the corresponding General or item
lane exposes the complete track and keyframe editor in Timeline.
Item appearance blocks snap their start or outgoing edge to the
playhead and to other visible item boundaries. Snap feedback is transient and
amber; preroll and postroll boundaries remain neutral, diagonally hatched
regions. Every Runtime collection presence block also uses a denser,
higher-contrast diagonal hatch inside its leading effective owner Motion/Fade
span and, when it owns an explicit outgoing boundary, inside its trailing
effective owner Motion/Fade span. Its diagonal direction distinguishes the
phase from the vertical boundary handles. These spans come from the common
owner timeline after frame-rate resolution; they are informational
only and never alter presence, sequencing, snapping or keyframes. Collection
collapse and viewport zoom are session-only. Block edits persist through their
declared collection fields or animation document and do not rewrite owner-local
keyframes.

When Production Preview is owned by a Shot, that same Timeline surface changes
coordinate owner instead of creating an editor-local timeline. It presents one
ordered lane per Screen on the absolute Shot clock and omits General, Runtime
collection and animation-editor lanes. Moving a Screen writes its signed Shot
start; resizing its outgoing edge writes duration only when its selected policy
is explicit. A moved Screen resynchronizes a calculated Shot through this common
owner; an explicit Shot keeps its authored interval and Preview and Render clip
anything outside it.

Selecting General or one stable item lane selects that exact temporal owner.
The complete lane receives the selected treatment and one contextual animation
section opens below the final visible lane. That section contains only tracks
owned by the selection. The common owner timeline projects their persisted
owner-local frames onto Screen-relative positions for presentation and playhead
interaction, and converts edits back to that same owner. Moving a collection
lane therefore moves every projected keyframe with its item without rewriting
any keyframe. Tracks belonging to another item never enter the selected section.

The Screen Timeline viewport is independent of the Screen duration contract.
At `1:1` it presents the declared Screen range. Session-only zoom can expand the
viewport around the current playhead to expose a prospective item Out during a
drag and keyframes outside that range without clamping or retiming them.
Collection item entry may move before Screen frame zero and its explicit Out may
move beyond the Screen end. Neither boundary changes the Screen duration; the
Screen clips the resolved child while preserving its authored timing.
Viewport scale itself never changes completion dependencies or duration.

Parallel Stack slot lanes default to the complete Screen range. A child
collection with `ownerOrigin.kind: firstMatchingValue` is presented as State
lanes over that same range: active intervals are filled and inactive intervals
are subtly hatched. Intervals are derived from the source selector track, not
stored as additional entities. Under replace behavior, an outgoing edge and
the following incoming edge are the same selector keyframe. Dragging either
edge moves that keyframe; dragging a bounded active interval moves both of its
selector boundaries while preserving its duration and without crossing its
neighbors. The initial frame-zero boundary and the derived Screen-end boundary
are not movable. Re-entry creates another active interval on the same lane and
does not restart the State's internal timeline.

## Frame-by-frame Preview

Animation is resolved frame data. For every requested frame:

1. the timeline computes exact local frames;
2. each Module and Component owner resolves its state;
3. renderables emit generic resolved primitives;
4. the renderer paints that frame.

The web layer does not run timers, CSS animations, countdowns or
Component-specific interpolation.

Temporal render contracts carry resolved state such as `active`, normalized
`progress`, current text, current playback time and child-local frame. Raw
elapsed milliseconds, frame-rate conversion and track evaluation remain in the
owning resolver. Renderables may apply resolved progress to geometry but never
calculate that progress.

Continuous visual state follows the same rule. Cursor owns its fade duration
and minimum opacity, resolves the exact opacity from its owner-local frame and
passes that number to its renderable. Text Box and Text Input Bar forward the
frame through their declared embedded boundaries; they do not restart the
Cursor clock or paint a fixed replacement opacity.

Every scalar Button Runtime field in an Icon Row is independently animatable.
Each uses explicit hold keyframes on the owner timeline and declares no action,
duration, Motion or `BehaviorTiming`; the Screen author controls exactly how
long text, icon, sizing, Badge, color, `enabled` or `pressed` values remain
visible. Button identity, Variant selection and Icon Row structure remain
non-animatable. Likewise, Text Input Bar persists no Cursor blink duration. It
forwards the resolved child frame and Cursor remains the only owner of that
continuous state.

Screen transition composition follows the same frame-data boundary. Payload
preparation selects every Screen lane active at the Shot frame, resolves its
entry, content or exit phase and fixes its owner-local action frame. The generic
transition resolver applies the Shot Motion with the exact Shot frame duration.
Its direction names the outgoing travel; entry starts at the opposite edge, so
both moving Screen edges coincide throughout a full-screen translation. It emits ordered resolved
layers, so intentional overlaps remain visible and the highest ordered Screen
is painted last. The HTML renderer never starts an animation, selects a Screen
or repairs a gap or overlap.

The Screen boundary clock is signed. A child track may begin before Screen or
Shot frame zero; that negative child-owned time remains authored and Motion
holds at boundary progress zero until its parent-owned appearance. Preparation
never clamps or rewrites the child track to satisfy Screen transition timing.

## Decorative accents

Button and Surface Stack expose the same two Dictionary Runtime values:
`accentType` (`pulse`, `vibrate`, `rock`) and Boolean `accentActive`. Both use
hold-only parameter tracks and the ordinary Runtime document preparation.
They can be saved as Design defaults; Icon Row forwards the complete Button
Runtime fields through its existing stable-item contract. No accent editor,
new temporal entity, lifecycle collection or renderer animation is introduced.

`visualAccent.ts` owns the closed recipes. Pulse scales from 1 to 1.08 and back
over 1.2 seconds. Vibration moves horizontally up to 3 design units; rocking
rotates up to 10 degrees. Both ring for the first half of that same cycle with
neutral endpoints and rest for its second half. There are no editable speed,
intensity, repetition or easing controls. Disabled is exactly neutral.

A cycle samples the resolved temporal owner's local frame and frame rate.
Activation gates that continuous phase; it does not create or restart a clock.
Moving the temporal owner moves the accent with it. Enter/Exit remains on its
parent event clock; re-entry does not restart the internal property clock.
Collection child payloads therefore receive the common timeline's property
frame, separately from the Stack State's event-relative Motion frame.
Conversation likewise forwards its resolved message-local frame to Bubble's
children. Configured header rows are resolved before painting.
The cycle contributes no duration and never advances a collection's sequence;
explicit authored keyframes retain the existing duration policy.

The Component resolver produces only scale, displacement and rotation for the
requested frame. A separate generic transform group applies these to the
complete Button or Surface Stack, preserving pressed scale, opacity, child
geometry and the component's measured box. The group applies one transform to
all descendants together. Brilliance, icon-only targets, staggered child
animation and per-effect parameters are outside this contract.

## Media playback clock

`resolvePlaybackClock` integrates the resolved Boolean Play/Pause track over the
owner-local clock from frame zero. Without a track the authored Boolean applies
throughout. Enabled keyframes use the same backward/forward hold semantics as
parameter animation; negative keys determine the initial state but do not add
pre-origin playback time. Pause retains accumulated time and subsequent Play
resumes it. Current time is the source offset added once to that accumulated
time. Seeking is stateless and therefore reversible. Social Post and Conversation
consume this common clock; their existing declared duration bounds remain in
force. The media asset resolver clamps requests beyond the actual video to its
last decoded timestamp, so a longer Screen holds the final frame.
