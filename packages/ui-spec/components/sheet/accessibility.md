# Sheet — accessibility

- The panel is a Base UI `Dialog.Popup`: `role="dialog"` + `aria-modal`, labelled
  by `SheetTitle` (`aria-labelledby`) and described by `SheetDescription`
  (`aria-describedby`). The context header's subject heading also registers
  as the title inside `SheetContent`, without manual ID wiring. Breadcrumbs
  and badges are excluded from the dialog name. A standalone host must label
  its container itself, for example by referencing the heading's `titleId`.
- Give the breadcrumb navigation a localized accessible name, identify the
  current step, and use links for destinations or buttons for actions.
- Focus is trapped within the open panel and returns to the trigger on close;
  background scroll is locked while open (Base UI). `Esc` and an outside press
  dismiss an uncontrolled sheet.
- The close button is a real button labelled "Close" (sr-only text) and shows a
  visible focus ring (`--ui-focus-primary`).
- The optional resize handle is a focusable vertical separator with a localized
  name and width values. Left grows and Right shrinks the right-edge sheet;
  `resizeLabel` customizes its name. It follows the sheet's main controls in
  focus order rather than taking initial focus away from them.
- A side panel is still a modal dialog — keep it for focused tasks/detail views;
  don't trap the user in one for primary navigation.

## Contrast

Title uses `--ui-text-on-surface-primary` and description/close use
`--ui-text-on-surface-secondary` over the `--ui-background-surface-secondary`
panel; the default header/footer bars use `--ui-background-surface-primary`.
The context header uses `--ui-background-surface-secondary`. Both headers
use `--ui-border-on-surface-border` for the divider.
