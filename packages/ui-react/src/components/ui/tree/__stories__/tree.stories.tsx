import * as React from 'react';
import { FolderIcon } from '@acronis-platform/icons-react/stroke-mono';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { createPortal } from 'react-dom';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import type { Brand, ColorMode } from '../../../../../.storybook/globals';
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

    await userEvent.keyboard('{Enter}{ArrowDown}');
    await expect(mail).toHaveAttribute('aria-current', 'true');
    await expect(mail).toHaveAttribute('aria-checked', 'true');
    await expect(local).toHaveFocus();
    await expect(local).not.toHaveAttribute('aria-current');
  },
};

const focusRecoverySetup = `// Inside your component:
const [nodes, setNodes] = useState([
  { id: 'cloud', label: 'Cloud' },
  { id: 'local', label: 'Local' },
]);

const handleActivate = () => {
  setNodes([{ id: 'new', label: 'New source' }]);
};`;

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
  parameters: {
    docs: {
      source: {
        code: `import { useState } from 'react';
import { Tree } from '@acronis-platform/ui-react';

${focusRecoverySetup}

return (
  <>
    <Tree aria-label="Workloads" nodes={nodes} onActivate={handleActivate} />
    <button type="button">After tree</button>
  </>
);`,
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

export const EmptyAndLoading: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Tree } from '@acronis-platform/ui-react';

<>
  <p>No workloads</p>
  <Tree aria-label="Empty workloads" nodes={[]} />
  <p>Loading workloads…</p>
  <Tree aria-label="Loading workloads" aria-busy nodes={[]} />
</>`,
      },
    },
  },
  render: () => (
    <>
      <p>No workloads</p>
      <Tree aria-label="Empty workloads" nodes={[]} />
      <p>Loading workloads…</p>
      <Tree aria-label="Loading workloads" aria-busy nodes={[]} />
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const empty = canvas.getByRole('group', { name: 'Empty workloads' });
    const loading = canvas.getByRole('group', { name: 'Loading workloads' });

    await expect(canvas.queryByRole('tree')).not.toBeInTheDocument();
    await expect(empty).not.toHaveAttribute('aria-busy');
    await expect(loading).toHaveAttribute('aria-busy', 'true');
  },
};

function ShadowReplacingTree({
  brand,
  colorMode,
}: {
  brand: Brand;
  colorMode: ColorMode;
}) {
  const hostRef = React.useRef<HTMLDivElement>(null);
  const [shadow, setShadow] = React.useState<ShadowRoot | null>(null);
  const [currentNodes, setNodes] = React.useState(nodes);

  React.useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const root = host.shadowRoot ?? host.attachShadow({ mode: 'open' });
    // The preview decorator updates the document's brand CSS before rendering.
    const sheet = new CSSStyleSheet();
    const cssText = [...host.ownerDocument.styleSheets]
      .map((styleSheet) => {
        try {
          return [...styleSheet.cssRules]
            .map((rule) => rule.cssText)
            .join('\n');
        } catch {
          return '';
        }
      })
      .join('\n');
    sheet.replaceSync(cssText);
    root.adoptedStyleSheets = [sheet];
    setShadow(root);
  }, [brand]);

  return (
    <>
      <div
        ref={hostRef}
        className="w-72"
        data-shadow-host
        data-theme={colorMode}
        data-testid="tree-shadow-host"
      />
      {shadow &&
        createPortal(
          <Tree
            aria-label="Workloads"
            nodes={currentNodes}
            onActivate={() => setNodes([{ id: 'new', label: 'New source' }])}
          />,
          shadow
        )}
    </>
  );
}

export const ShadowFocusRecovery: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Tree } from '@acronis-platform/ui-react';

${focusRecoverySetup}

// Use a ShadowRoot with the UI Kit styles loaded.
return createPortal(
  <Tree aria-label="Workloads" nodes={nodes} onActivate={handleActivate} />,
  shadowRoot,
);`,
      },
    },
  },
  render: (_args, { globals }) => (
    <ShadowReplacingTree
      brand={(globals.brand as Brand | undefined) ?? 'default'}
      colorMode={globals.colorMode === 'dark' ? 'dark' : 'light'}
    />
  ),
  play: async ({ canvasElement, globals }) => {
    const host = within(canvasElement).getByTestId('tree-shadow-host');
    await expect(host).toHaveAttribute(
      'data-theme',
      globals.colorMode === 'dark' ? 'dark' : 'light'
    );
    await waitFor(() => {
      expect(
        host.shadowRoot?.querySelector('[aria-label="Cloud"]')
      ).toBeTruthy();
    });
    const cloud = host.shadowRoot?.querySelector<HTMLElement>(
      '[aria-label="Cloud"]'
    );
    cloud?.focus();
    await expect(host.shadowRoot?.activeElement).toBe(cloud);

    await userEvent.keyboard('{Enter}');
    await expect(host.shadowRoot?.activeElement).toHaveAttribute(
      'aria-label',
      'New source'
    );
  },
};
