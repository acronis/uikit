# Table

Displays rows and columns of data. Composable from native table parts, with
sortable column headers, a selected row state, wrappable cells, fixed-width
leading selection and trailing actions/settings cells, an opt-in sticky header
for scrolling bodies, and — as
TanStack-independent companions — a pagination bar and a show/hide-columns
menu. Two headless hooks (`useSortState`, `useTableUrlState`) supply optional
sort and URL-synced state.

> **Status: draft (design-pending v1).** Ported from the legacy
> `@acronis-platform/shadcn-uikit` `Table` and informed by the pre-release Table
> design (shadcn-uikit Figma, node 2948-2416). Themed by the existing
> `--ui-table-*` token tier. The TanStack-backed **`DataTable`** (sorting,
> selection, pagination over these primitives) now ships alongside — also draft
> — and composes these parts. Reconcile with
> `/figma-component Table <url> --update` once the design is ready for dev.

## When to use

- Showing structured, comparable data in rows and columns (lists of workloads,
  invoices, devices, …).
- When you need sortable columns and/or row selection on top of native table
  semantics.
- When you want the pagination bar or the show/hide-columns menu without pulling
  in `@tanstack/react-table` — pair the parts with your own or the
  `useSortState` / `useTableUrlState` hooks.

## When not to use

- For a full data grid whose state (sorting/filtering/pagination/selection/
  column resizing/sticky columns) is managed for you — use the `DataTable`,
  which composes these primitives.
- For non-tabular layout — use CSS grid/flex, not a table.

## Parts

| Part                | Element   | Purpose                                                                                                                                                                                   |
| ------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Table`             | `table`   | The table, in a scrollable container (`data-slot="table-container"`); `stickyHeader` pins the header.                                                                                     |
| `TableHeader`       | `thead`   | Column-header section.                                                                                                                                                                    |
| `TableBody`         | `tbody`   | Data rows section.                                                                                                                                                                        |
| `TableFooter`       | `tfoot`   | Summary section with a top divider.                                                                                                                                                       |
| `TableRow`          | `tr`      | A row; `selected` applies the active state.                                                                                                                                               |
| `TableHead`         | `th`      | Column header; `sortable` + `sortDirection` + `onSort`; `wrap`.                                                                                                                           |
| `TableCell`         | `td`      | A data cell; `wrap` lets it grow to fit multi-line content.                                                                                                                               |
| `TableSelectCell`   | `td`/`th` | 32px leading selection cell for a `Checkbox`; `header` renders the select-all `th`.                                                                                                       |
| `TableActionsCell`  | `td`      | 48px trailing cell for a row's overflow trigger; owns the hover/press tint and focus ring.                                                                                                |
| `TableSettingsCell` | `th`      | 48px trailing header cell for the column-settings trigger.                                                                                                                                |
| `TableCaption`      | `caption` | Optional caption below the table.                                                                                                                                                         |
| `TablePagination`   | `div`     | Plain-prop pagination bar (no TanStack dependency).                                                                                                                                       |
| `TableViewOptions`  | `div`     | Searchable, internally scrolling show/hide-columns dropdown. Optional `category` values create labelled sections with per-category Show all actions; `iconOnly` fits `TableSettingsCell`. |

## Sticky header

`Table` takes an opt-in `stickyHeader` (default `false`) that pins the whole
`thead` to the top of the scroll container while the body scrolls.

- The container takes the height its parent gives it, so the parent must be
  height-constrained (for example a fixed-height flex column). With no
  constraint nothing scrolls.
- Every header row pins as one block, so multi-row (grouped) headers stay
  together. A `TableHead` used as a row header inside `tbody` is not pinned.
- Header cells use an opaque fill, `var(--table-header-fill,
var(--ui-background-surface-primary))`. Set `--table-header-fill` on the table or
  an ancestor to override it. Sortable-header hover/press tints
  (`--ui-table-header-cell-color-hover` / `-active`) layer over that fill.
- Row dividers (`--ui-table-global-row-border-*`) are drawn as inset box-shadows
  instead of collapsed borders: the last body row has no divider, `TableFooter`
  cells draw a top divider, and cell corners are square.
- `containerRef` (a ref to the scroll container) and `containerClassName` (extra
  container classes) are the integration hooks. The container always carries
  `data-slot="table-container"`, sticky or not.

## Hooks

Headless helpers for the `Table` primitives — no TanStack dependency, no visual
output. They drive the parts' props and own the state.

| Hook               | Purpose                                                                                                                                                             |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useSortState`     | Client-side single-column sort. Returns `sortedData` + `getSortDirection` / `toggleSort` shaped for `TableHead`.                                                    |
| `useTableUrlState` | Syncs pagination / sorting / column-filter state to and from the URL query string (namespaced `tbl_*` keys) via `history.pushState` + `popstate` — router-agnostic. |

## Examples

```tsx
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableSelectCell,
  TableActionsCell,
  TableSettingsCell,
  TablePagination,
  TableViewOptions,
  ButtonIcon,
  Checkbox,
  Tag,
} from '@acronis-platform/ui-react';
import { useSortState } from '@acronis-platform/ui-react'; // headless hook
import { EllipsisIcon } from '@acronis-platform/icons-react/stroke-mono';

// Sortable header driven by the headless sort hook
const { sortedData, getSortDirection, toggleSort } = useSortState({ data });

<TableHead
  sortable
  sortDirection={getSortDirection('name')}
  onSort={() => toggleSort('name')}
>
  Name
</TableHead>

// Wrappable cell — drops the fixed row height and grows to fit multi-line content
<TableCell wrap>{longDescription}</TableCell>

// Header row — select-all cell leading, column-settings cell trailing
<TableRow>
  <TableSelectCell header>
    <Checkbox checked={allChecked} onCheckedChange={toggleAll} aria-label="Select all" />
  </TableSelectCell>
  <TableHead>Name</TableHead>
  <TableSettingsCell>
    <TableViewOptions
      iconOnly
      columns={columns}
      onToggle={toggleColumn}
    />
  </TableSettingsCell>
</TableRow>

// Selectable row, with the trailing overflow-actions cell
<TableRow selected={checked}>
  <TableSelectCell>
    <Checkbox checked={checked} onCheckedChange={setChecked} aria-label="Select row" />
  </TableSelectCell>
  <TableCell>web-server-01</TableCell>
  <TableCell><Tag>Protected</Tag></TableCell>
  <TableActionsCell bulkSelectionActive={bulkSelectionActive}>
    <ButtonIcon aria-label="Row actions"><EllipsisIcon /></ButtonIcon>
  </TableActionsCell>
</TableRow>

// Pagination bar — plain props, no TanStack
<TablePagination
  pageIndex={pageIndex}
  pageCount={pageCount}
  pageSize={pageSize}
  totalRows={rows.length}
  onPageIndexChange={setPageIndex}
  onPageSizeChange={setPageSize}
/>;
```
