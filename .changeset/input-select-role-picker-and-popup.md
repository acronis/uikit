---
'@acronis-platform/ui-react': minor
---

Add an optional `description` prop to `InputSelectItem`. Descriptions wrap below the label in the standard secondary text style and are exposed separately to assistive technology.

Show the full 16 × 16 px checkmark on selected single-select options. Multiple-select options use the leading checkbox with a compact checkmark.

Match `InputSelect` and `Select` popup widths to their anchors by default, capped at the available horizontal space. Consumers can set a preferred width with `className`. Long descriptions stay within the popup. Hovering or focusing a clipped label reveals its full text in a tooltip for options and expandable groups, including labels rendered with inline markup. The tooltip follows the label's reading direction.
