# InputSelect

The next-gen select **field**: a label (with an optional required marker), a trigger
box showing the value / placeholder and a chevron, an optional description or error,
and a floating dropdown with an in-dropdown search, sections, single- or
multiple-selectable items, and loading / empty / error status. It composes Base UI
`Select` and the `--ui-input-select-*` token tier. The dropdown's placement is
controllable (`side` / `align` / offsets / collision avoidance, or an explicit
`anchor` element to position against instead of the trigger), and
`is-popover-styled` swaps its chrome to the popover look — see `behavior.md`.

> `Select` is an alias of this family (re-pointed off the deleted `--ui-form-*` tier).
> Prefer importing `InputSelect*` directly in new code.

## When to use

- Choosing one (or several, with `multiple`) options from a list, with full field
  furniture (label / description / error) and optional in-dropdown search / grouping /
  status.

## When not to use

- For a free-text field — use `InputText`; for a search box — use `Search` /
  `InputSearch`.
- For a small fixed set shown inline — consider `Radio` (single) or `Checkbox` group.
- The nested **tenant-tree** picker (Recent/Browse, collapsible tenant items) is a
  separate follow-up component.

## Examples

```tsx
import {
  InputSelect,
  InputSelectField,
  InputSelectLabel,
  InputSelectTrigger,
  InputSelectValue,
  InputSelectContent,
  InputSelectSearch,
  InputSelectSection,
  InputSelectSectionLabel,
  InputSelectItem,
  InputSelectDescription,
  InputSelectError,
  InputSelectStatus,
} from '@acronis-platform/ui-react';

<InputSelect
  items={{ apple: 'Apple', banana: 'Banana' }}
  value={fruit}
  onValueChange={setFruit}
>
  <InputSelectField>
    <InputSelectLabel required>Fruit</InputSelectLabel>
    <InputSelectTrigger>
      <InputSelectValue placeholder="Select an option" />
    </InputSelectTrigger>
    <InputSelectDescription>Pick your favourite</InputSelectDescription>
  </InputSelectField>
  <InputSelectContent>
    <InputSelectSection>
      <InputSelectSectionLabel>Fruits</InputSelectSectionLabel>
      <InputSelectItem value="apple">Apple</InputSelectItem>
      <InputSelectItem value="banana">Banana</InputSelectItem>
    </InputSelectSection>
  </InputSelectContent>
</InputSelect>;

// Multiple selection
<InputSelect multiple value={tags} onValueChange={setTags}>
  …
</InputSelect>;

// Empty status instead of items
<InputSelectContent>
  <InputSelectStatus variant="empty">No data found</InputSelectStatus>
</InputSelectContent>;
```

## Parts

| Part                      | Element    | Description                                                       |
| ------------------------- | ---------- | ----------------------------------------------------------------- |
| `InputSelectField`        | `<div>`    | Vertical field stack (label / trigger / description-error).       |
| `InputSelectLabel`        | `<label>`  | Field label (auto-associated); `required` adds `*`.               |
| `InputSelectTrigger`      | `<button>` | The combobox box; `aria-invalid` switches to the error look.      |
| `InputSelectValue`        | `<span>`   | Selected label or placeholder.                                    |
| `InputSelectContent`      | `<div>`    | The floating listbox popup.                                       |
| `InputSelectSearch`       | `<div>`    | In-dropdown search row; drives live filtering of the items.       |
| `InputSelectSection`      | `<div>`    | A labelled group of items.                                        |
| `InputSelectSectionLabel` | `<div>`    | The group heading.                                                |
| `InputSelectItem`         | `<div>`    | An option; trailing check (single) / leading checkbox (multiple). |
| `InputSelectExpander`     | `<button>` | Non-selectable expand/collapse toggle for a tree group.           |
| `InputSelectDescription`  | `<p>`      | Helper text (normal state).                                       |
| `InputSelectError`        | `<p>`      | Error message; replaces the description.                          |
| `InputSelectStatus`       | `<div>`    | Loading / empty / error row shown instead of items.               |

A selected single-select option displays the full `Check` glyph at 16 × 16 px.
Pass `description` to `InputSelectItem` for secondary text underneath its label.
The label remains the display text and the default search text.

`useInputSelectFilter()` reads the search query set by `InputSelectSearch`;
use it inside a custom tree/item renderer to filter items the flat
`InputSelectItem` auto-filter doesn't cover.

The popup normally matches the trigger or explicit anchor and stays within the
available horizontal space. A picker that needs more room can pass a width to
`InputSelectContent`, for example `className="w-80"`. Long option descriptions
wrap inside the popup, including identifiers without spaces.
Pass the option labels in the root `items` map so the trigger displays them
after selection. Clipped labels show their full text when the option or
expandable group is hovered or receives keyboard focus.

`InputSelectContent` can set `portalContainer` directly or inherit one from a
`PortalContainerProvider`. If the target resolves, the popup uses fixed
positioning so a scrolling, overflow-clipped container does not clip it or
break its alignment with the trigger (or explicit `anchor`). Without a resolved
target, it keeps the platform positioning default.
