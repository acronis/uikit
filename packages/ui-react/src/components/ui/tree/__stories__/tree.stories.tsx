import * as React from 'react';
import { FolderIcon } from '@acronis-platform/icons-react/stroke-mono';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';

import { Tree, type TreeNode } from '../tree';
import { nodes } from './tree-fixtures';

const meta = {
  title: 'UI/Tree',
  component: Tree,
  tags: ['autodocs'],
  args: { 'aria-label': 'Workloads', nodes, className: 'w-72' },
  parameters: { a11y: { test: 'error' } },
} satisfies Meta<typeof Tree>;

export default meta;
type Story = StoryObj<typeof meta>;

export const KeyboardNavigation: Story = {
  args: {
    nodes: [{ ...nodes[0], icon: <FolderIcon size={16} /> }, nodes[1]],
  },
  parameters: {
    docs: {
      source: {
        code: `import { FolderIcon } from '@acronis-platform/icons-react/stroke-mono';
import { Tree } from '@acronis-platform/ui-react';

<Tree
  aria-label="Workloads"
  nodes={[
    {
      id: 'cloud',
      label: 'Cloud',
      icon: <FolderIcon size={16} />,
      children: [{ id: 'mail', label: 'Mail' }],
    },
    { id: 'local', label: 'Local' },
  ]}
/>`,
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const cloud = canvas.getByRole('treeitem', { name: 'Cloud' });
    const local = canvas.getByRole('treeitem', { name: 'Local' });

    await userEvent.tab();
    await expect(cloud).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(cloud).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{ArrowRight}');
    const mail = canvas.getByRole('treeitem', { name: 'Mail' });
    await expect(mail).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    await expect(cloud).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard('{ArrowRight}{End}');
    await expect(local).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}{Home}{ArrowDown}{Enter}');
    const selected = canvas.getByRole('treeitem', { name: 'Mail' });
    await expect(selected).toHaveAttribute('aria-selected', 'true');
    await expect(selected).toHaveAttribute('tabindex', '0');
    await expect(cloud).toHaveAttribute('tabindex', '-1');
  },
};

function CheckboxTree() {
  const [checked, setChecked] = React.useState(false);
  const checkable: TreeNode[] = [
    {
      ...nodes[0],
      checkState: 'mixed',
      children: [{ id: 'mail', label: 'Mail', checkState: true }],
    },
    { ...nodes[1], checkState: checked },
  ];

  return (
    <Tree
      aria-label="Workloads"
      className="w-72"
      nodes={checkable}
      selectionMode="multiple"
      defaultExpandedIds={['cloud']}
      onCheckedChange={(id, next) => {
        if (id === 'local') setChecked(next);
      }}
    />
  );
}

export const CheckboxSelection: Story = {
  render: () => <CheckboxTree />,
  parameters: {
    docs: {
      source: {
        code: `import { Tree } from '@acronis-platform/ui-react';

<Tree
  aria-label="Workloads"
  selectionMode="multiple"
  defaultExpandedIds={['cloud']}
  nodes={[
    {
      id: 'cloud',
      label: 'Cloud',
      checkState: 'mixed',
      children: [{ id: 'mail', label: 'Mail', checkState: true }],
    },
    { id: 'local', label: 'Local', checkState: localChecked },
  ]}
  onCheckedChange={handleCheckedChange}
/>`,
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const cloud = canvas.getByRole('treeitem', { name: 'Cloud' });
    const mail = canvas.getByRole('treeitem', { name: 'Mail' });
    const local = canvas.getByRole('treeitem', { name: 'Local' });
    const [checkbox] = within(local).getAllByRole('checkbox', { hidden: true });

    await userEvent.tab();
    await expect(mail).toHaveFocus();
    await userEvent.click(checkbox);
    await expect(local).toHaveAttribute('aria-checked', 'true');
    await expect(local).not.toHaveAttribute('aria-selected');
    await expect(cloud).toHaveAttribute('aria-checked', 'mixed');
    await expect(cloud).toHaveAttribute('aria-expanded', 'true');
    await expect(mail).toHaveFocus();
  },
};

function ReplacingTree() {
  const [currentNodes, setNodes] = React.useState(nodes);

  return (
    <>
      <Tree
        aria-label="Workloads"
        className="w-72"
        nodes={currentNodes}
        onActivate={() => setNodes([{ id: 'new', label: 'New source' }])}
      />
      <button type="button">After tree</button>
    </>
  );
}

export const FocusRecovery: Story = {
  render: () => <ReplacingTree />,
  tags: ['!autodocs'],
  parameters: {
    snapshot: { skip: true },
    docs: {
      source: {
        code: `import { Tree } from '@acronis-platform/ui-react';

<Tree aria-label="Workloads" nodes={nodes} onActivate={handleActivate} />`,
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole('treeitem', { name: 'Cloud' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    const replacement = canvas.getByRole('treeitem', { name: 'New source' });
    await expect(replacement).toHaveFocus();
    await userEvent.tab();
    await expect(
      canvas.getByRole('button', { name: 'After tree' })
    ).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(replacement).toHaveFocus();
  },
};
