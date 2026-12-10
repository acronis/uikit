# Table — accessibility

Table renders native table semantics (`<table>`/`<thead>`/`<tbody>`/`<tr>`/
`<th>`/`<td>`/`<caption>`), so assistive tech announces rows, columns, and
headers natively. Use the parts as their elements intend.

## Roles & semantics

- The root is a native `<table>` (role `table`); `<th>` are column headers
  (role `columnheader`), `<td>` are cells (role `cell`).
- Provide a `TableCaption` (or an `aria-label`/`aria-labelledby` on the table)
  so the table has an accessible name.
- For row/column header association in complex tables, set `scope="col"` /
  `scope="row"` on the relevant `<th>` (passes through as a native attribute).

## Sorting

- A `sortable` `TableHead` sets **`aria-sort`** on the `<th>`: `none` when
  unsorted, `ascending` / `descending` when sorted — so screen readers announce
  the current sort.
- The sort affordance is a real **`<button>`**, so it is reachable by Tab and
  activates with **Enter / Space**; it shows a `--ui-focus-primary` focus ring.

## Selection

- Selection is expressed by rendering a `Checkbox` in a leading cell; label it
  (`aria-label`) and use an `aria-label="Select all"` checkbox in the header.
- A selected `TableRow` sets `data-state="selected"` for styling — pair it with
  the checkbox's checked state so the visual and programmatic states agree.

## Sticky header

`stickyHeader` is a visual change only: the `thead`, `th` and `td` elements and
their roles stay native, so the semantics above are unchanged. The scroll
container is a plain `div` with `data-slot="table-container"`; it adds no role
or label, so name the table itself (caption or `aria-label`). Header cells fill
with `--table-header-fill` (default `--ui-background-surface-primary`), so the
header label color `--ui-table-header-label-color` is read against that fill
when sticky; re-verify contrast if you override `--table-header-fill`.

## Pagination & view options

- `TablePagination`'s page controls are icon buttons with explicit labels ("Go
  to first page" / "…previous page" / "…next page" / "…last page"); the
  rows-per-page control is a labelled `Select` ("Rows per page"). Disabled
  buttons at the range ends carry the native `disabled` state.
- `TableViewOptions` is a Base UI dropdown menu (keyboard-navigable) of checkbox
  items; each row shows a presentational checkbox box beside the column name and
  the row itself carries `role="menuitemcheckbox"` + `aria-checked`. The trigger
  has a visible "View" label, or — with `iconOnly` — is a cog-only icon button
  named by `triggerAriaLabel` (default "Column settings"). Each categorized
  group is named by its visible heading, and each repeated Show all action
  combines its localized visible label with that category so assistive
  technology can distinguish the actions.

## Contrast

- Cell text uses `--ui-table-data-value-color-idle`, headers
  `--ui-table-header-label-color`, dividers `--ui-table-global-row-border-color`;
  row hover/active use `--ui-table-data-row-color-{hover,active}`; sortable-header
  hover/press use `--ui-table-header-cell-color-{hover,active}`. These meet
  WCAG AA against the page surface in light and dark themes. Re-verify against
  the final palette once the design is confirmed ready for dev.
