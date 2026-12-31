---
'@acronis-platform/ui-react': minor
---

DataTable: add `onRowClick` prop for row activation. Fires when a data row is clicked or when Enter/Space is pressed on the focused row, composing with `highlightCurrentRow`. Clicks on the built-in action cell never trigger it; a no-op for rows rendered via `renderRow`.
