import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  FolderIcon,
  NodeTreeIcon,
  PencilIcon,
} from '@acronis-platform/icons-react/stroke-mono';

import { ButtonIcon } from '../../button-icon';
import { Tag } from '../../tag';
import { Tree, type TreeNode } from '../../tree';
import { TreeItem } from '../tree-item';

const meta = {
  title: 'UI/TreeItem',
  component: TreeItem,
  tags: ['autodocs'],
  parameters: {
    docs: { source: { type: 'dynamic', excludeDecorators: true } },
  },
  argTypes: {
    title: {
      control: 'text',
      description:
        "The row's label — mirrors the Figma `title` property. Truncates rather than wrapping. Component-rendered text, so it is a prop with the literal only as its default; it shadows the native `title` tooltip attribute.",
      table: {
        type: { summary: 'string' },
        defaultValue: { summary: "'Title'" },
        category: 'Content',
      },
    },
    isExpandable: {
      control: 'boolean',
      description:
        'Show the leading expand chevron. A purely visual affordance — this row implements no expand/collapse and renders no nested list; the consumer owns that state.',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'true' },
        category: 'Appearance',
      },
    },
    expanded: {
      control: 'boolean',
      description:
        "Whether the row's nested list is currently expanded. Purely visual — it only rotates the leading chevron to reflect state the consumer already owns (and should also mirror via `aria-expanded`). No effect when `isExpandable` is false.",
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
        category: 'State',
      },
    },
    hasCheckbox: {
      control: 'boolean',
      description:
        'Show a leading `Checkbox`. The row holds no checked state — drive it through `checkboxProps`. Its `aria-label` defaults to `title`, since the box has no visible label of its own.',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
        category: 'Appearance',
      },
    },
    checkboxProps: {
      control: false,
      description:
        'Props forwarded verbatim to the leading `Checkbox` (`checked`, `onCheckedChange`, `indeterminate`, `aria-label`, …).',
      table: { type: { summary: 'CheckboxProps' }, category: 'Behavior' },
    },
    hasIcon: {
      control: 'boolean',
      description: 'Show the leading icon slot.',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
        category: 'Appearance',
      },
    },
    icon: {
      control: false,
      description:
        "The leading icon. Only rendered when `hasIcon` is set; falls back to the design's `SquareDashedIcon` placeholder.",
      table: { type: { summary: 'ReactNode' }, category: 'Content' },
    },
    hasExtras: {
      control: 'boolean',
      description:
        'Render the trailing extras slot (`children`) at all. When false the children are dropped entirely.',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'true' },
        category: 'Appearance',
      },
    },
    children: {
      control: false,
      description:
        'Trailing extras — action buttons, a count badge. Only rendered when `hasExtras` is true.',
      table: { type: { summary: 'ReactNode' }, category: 'Content' },
    },
    selected: {
      control: 'boolean',
      description:
        "Whether the row is selected — the Figma `variant` axis. Paints the persistent highlighted background (`--ui-background-surface-active`), the same fill the design's `state=active` swatch previews.",
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
        category: 'State',
      },
    },
    onClick: {
      control: false,
      description:
        'Fired when the row is clicked. Selection and expansion are the consumer’s to own.',
      table: { type: { summary: 'MouseEventHandler' }, category: 'Events' },
    },
    tabIndex: {
      control: 'number',
      description:
        'Not set by the component — pass it (or a roving tabindex) if your tree focuses rows. The focus ring paints on `:focus-visible`.',
      table: { type: { summary: 'number' }, category: 'Behavior' },
    },
    render: {
      control: false,
      description:
        'Base UI render prop — replace the underlying `<div>` (e.g. with the `<li role="treeitem">` of a real ARIA tree).',
      table: { type: { summary: 'RenderProp' }, category: 'Composition' },
    },
  },
  args: {
    title: 'Title',
    isExpandable: true,
    expanded: false,
    hasCheckbox: false,
    hasIcon: false,
    hasExtras: true,
    selected: false,
  },
} satisfies Meta<typeof TreeItem>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The Figma default: chevron + title, nothing else. */
export const Default: Story = {};

export const WithIcon: Story = {
  args: { hasIcon: true, title: 'Workloads' },
};

/** A custom icon replaces the design's `SquareDashedIcon` placeholder. */
export const WithCustomIcon: Story = {
  args: { hasIcon: true, icon: <FolderIcon size={16} />, title: 'Backups' },
};

export const WithCheckbox: Story = {
  args: { hasCheckbox: true, hasIcon: true, title: 'Select this workload' },
};

export const Selected: Story = {
  args: { selected: true, hasIcon: true, title: 'Workloads' },
  parameters: { snapshot: { hoverSelector: '[data-slot="tree-item"]' } },
};

/** The trailing slot takes whatever the row needs — a count, an action. */
export const WithExtras: Story = {
  args: {
    hasIcon: true,
    title: 'Protected devices',
    children: <Tag variant="info">12</Tag>,
  },
};

export const WithActionExtras: Story = {
  args: {
    hasIcon: true,
    title: 'Backups',
    children: (
      <ButtonIcon aria-label="Rename">
        <PencilIcon size={16} />
      </ButtonIcon>
    ),
  },
};

/**
 * `expanded` rotates the chevron a quarter turn to point down. The row still
 * renders no nested list — the consumer owns the open state and the children.
 */
export const Expanded: Story = {
  args: { expanded: true, hasIcon: true, title: 'Workloads' },
};

/** A leaf row: no chevron, so nothing suggests it can be expanded. */
export const NotExpandable: Story = {
  args: { isExpandable: false, hasIcon: true, title: 'readme.md' },
};

/** `hasExtras={false}` drops the trailing slot and its children entirely. */
export const WithoutExtras: Story = {
  args: {
    hasExtras: false,
    hasIcon: true,
    title: 'Workloads',
    children: <Tag variant="info">12</Tag>,
  },
};

/** Long labels truncate rather than wrapping or widening the row. */
export const TruncatedTitle: Story = {
  args: {
    hasIcon: true,
    title:
      'A very long workload group name that cannot possibly fit in this row',
  },
  render: (args) => (
    <div className="w-72">
      <TreeItem {...args} />
    </div>
  ),
};

/** Tree supplies the structure and interaction for these visual rows. */
export const ComposedTree: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { FolderIcon } from '@acronis-platform/icons-react/stroke-mono';
import { Tag, Tree } from '@acronis-platform/ui-react';

<Tree
  aria-label="Workloads"
  defaultExpandedIds={['all']}
  defaultActiveId="cloud"
  nodes={[
    {
      id: 'all',
      label: 'All workloads',
      icon: <FolderIcon size={16} />,
      extras: <Tag variant="info">24</Tag>,
      children: [
        { id: 'agents', label: 'Machines with agents', hasChildren: true },
        { id: 'cloud', label: 'Cloud applications' },
        { id: 'unmanaged', label: 'Unmanaged workloads' },
      ],
    },
  ]}
/>`,
      },
    },
  },
  render: () => (
    <Tree
      aria-label="Workloads"
      className="w-72"
      defaultExpandedIds={['all']}
      defaultActiveId="cloud"
      nodes={[
        {
          id: 'all',
          label: 'All workloads',
          icon: <FolderIcon size={16} />,
          extras: <Tag variant="info">24</Tag>,
          children: [
            {
              id: 'agents',
              label: 'Machines with agents',
              icon: <FolderIcon size={16} />,
              hasChildren: true,
            },
            { id: 'cloud', label: 'Cloud applications' },
            { id: 'unmanaged', label: 'Unmanaged workloads' },
          ],
        },
      ]}
    />
  ),
};

// Four levels: root → group → tenant → workload.
const workloadTree: TreeNode = {
  id: 'all',
  label: 'All workloads',
  icon: <FolderIcon size={16} />,
  children: [
    {
      id: 'agents',
      label: 'Machines with agents',
      icon: <FolderIcon size={16} />,
      children: [
        {
          id: 'obsidian',
          label: 'Obsidian Legal Group',
          icon: <FolderIcon size={16} />,
          children: [
            {
              id: 'obsidian-dc1',
              label: 'dc-01.obsidian.local',
              icon: <NodeTreeIcon size={16} />,
            },
            {
              id: 'obsidian-web',
              label: 'web-01.obsidian.local',
              icon: <NodeTreeIcon size={16} />,
            },
          ],
        },
        {
          id: 'cedar',
          label: 'Cedar Grove Capital',
          icon: <FolderIcon size={16} />,
          children: [
            {
              id: 'cedar-sql',
              label: 'sql-01.cedar.local',
              icon: <NodeTreeIcon size={16} />,
            },
            {
              id: 'cedar-file',
              label: 'file-01.cedar.local',
              icon: <NodeTreeIcon size={16} />,
            },
          ],
        },
      ],
    },
    {
      id: 'cloud',
      label: 'Cloud applications',
      icon: <FolderIcon size={16} />,
      children: [
        {
          id: 'm365',
          label: 'Microsoft 365',
          icon: <FolderIcon size={16} />,
          children: [
            {
              id: 'm365-mail',
              label: 'Mailboxes',
              icon: <NodeTreeIcon size={16} />,
            },
            {
              id: 'm365-sites',
              label: 'SharePoint sites',
              icon: <NodeTreeIcon size={16} />,
            },
          ],
        },
        {
          id: 'gws',
          label: 'Google Workspace',
          icon: <FolderIcon size={16} />,
          children: [
            {
              id: 'gws-drive',
              label: 'Shared drives',
              icon: <NodeTreeIcon size={16} />,
            },
          ],
        },
      ],
    },
    {
      id: 'unmanaged',
      label: 'Unmanaged workloads',
      icon: <NodeTreeIcon size={16} />,
    },
  ],
};

/** A four-level Tree using TreeItem for the visual rows. */
export const ExpandCollapseTree: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Tree } from '@acronis-platform/ui-react';

<Tree
  aria-label="Workloads"
  nodes={[workloadTree]}
  defaultExpandedIds={['all', 'agents', 'obsidian']}
/>`,
      },
    },
  },
  render: () => (
    <Tree
      aria-label="Workloads"
      className="w-80"
      nodes={[workloadTree]}
      defaultExpandedIds={['all', 'agents', 'obsidian']}
    />
  ),
};

type CheckState = 'checked' | 'unchecked' | 'mixed';

function collectLeafIds(node: DemoTreeNode): string[] {
  if (!node.children?.length) return [node.id];
  return node.children.flatMap(collectLeafIds);
}

// Recurses over the full tree, so a collapsed branch still reflects its hidden leaves.
function stateOf(
  node: DemoTreeNode,
  leaves: Record<string, boolean>
): CheckState {
  if (!node.children?.length) {
    return leaves[node.id] ? 'checked' : 'unchecked';
  }
  const states = node.children.map((child) => stateOf(child, leaves));
  if (states.every((s) => s === 'checked')) return 'checked';
  if (states.every((s) => s === 'unchecked')) return 'unchecked';
  return 'mixed';
}

// Only leaf state is stored. Branch state is derived on every render, so a parent
// can never drift out of sync with the rows beneath it.
function DerivedCheckboxWorkloadTree() {
  const [expanded, setExpanded] = React.useState<Record<string, boolean>>({
    all: true,
    agents: true,
    obsidian: true,
  });
  const [leaves, setLeaves] = React.useState<Record<string, boolean>>({
    'cedar-sql': true,
  });
  const toggle = (id: string) =>
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  const stop = (event: React.SyntheticEvent) => event.stopPropagation();
  // The checkbox's wrapper slot is padded, so clicks there miss the Checkbox's own
  // stopPropagation and reach the row. Filter by target instead.
  const fromCheckbox = (event: React.SyntheticEvent) =>
    event.target instanceof Element &&
    !!event.target.closest('[data-slot="tree-item-checkbox"]');

  const renderNode = (
    node: DemoTreeNode,
    level = 1,
    posInSet = 1,
    setSize = 1
  ): React.ReactNode => {
    const branch = !!node.children?.length;
    const open = branch && !!expanded[node.id];
    const s = stateOf(node, leaves);

    const setChecked = (checked: boolean) => {
      if (!branch) {
        setLeaves((prev) => ({ ...prev, [node.id]: checked }));
        return;
      }
      const next = s !== 'checked';
      setLeaves((prev) => {
        const updated = { ...prev };
        for (const id of collectLeafIds(node)) updated[id] = next;
        return updated;
      });
    };

    return (
      <li
        key={node.id}
        role="treeitem"
        aria-level={level}
        aria-posinset={posInSet}
        aria-setsize={setSize}
        aria-checked={s === 'mixed' ? 'mixed' : s === 'checked'}
        {...(branch ? { 'aria-expanded': open } : {})}
      >
        <TreeItem
          onClick={
            branch
              ? (event) => {
                  if (!fromCheckbox(event)) toggle(node.id);
                }
              : undefined
          }
          onKeyDown={
            branch
              ? (event) => {
                  if (fromCheckbox(event)) return;
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    toggle(node.id);
                  }
                }
              : undefined
          }
          className={branch ? 'cursor-pointer' : undefined}
          isExpandable={branch}
          expanded={open}
          hasCheckbox
          checkboxProps={{
            checked: s === 'checked',
            indeterminate: s === 'mixed',
            onCheckedChange: setChecked,
            onClick: stop,
            onKeyDown: stop,
          }}
          hasIcon
          icon={node.icon ?? <NodeTreeIcon size={16} />}
          title={node.label}
          tabIndex={level === 1 ? 0 : -1}
        />
        {open && (
          <ul role="group" className="ps-4">
            {node.children!.map((child, index) =>
              renderNode(child, level + 1, index + 1, node.children!.length)
            )}
          </ul>
        )}
      </li>
    );
  };

  return (
    <ul role="tree" aria-label="Workloads" className="w-80">
      {renderNode(workloadTree)}
    </ul>
  );
}

/**
 * Leaf state is the single source of truth: the story stores one boolean per leaf
 * and derives every branch from the full tree, including collapsed branches, so a
 * parent reads `mixed` when only some of its leaves are checked. Clicking a branch
 * checks all of its leaves unless they are already all checked. The row carries
 * `aria-checked` (`true`, `false`, or `mixed`), which is the contract assistive tech
 * relies on for the tri-state. The checkbox stops click and Space propagation so it
 * does not also toggle expansion. The first render starts with one `cedar` leaf
 * checked, so a mixed parent is visible without any interaction.
 */
export const DerivedCheckboxTree: Story = {
  render: () => <DerivedCheckboxWorkloadTree />,
};
