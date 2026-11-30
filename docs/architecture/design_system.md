# Design system and reusable definitions

Status: normative.

## Design workflow

Design is the authoring workspace for reusable definitions and visual
resources. It establishes the exact contracts that Production later consumes:

- System Palette Colors and Icon Themes;
- Component Classes and Component Variants;
- System Apps, Modules and Module Variants;
- isolated Preview fixtures and temporary Test Values.

Design does not create Production sequences or persist Screen payloads.

Themes and Production Palette values are not Design editors. They are
Production-owned resources presented inside Production Data.

## Tokens, palette and Themes

Theme tokens are semantic values, not UI styling shortcuts. Components refer
to tokens and global Palette Color ids; resolution to the active Production's
required RGB values and final light/dark values happens in the Preview pipeline.

`theme.colors.textInverse` owns an editable Light/Dark palette pair. Each mode initially uses the opposite mode’s primary text color.

Positive and negative actions use `theme.colors.positive` and
`theme.colors.negative`; their foreground uses `theme.colors.onAction`.
Components never hardcode resolved RGB values. A direct Palette id is stable
across Productions while each Production owns its RGB; Theme owns semantic
light/dark selection and contrast.

Typography never stores a concrete Production Font id outside Theme. Reusable
and Runtime documents use only `theme`, `theme.system` or `theme.emoji`; Theme
maps those roles to its exact text, system and emoji Production Fonts.

Visual spacing fields use `theme.spacing.*` tokens. Compound light/dark values
preserve their explicit pair labels and use their registered dictionary
control.

A Production Screen receives Theme context only through its exact ownership:

```text
Screen → exact Screen Theme
```

The Shot Actor default Theme initializes a newly created Screen once. Changing
that Actor default later does not change an existing Screen. There is no Theme
inference or runtime fallback from Actor, App, Module, Variant, label, order or
type.

## Component Classes

A Component Class owns:

- a stable class id;
- schema and dictionary field definitions;
- Runtime Input contract;
- complete Variants;
- Design Preview fixture;
- resolver identity;
- renderable implementation;
- declared embedded dependencies;
- editor layout metadata.

Component Classes and their complete Variants are System records. They have no
Project owner and appear in every Production's Design tree through the same
stable ids. Editing one class or Variant therefore changes the definition used
by every Production; Production-specific visual resolution remains owned by
that Production's Theme and Palette values.

The manifest and committed Component Class row must agree. A generic runtime
catalog never manufactures definitions.

Atoms are the simplest Component owners and follow the same explicit contract,
route and persistence requirements as composed Components.

## Component Variants

A Component Variant is a complete named snapshot, not a partial preset.
Composition stores the full reference:

```text
componentClassId::variant::variantId
```

The parent class owns the schema and Variant list. The selected Variant owns
its complete authored config. The parent's Add action creates a new Variant
from its complete protected Default Variant and assigns a new stable id.
Duplicating a Variant instead clones that exact selected Variant.

The protected Default Variant is the entry point when a new boundary crosses
into a Component Class. It may be renamed and cannot be deleted. Other
Variants may be created, duplicated, renamed and deleted only when unlocked
and unused.

Default persists as `protected: true` and `locked: true`. Unlocking Default
changes only the current editor session; it permits authored writes while that
session remains open but never rewrites the Variant envelope. A new session
therefore starts with Default locked without startup repair or any other
persistence write. Non-Default Variant locks remain authored metadata.

`Preset` is not a current authored concept. Render output choices belong to
workstation-local queue jobs and are never Component or Module Variants.

## Apps, Modules and Module Variants

Apps, Modules and their complete Module Variants are System records. They have
no Project owner and appear in every Production's Design tree through the same
stable ids. Editing any of them changes the reusable definition consumed by
all Productions. An App groups Module definitions. A Module owns:

- an exact manifest id and route;
- its Runtime Input and collection contract;
- complete Module Variants;
- duration policy;
- resolver and renderable implementation;
- Design Preview fixture;
- editor layout metadata.

App and Module definitions expose Rename as their baseline lifecycle action.
An App may additionally declare `moduleCreation.templateModuleId` in its
metadata. That capability enables the normal dictionary-backed Add Module
workflow for that App only. Creation reuses the template Module's complete
manifest route, resolver, renderable, Preview fixture and contract, while
cloning only its protected Default Variant into the new Module. Creating a new
Module class without that declared complete template remains a development
workflow.

Every created Module receives its own stable `modules.id`. Modules created from
one declared template intentionally share that template's `recordClassId`,
which identifies their common editor, manifest and Preview implementation
rather than the individual Module record. The System template uses the exact
shared class `module.system.composition`; names, sequence numbers and generated
record-class aliases never participate in routing.

Module Variants are authored data. A Module's Add action creates one from its
complete protected Default Variant. Duplicating a Module Variant clones that
exact selected Variant. Variants may be renamed and deleted when unused,
unlocked and not protected. Production stores an exact Module Variant id.

For the System App, the declared template is the empty Lock Screen Default
Variant implemented by `module.system.composition`. A newly authored System
Module therefore begins with an empty Content Stack rather than inheriting the
template Module's current authoring state or any non-Default Variant.
Content Stack is internal Module layout metadata. A surfaced reusable group is
authored as the separate `Surface Stack` Component; the Module fixes that
boundary's Runtime `size` while its Variant owns Surface, padding and slots.

Project context is supplied only by the selected Design-tree projection or by
the Production Screen's owning Shot. It is never stored on the App, Module or
Module Variant. App wallpaper and icon paths remain authored relative resource
references: Preview resolves them against the explicit Project context, so
each Production must provide the referenced files. Module Design Test Values
instead use only the System Preview fixture catalog.

## Isolated Design Preview

Design Preview uses the current selected Variant and an isolated sample
fixture. Temporary Test Values exercise declared Runtime Inputs without
changing the Variant until the user explicitly saves them as defaults.

Actor and media Test Values resolve only through the System Preview fixture
catalog installed in App Support. They never store a Production Actor id or a
Project media path. Media file and media-directory Test Values use bounded
fixture selectors instead of filesystem browsers. Production payloads reject
System Preview actor ids and do not carry the Design fixture media root.
Production preserves its authored media value, even when empty or unavailable;
the resource boundary paints the nonblocking notice declared in
`resources_assets.md`, never a substituted Design default.

Runtime Inputs remain product inputs. The Design Preview surface does not
create a separate input contract and does not own Component-specific behavior.

## Definition development

Creating an Atom, Component Class or new Module implementation is a strict scaffolding workflow.
The workflow must generate and validate the complete owner set in one coherent
revision:

1. stable identity and manifest entry;
2. current persisted definition and complete protected Default Variant;
3. dictionary schema and Runtime Input contract;
4. resolver and renderable owner;
5. declared embedded dependencies and forwarding;
6. editor layout metadata and Design Preview fixture;
7. migration or seed update when persisted data changes;
8. architecture, contract and Preview validation.

Normal application UI does not create new implementation types. The declared
App template capability above creates Module records, not implementations.
No step may be inferred from a name, type, sibling, hierarchy position or
manifest order.
