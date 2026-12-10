# Table — behavior

Table is a composable, presentational data grid. It holds no sorting or
selection _logic_ — the consumer owns that and drives the relevant props. The
scenarios below describe the affordances the parts provide.

## Sorting

```gherkin
Scenario: A sortable header exposes its state
  Given a TableHead with sortable = true and sort-direction = false
  Then it renders an inactive sort icon and aria-sort = "none"
```

```gherkin
Scenario: Activating a sortable header
  Given a sortable TableHead with an onSort handler
  When the user clicks it (or focuses it and presses Enter / Space)
  Then the sort event fires
  And the consumer updates sort-direction, which swaps the icon (↑ asc / ↓ desc)
  and sets aria-sort to "ascending" / "descending"
```

## Selection

```gherkin
Scenario: A selected row
  Given a TableRow with selected = true
  Then it carries data-state="selected" and the active row background token
```

```gherkin
Scenario: Row selection is consumer-driven
  Given a checkbox rendered inside a leading TableSelectCell
  When the user toggles it
  Then the consumer updates the row's selected prop (Table does not manage it)
```

```gherkin
Scenario: The select cell renders for a header or a row
  Given a TableSelectCell
  When header = true
  Then it renders a <th> (the select-all cell) with the header cell background
  When header is omitted
  Then it renders a <td> with the data cell background
  And either way it keeps its fixed 32px width and inline-start-only padding, so
  the checkbox sits flush against the first data cell
```

## Row actions and column settings

```gherkin
Scenario: The row-actions cell owns the interaction feedback
  Given a TableActionsCell holding an overflow trigger
  When the pointer is over it
  Then the cell itself takes the hover tint (and the press tint on :active)
  And a focus-visible trigger inside it draws the cell's inset focus ring
```

```gherkin
Scenario: Row actions step aside for bulk actions
  Given a TableActionsCell with bulk-selection-active = true
  Then it renders no children and no hover/press tint
  And it still reserves its 48px column, so the grid does not reflow
  # The threshold itself is the consumer's call — with a TanStack table, pass
  # isBulkSelectionActive(table) rather than re-deriving it (see api.yaml).
```

```gherkin
Scenario: The settings cell holds the column-settings trigger
  Given a TableSettingsCell in the header row
  Then it renders a 48px end-aligned <th> that tints on hover/press and draws
  the inset focus ring for a focus-visible trigger inside it
  And what the trigger opens is the consumer's choice — TableViewOptions with
  iconOnly is the ready-made cog + column-visibility menu
```

## Layout

```gherkin
Scenario: Overflow scrolls horizontally
  Given a table wider than its container
  When it renders
  Then the wrapping container scrolls horizontally, keeping the page intact
  And the container carries data-slot="table-container" (with or without sticky-header)
```

## Sticky header

```gherkin
Scenario: The header stays visible while the body scrolls
  Given a Table with sticky-header = true inside a height-constrained parent
  And more body rows than fit in the container
  When the user scrolls the container vertically
  Then the whole thead stays pinned to the top of the container
  And a header with several rows pins as one block
```

```gherkin
Scenario: Nothing scrolls without a height constraint
  Given a Table with sticky-header = true whose parent has no constrained height
  Then the container grows to fit the rows and the header has nothing to pin against
```

```gherkin
Scenario: A row header in the body is not pinned
  Given a Table with sticky-header = true
  And a TableHead rendered inside tbody as a row header
  When the body scrolls
  Then that TableHead scrolls with its row
```

```gherkin
Scenario: Pinned header cells stay opaque
  Given a Table with sticky-header = true
  Then header cells fill with var(--table-header-fill, var(--ui-background-surface-primary))
  And body rows do not show through them while scrolling
  When a sortable header is hovered or pressed
  Then --ui-table-header-cell-color-hover / -active layer over the fill
  And a consumer may override the fill by setting --table-header-fill
```

```gherkin
Scenario: Dividers in sticky mode
  Given a Table with sticky-header = true
  Then row dividers (--ui-table-global-row-border-*) are inset box-shadows on the cells
  And the last body row has no divider
  And TableFooter cells draw the divider on their top edge
```

```gherkin
Scenario: Reaching the scroll container
  Given a Table with a container-ref and/or container-class-name
  Then the ref resolves to, and the classes apply to, the scrolling container element
```

```gherkin
Scenario: Hover feedback
  Given a row in the body
  When the pointer is over it
  Then it takes the hover background token (unless selected, which wins)
```

```gherkin
Scenario: A wrapping cell grows the row
  Given a TableCell (or TableHead) with wrap = true holding multi-line content
  When it renders
  Then it uses whitespace-normal and drops the fixed row height
  And the row grows to fit the content
```

## Pagination (TablePagination)

TablePagination is a controlled, TanStack-independent bar. It renders from plain
props and never holds page state itself.

```gherkin
Scenario: Page controls report the range
  Given a TablePagination with page-index, page-count, page-size
  Then it shows "Page {page-index + 1} of {page-count}"
  And first/prev are disabled on the first page, next/last on the last page
```

```gherkin
Scenario: Changing the page
  Given a TablePagination
  When the user clicks first / prev / next / last
  Then the page-index-change event fires with the target zero-based index
  When the user picks a rows-per-page option
  Then the page-size-change event fires with that size
```

```gherkin
Scenario: Selection summary
  Given a TablePagination with total-rows and selected-rows
  Then it shows "{selected-rows} of {total-rows} row(s) selected."
```

## View options (TableViewOptions)

```gherkin
Scenario: Toggling column visibility
  Given a TableViewOptions with a { id, label, hidden, category? }[] of columns
  When the user toggles a column's checkbox in the dropdown
  Then the toggle event fires with that column's id
  And the consumer updates the column's hidden flag
```

```gherkin
Scenario: Searching columns
  Given an open TableViewOptions
  When the user types into the column search field
  Then only columns whose labels contain the query remain
  And an overridable empty state renders when no labels match
```

```gherkin
Scenario: Categorized columns
  Given columns sharing a category
  Then they render in a group programmatically named by that category
  And the category's Show all action is also named with the category
  When the user activates Show all
  Then the toggle event fires once for every hidden column in that category
```

```gherkin
Scenario: A long column list scrolls inside the dropdown
  Given the open column list is taller than the available viewport height
  Then the 300px dropdown is capped to the available height
  And the dropdown itself scrolls vertically
```

```gherkin
Scenario: The icon-only trigger fits the settings cell
  Given a TableViewOptions with icon-only = true
  Then its trigger is a cog-only icon button named by trigger-aria-label
  ("Column settings" by default), the shape that fits the 48px settings cell
  And the trigger-label is ignored in that form
```

## Headless state hooks

```gherkin
Scenario: useSortState drives a sortable header
  Given useSortState({ data })
  When a header calls toggleSort(columnId)
  Then the sort cycles none → asc → desc → none
  And sortedData reflects the current column + direction (alphanumeric by default)
  And getSortDirection(columnId) returns the value for TableHead's sort-direction
```

```gherkin
Scenario: useTableUrlState writes to the URL
  Given useTableUrlState()
  When the consumer advances the page via setPagination
  Then the namespaced tbl_page param is pushed onto the URL (history.pushState)
```

```gherkin
Scenario: useTableUrlState restores from the URL
  Given a URL that already carries tbl_page / tbl_sort params
  When the hook mounts
  Then it seeds its initial state from those params
  And a browser back/forward (popstate) re-syncs the state to the URL
```
