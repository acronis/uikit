# Tree accessibility

Give the tree a localized accessible name using `aria-labelledby` or `aria-label`. Each node is named by its `label`. A treeitem owns its nested group, and only branches have `aria-expanded`. Nodes expose level and sibling position and size. Provide the full sibling geometry when rendering a partial set.

A populated tree has one sequential tab stop. On initial entry, prefer the active node in single mode or the first fully checked visible node in multiple mode, then the first visible node. Subsequent Tab entries can use the last visible focused node. Tab and Shift+Tab leave the widget normally. The focus ring identifies the focused row independently of activation or checking.

While no nodes are available, the root is a named group outside the sequential tab order. Set `aria-busy` during loading. The group can temporarily retain focus after the last focused row disappears. Focus returns to a row when items arrive if the group still holds focus.

| Key        | Behavior                                                                           |
| ---------- | ---------------------------------------------------------------------------------- |
| Down / Up  | Move to the next / previous visible node without wrapping.                         |
| Home / End | Move to the first / last visible node.                                             |
| Right      | Open a closed branch or focus the first visible child of an open branch.           |
| Left       | Close an open branch or move from a leaf or closed branch to its parent.           |
| Enter      | Activate the focused node.                                                         |
| Space      | Activate in single mode or toggle the focused node's check state in multiple mode. |

Single selection is announced with `aria-selected`. Multiple selection is announced with `aria-multiselectable` on the tree and `aria-checked` on checkable nodes. In multiple mode, the active node has `aria-current="true"` independently of focus and checkbox selection. The visual checkbox is hidden from assistive technology and excluded from sequential focus. Use display-only icons and trailing content so every row remains a single keyboard target.

[WAI-ARIA Tree View Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/)
