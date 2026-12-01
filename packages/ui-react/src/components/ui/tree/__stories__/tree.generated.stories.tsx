// AUTO-GENERATED from @acronis-platform/ui-spec — DO NOT EDIT.
// Regenerate: pnpm --filter @acronis-platform/ui-spec generate:stories
// `:hover` / `:active` stories require a Storybook pseudo-states addon to paint.

import type { Meta, StoryObj } from '@storybook/react-vite';
import { userEvent } from 'storybook/test';
import { nodes } from './tree-fixtures';
import { Tree } from '../tree';

const meta = {
  title: 'UI/Tree/All States (generated)',
  component: Tree,
  args: { nodes },
  parameters: {
    docs: { source: { type: 'dynamic', excludeDecorators: true } },
  },
} satisfies Meta<typeof Tree>;

export default meta;
type Story = StoryObj<typeof meta>;

export const States: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
      <Tree
        aria-label="Workloads"
        nodes={nodes}
        defaultExpandedIds={['cloud']}
        className="w-72"
      />
    </div>
  ),
};

export const FocusVisible: Story = {
  render: () => (
    <Tree
      aria-label="Workloads"
      nodes={nodes}
      defaultExpandedIds={['cloud']}
      className="w-72"
    />
  ),
  // Real keyboard focus — paints :focus-visible without a pseudo-states addon.
  play: async () => {
    await userEvent.tab();
  },
};
