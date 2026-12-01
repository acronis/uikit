# Tree behavior

- **Given** a collapsed branch, **when** its row is clicked, **then** the node is activated and the branch opens. Clicking its row again closes it. Clicking a leaf activates it.
- **Given** controlled expansion or activation, **when** the user requests a change, **then** the callback reports the request and the corresponding prop determines what is shown. Default values initialize uncontrolled state once.
- **Given** a branch with `hasChildren` and no loaded children, **when** it opens, **then** the expansion callback can start a load. The tree renders child rows when the consumer supplies them.
- **Given** multiple selection, **when** a checkable node receives Space or its checkbox is clicked, **then** only its check callback fires. Checked nodes request `false`. Unchecked and mixed nodes request `true`. The consumer owns cascades and derives any mixed states.
- **Given** a visible node is active, **when** it becomes active or its branch reveals it after mount, **then** the visual row scrolls into view while DOM focus stays where it is.
- **Given** the focused node becomes hidden or is removed, **when** the tree updates, **then** its nearest visible ancestor becomes the tab stop. If none survives, use the normal entry preference. Recover focus if the removed row held it and no other control has claimed it, including controls outside the tree's shadow root.
- **Given** there are no nodes, **then** the root is a named group outside the sequential tab order. Consumers can set `aria-busy` while data is loading.
- **Given** the tree lost all nodes while focused, **then** the empty group can hold focus temporarily. When rows return, focus the entry row if the group still holds focus.
