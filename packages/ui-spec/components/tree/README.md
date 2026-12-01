# Tree

Use Tree for a hierarchical list such as workloads, folders, or nested navigation. Use [TreeItem](../tree-item/README.md) for a standalone visual row. Tree builds the hierarchy and supplies keyboard navigation, focus, expansion, and activation.

```tsx
import { Tree } from '@acronis-platform/ui-react';

<Tree
  aria-label="Workloads"
  defaultExpandedIds={['cloud']}
  nodes={[
    { id: 'cloud', label: 'Cloud', children: [{ id: 'mail', label: 'Mail' }] },
    { id: 'local', label: 'Local' },
  ]}
/>;
```

Use `expandedIds` and `onExpandedIdsChange` to integrate expansion with lazy loading. Mark unloaded branches with `hasChildren: true` and supply their children when ready. Use `activeId` and `onActivate` when activation drives another part of the screen.

For checkbox selection, use `selectionMode="multiple"` and set `checkState` on checkable nodes. Handle `onCheckedChange` to update the node data. The tree announces `mixed` for partial selection. Each node ID must be unique within the tree and stable across updates.
