import type { TreeNode } from '../tree';

export const nodes: readonly TreeNode[] = [
  {
    id: 'cloud',
    label: 'Cloud',
    children: [{ id: 'mail', label: 'Mail' }],
  },
  { id: 'local', label: 'Local' },
];
