# FilterSearch — Behavior Scenarios

## Structure

### Renders a horizontal toolbar

**Given** a FilterSearch wrapping child components
**When** the component renders
**Then** the root is a `<div>` with a horizontal flex layout and 16px gap
**And** children are vertically centered

### Renders with search only

**Given** a FilterSearch containing only a Search component
**When** it renders
**Then** only the search field is shown in the toolbar

### Renders with tenant switcher and filters

**Given** a FilterSearch containing a Select, Search, and ButtonMenu
**When** it renders
**Then** all three appear in order: select, search, filters button

---

## Actions Area

### Pushes action buttons to the trailing edge

**Given** a FilterSearch with a FilterSearchActions containing buttons
**When** it renders
**Then** the actions area takes remaining space (`flex-1`)
**And** its content is right-aligned

### Renders without actions

**Given** a FilterSearch with no FilterSearchActions
**When** it renders
**Then** children are laid out from the leading edge with no trailing spacer

---

## Composition

### Supports arbitrary children

**Given** a FilterSearch with custom children (not just Search/Select/ButtonMenu)
**When** it renders
**Then** all children appear in source order within the flex container

### Merges custom className

**Given** a FilterSearch with a custom className
**When** it renders
**Then** the custom class is merged onto the root element

---

## FilterSearchFilters (the filter popover)

### Opens the popover from the trigger

**Given** a FilterSearchFilters whose popover is closed
**When** the filter trigger is clicked
**Then** the popover opens showing the field children and the footer (Reset filters / Cancel / Apply)
**And** the trigger is visually highlighted while open

### Applies the drafted filters on Apply

**Given** the popover is open and a field child has set a draft value (e.g. `status: "active"`)
**When** Apply is pressed
**Then** `onValueChange` fires with the committed filters (`{ status: "active" }`)
**And** `onApply` fires with the same applied filters
**And** the popover closes

### Reverts the draft on Cancel without applying

**Given** the popover is open and a field child has changed the draft
**When** Cancel is pressed
**Then** `onValueChange` does **not** fire
**And** the popover closes
**And** reopening the popover shows a reverted (last-applied) draft

> Dismissing the popover by outside-press or Escape reverts the draft the same
> way Cancel does — an un-applied edit never leaks out.

### Reset filters clears the draft (disabled when empty)

**Given** the popover is open with applied filters present
**When** the footer's "Reset filters" is pressed
**Then** the draft is cleared to empty

**Given** the popover is open with no filters set
**When** it renders
**Then** the footer's "Reset filters" is disabled

### Apply confirms the current filters without requiring edits

**Given** the popover has just opened with empty or previously applied filters
**When** the footer renders
**Then** Apply is enabled
**When** Apply is pressed without editing the draft
**Then** `onValueChange` and the optional `onApply` each fire once with the current filters
**And** the popover closes

### Field popups use the kit shadow

**Given** an `InputSelect` or `DateRangePicker` rendered as a filter field
**When** its options list or calendar opens above the filter panel
**Then** the visible popup surface uses `--ui-shadow-md`, including when
`InputSelect` uses the popover style or the popup is portaled to an isolated mount

### Fields scroll once they exceed the popover's max height

**Given** more filter field children than fit in the popover's height
**When** the popover is open
**Then** the fields region scrolls internally (`max-h-80 overflow-y-auto`)
**And** the footer stays pinned below it

### Footer action labels are overridable

**Given** a FilterSearchFilters rendered with `resetFiltersLabel`, `cancelLabel`,
and/or `applyLabel`
**When** the popover is open
**Then** the footer renders the given labels instead of the English defaults
("Reset filters" / "Cancel" / "Apply")

### The popover renders inside a constrained portal container without clipping

**Given** a FilterSearchFilters rendered inside a `PortalContainerProvider`
whose `container` is a small or offset element (e.g. an MFE/Shadow DOM mount)
**When** the filter trigger is clicked
**Then** the popover content mounts inside that container
**And** it is not clipped at the container's own edge — it switches to `fixed`
positioning by default, which (for a plain overflow-clipping container) keeps
the platform's own collision boundary resolved against the real viewport

**Given** the same constrained-container setup
**When** a consumer passes an explicit `collisionBoundary`, `positionMethod`,
`side`, `align`, `sideOffset`, `portalContainer`, or `contentClassName`
**Then** that value overrides the computed default and is forwarded to the
underlying popover

---

## FilterSearchAppliedFilters (the applied-filter chip row)

### Renders nothing when there are no applied filters

**Given** a FilterSearchAppliedFilters with an empty `filters` object
**When** it renders
**Then** nothing is rendered

An opted-in empty array contributes no chips and likewise does not render a
row on its own.

### Renders one removable chip per applied filter plus a Reset filters action

**Given** a FilterSearchAppliedFilters with applied filters (e.g. `status: "active"`, `type: "server"`)
**When** it renders
**Then** one removable chip is shown per applied filter (`"status: active"`, `"type: server"`)
**And** a "Reset filters" action is shown alongside the chips

> Chip labels default to `"<key>: <value>"`; a `getFilterChipLabel(key, value)`
> callback overrides the label.

### Removes a single filter when its chip is removed

**Given** a FilterSearchAppliedFilters with applied filters
**When** a chip's remove control is clicked (e.g. "Remove status filter")
**Then** `onValueChange` fires with that key dropped

### Renders and removes one chip per value for opted-in fields

**Given** `filters={{ Type: ['Partner', 'Folder'], Status: 'Active' }}` and
`splitFilterKeys={['Type']}`
**When** the row renders
**Then** it shows `Type: Partner` and `Type: Folder` alongside the grouped
`Status: Active` chip. The chips wrap onto additional lines at narrow widths.

**When** the Partner chip is removed
**Then** `onValueChange` emits `{ Type: ['Folder'], Status: 'Active' }`
**And** removing the final Folder chip emits `{ Status: 'Active' }`.

Unlisted fields and non-array values render as grouped chips. Their label
formatter receives the full field value. For split chips it receives the
individual value.

### Grouped and split remove labels are independently overridable

**Given** a FilterSearchAppliedFilters rendered with a `getRemoveFilterLabel`
**When** it renders
**Then** grouped chips use the given label instead of the English default
`"Remove <key> filter"`.

**Given** an opted-in field with a `getRemoveFilterValueLabel` callback
**When** it renders
**Then** each split chip uses the label given for its selected value.

### Clears all filters when Reset filters is pressed

**Given** a FilterSearchAppliedFilters with one or more applied filters
**When** its "Reset filters" action is pressed
**Then** `onValueChange` fires with an empty filters object — immediately, with no popover involved

### The Reset filters label is overridable

**Given** a FilterSearchAppliedFilters rendered with a `resetFiltersLabel`
**When** it renders
**Then** the clear-all action shows the given label instead of the English
default "Reset filters"
