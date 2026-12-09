---
'@acronis-platform/ui-react': minor
---

feat(table): add opt-in stickyHeader to Table and DataTable

- `Table` and `DataTable` accept `stickyHeader` (default `false`), `containerRef` and `containerClassName`. With `stickyHeader` the whole header pins while the body scrolls; the parent must be height-constrained, otherwise nothing scrolls. The header fill can be overridden with `--table-header-fill`.
- The `Table` scroll container always carries `data-slot="table-container"`, with or without `stickyHeader`.
