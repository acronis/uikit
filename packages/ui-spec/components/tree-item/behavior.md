# TreeItem — behavior

## Renders one row

- **Given** no props
  **Then** the row renders the expand chevron (`isExpandable` defaults to true),
  the default `title`, and an empty extras slot — exactly the Figma default.
- **Given** a `title`
  **Then** it renders in the row's remaining width and truncates rather than
  wrapping or widening the row.
- **Given** `hasIcon`
  **Then** the leading icon slot renders, using `icon` if supplied and the
  design's square-dashed placeholder otherwise.
- **Given** an `icon` **but not** `hasIcon`
  **Then** nothing renders — `hasIcon` is the gate, matching the Figma boolean.
- **Given** `hasCheckbox`
  **Then** the shared `Checkbox` renders before the icon, unlabelled, with its
  `aria-label` defaulting to `title`.
- **Given** `checkboxProps`
  **Then** they are forwarded verbatim to that checkbox, including an
  `aria-label` that overrides the `title` default. The row itself keeps no
  checked state.
- **Given** `isExpandable={false}`
  **Then** the chevron is not rendered and the row reads as a leaf.
- **Then** the slot order is always chevron, checkbox, icon, title, extras.

## The extras slot is gated, not hidden

- **Given** `children` **and** `hasExtras` (the default)
  **Then** the trailing slot renders them, reserving a 16px minimum so an empty
  slot still keeps a column of rows aligned.
- **Given** `children` **and** `hasExtras={false}`
  **Then** the slot and the children are removed from the DOM entirely — a
  button in there is not merely invisible, it does not exist, so it cannot be
  tabbed to.

## Selection is a prop, not an interaction

- **Given** an idle row with `selected={false}` (the default)
  **Then** the row background is transparent.
- **Given** an unselected row is hovered without being pressed or keyboard-focused
  **Then** the background takes the `--ui-background-surface-hover` token.
- **Given** the row is pressed or keyboard-focused
  **Then** the background takes the `--ui-background-surface-active` token.
- **Given** `selected`
  **Then** the background takes the highlighted `--ui-background-surface-active`
  fill persistently, and the row carries `data-selected` so a consumer can key
  off it. The selected fill persists on hover.
- **Given** a click
  **Then** `onClick` fires and nothing else changes: the row does not select
  itself. The [Tree container](../tree/behavior.md) drives this prop from its
  active node.

## Expansion is reflected, not implemented

- **Given** a click on the chevron
  **Then** nothing expands. The chevron is `aria-hidden` artwork; the row renders
  no nested list and emits no expand event, matching the Figma node, whose
  expandable slot has no interaction either.
- The consumer owns the expand state, renders the child level itself, and puts
  `aria-expanded` on the element it supplies through `render`.
- **Given** `expanded={false}` (the default)
  **Then** the chevron points along the inline-end direction — the collapsed
  affordance.
- **Given** `expanded`
  **Then** the chevron rotates a quarter turn to point down, so the affordance
  agrees with the `aria-expanded` the consumer publishes. It is a reflection of
  the consumer's state, not a state the row holds: nothing else about the row
  changes, no nested list appears, and no event fires.
- **Given** `expanded` **and** `isExpandable={false}`
  **Then** it has no effect — there is no chevron to rotate.

## Focus

- **Given** the default rendering
  **Then** the row is not in the tab order — it sets no `tabIndex` and no role.
- **Given** a consumer-supplied `tabIndex` (or a composed focusable element)
  **Then** keyboard focus paints the active fill and an inset 3px
  `--ui-focus-primary` ring with a 2px radius. Tree applies the same treatment
  when its owning treeitem receives keyboard focus.

## RTL

- **Given** `dir="rtl"`
  **Then** the whole row mirrors: the slot order, the gap, and the padding are
  all logical, and the collapsed chevron artwork itself flips via an explicit
  `rtl:rotate-180` — logical layout alone would leave it pointing the wrong way.
- **Given** `dir="rtl"` **and** `expanded`
  **Then** the chevron points down, the same as in LTR: "open" is a
  direction-agnostic direction, so the expanded rotation replaces the RTL mirror
  rather than compounding with it.

## Composition

- **Given** a `render` prop
  **Then** the rendered element is replaced (e.g. by `<li role="treeitem">`) and
  the row's props, classes, and data attributes merge onto it.
- **Given** native `<div>` attributes (`onClick`, `tabIndex`, `aria-*`,
  `className`)
  **Then** they pass through, and `className` merges with the row's own classes.

## Not owned here

- Hierarchy, indentation, ARIA tree roles, and the roving tab stop belong to
  the [Tree container](../tree/behavior.md) or to a custom composition.
- Expand/collapse state and the nested list. The row only mirrors that state
  visually, through `expanded`.
- Selection state, single vs. multi-select, and the checkbox's checked value.
