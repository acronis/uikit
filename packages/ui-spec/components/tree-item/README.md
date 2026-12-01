# TreeItem

One flat row of a tree or nested-list UI: an optional expand chevron, an optional
checkbox, an optional leading icon, the row title, and an optional trailing
extras slot. The [Tree container](../tree/README.md) composes these rows and
supplies hierarchy, expansion, activation, and keyboard navigation.

## Usage

Use `TreeItem` directly for a standalone visual row or a custom composition.

```tsx
import { TreeItem } from '@acronis-platform/ui-react';

<TreeItem title="Cloud applications" hasIcon isExpandable={false} />;
```

`isExpandable` shows the chevron, `expanded` rotates it, and `selected` paints
the row's highlighted fill. Use `checkboxProps` to configure an optional
standalone checkbox. See [accessibility.md](./accessibility.md) when composing
a row outside the Tree container.

## Parts

| Part       | Element | Notes                                                                                             |
| ---------- | ------- | ------------------------------------------------------------------------------------------------- |
| row (root) | `div`   | Polymorphic via `render`; carries the hover / `selected` fill and focus ring                      |
| `expander` | `span`  | Optional (`isExpandable`, default on); `aria-hidden` chevron, flips in RTL, rotates on `expanded` |
| `checkbox` | `span`  | Optional (`hasCheckbox`); the shared `Checkbox`, `aria-label` defaults to title                   |
| `icon`     | `span`  | Optional (`hasIcon`); falls back to the design's square-dashed placeholder                        |
| `title`    | `span`  | The row label; takes the remaining width and truncates                                            |
| `extras`   | `span`  | Optional (`hasExtras`, default on); the trailing `children` slot                                  |

## Design status

**No dedicated token tier.** `tokens-pd` ships no `Tree` tier: the Figma node's
variables still sit in the pre-next-gen `componentLegacy/tree/*` and
`componentLegacy/sidebar/*` namespaces, which the `brand.components` migration
has not reached. Every colour the row paints therefore comes from the semantic
tier. Layout utilities match the 8px gap and base padding, 128px minimum row
width, 4px slot inset, and 16px minimum extras well. The start padding also
includes the 8px gap after the zero-width L1 nesting layer. See
[`tokens.yaml`](./tokens.yaml).

**Deviation from the Figma frame — the extras well.** Figma measures the trailing
slot as `min-w-[16px] w-[24px]`; the 24px is the resolved width of its
placeholder content in a hug-content frame, not a constraint. The implementation
keeps the 16px minimum and lets the slot grow, because a hard 24px would clip the
action buttons and count badges the slot exists to hold.
