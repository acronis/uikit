import * as React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createPortal } from 'react-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Tree, type TreeNode } from '../../../../index';

const nodes: TreeNode[] = [
  {
    id: 'cloud',
    label: 'Cloud',
    children: [
      { id: 'mail', label: 'Mail' },
      {
        id: 'sites',
        label: 'Sites',
        children: [{ id: 'sharepoint', label: 'SharePoint' }],
      },
    ],
  },
  { id: 'local', label: 'Local' },
];

const node = (name: string) => screen.getByRole('treeitem', { name });
const tabStops = () =>
  screen.getAllByRole('treeitem').filter((item) => item.tabIndex === 0);

afterEach(() => vi.restoreAllMocks());

describe('Tree', () => {
  it('exposes the named hierarchy, expansion, and sibling positions', () => {
    const ref = React.createRef<HTMLUListElement>();
    render(
      <>
        <h2 id="workloads">Workloads</h2>
        <Tree
          ref={ref}
          aria-labelledby="workloads"
          nodes={nodes}
          defaultExpandedIds={['cloud']}
          defaultActiveId="mail"
        />
      </>
    );

    expect(screen.getByRole('tree', { name: 'Workloads' })).toBe(ref.current);
    expect(node('Cloud')).toHaveAttribute('aria-expanded', 'true');
    expect(node('Cloud')).toHaveAttribute('aria-level', '1');
    expect(node('Cloud')).toHaveAttribute('aria-setsize', '2');
    const group = within(node('Cloud')).getByRole('group');
    expect(group.parentElement).toBe(node('Cloud'));
    expect(group).toContainElement(node('Mail'));
    expect(node('Mail')).toHaveAttribute('aria-level', '2');
    expect(node('Mail')).toHaveAttribute('aria-selected', 'true');
    expect(node('Mail')).not.toHaveAttribute('aria-expanded');
    expect(node('Sites')).toHaveAttribute('aria-expanded', 'false');
    expect(node('Sites')).toHaveAttribute('aria-posinset', '2');
    expect(
      screen.queryByRole('treeitem', { name: 'SharePoint' })
    ).not.toBeInTheDocument();
    expect(tabStops()).toEqual([node('Mail')]);
  });

  it('moves a single tab stop across visible items and allows Tab and Shift+Tab to leave', async () => {
    const user = userEvent.setup();
    render(
      <>
        <button>Before</button>
        <Tree
          aria-label="Workloads"
          nodes={nodes}
          defaultExpandedIds={['cloud']}
        />
        <button>After</button>
      </>
    );

    await user.tab();
    await user.tab();
    expect(node('Cloud')).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(node('Cloud')).toHaveFocus();
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(node('Sites')).toHaveFocus();
    expect(tabStops()).toEqual([node('Sites')]);
    await user.keyboard('{End}{ArrowDown}');
    expect(node('Local')).toHaveFocus();
    await user.keyboard('{Home}');
    expect(node('Cloud')).toHaveFocus();
    await user.keyboard('{ArrowDown}{ArrowUp}{ArrowDown}');
    expect(node('Mail')).toHaveFocus();
    expect(node('Mail')).toHaveAttribute('aria-selected', 'false');
    await user.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
    await user.tab({ shift: true });
    expect(node('Mail')).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Before' })).toHaveFocus();
  });

  it('opens, enters, leaves, and closes branches with Right and Left Arrow', async () => {
    const user = userEvent.setup();
    const onExpandedIdsChange = vi.fn();
    render(
      <Tree
        aria-label="Workloads"
        nodes={nodes}
        onExpandedIdsChange={onExpandedIdsChange}
      />
    );

    await user.tab();
    await user.keyboard('{ArrowLeft}{ArrowRight}');
    expect(node('Cloud')).toHaveFocus();
    expect(node('Cloud')).toHaveAttribute('aria-expanded', 'true');
    expect(onExpandedIdsChange).toHaveBeenLastCalledWith(['cloud'], {
      id: 'cloud',
      expanded: true,
    });
    await user.keyboard('{ArrowRight}{ArrowRight}');
    expect(node('Mail')).toHaveFocus();
    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(node('Cloud')).toHaveFocus();
    expect(node('Cloud')).toHaveAttribute('aria-expanded', 'false');
    expect(onExpandedIdsChange).toHaveBeenLastCalledWith([], {
      id: 'cloud',
      expanded: false,
    });
  });

  it('activates with Enter, Space, and row click independently of focus', async () => {
    const user = userEvent.setup();
    const onActivate = vi.fn();
    render(
      <Tree aria-label="Workloads" nodes={nodes} onActivate={onActivate} />
    );

    await user.tab();
    await user.keyboard('{Enter}{Enter}');
    expect(onActivate.mock.calls).toEqual([['cloud'], ['cloud']]);
    expect(node('Cloud')).toHaveAttribute('aria-expanded', 'false');
    await user.keyboard('{ArrowDown}');
    expect(node('Cloud')).toHaveAttribute('aria-selected', 'true');
    await user.keyboard(' ');
    expect(node('Local')).toHaveAttribute('aria-selected', 'true');
    expect(onActivate).toHaveBeenLastCalledWith('local');
    await user.click(within(node('Cloud')).getByText('Cloud'));
    expect(node('Cloud')).toHaveFocus();
    expect(node('Cloud')).toHaveAttribute('aria-expanded', 'true');
    expect(node('Cloud')).toHaveAttribute('aria-selected', 'true');
  });

  it('uses the controlled props and can load a branch after it is expanded', async () => {
    const user = userEvent.setup();
    const onActivate = vi.fn();
    const onExpandedIdsChange = vi.fn();
    const lazyNodes = [{ id: 'cloud', label: 'Cloud', hasChildren: true }];
    const { rerender } = render(
      <Tree
        aria-label="Workloads"
        activeId={null}
        expandedIds={[]}
        nodes={lazyNodes}
        onActivate={onActivate}
        onExpandedIdsChange={onExpandedIdsChange}
      />
    );

    await user.tab();
    await user.keyboard('{ArrowRight}{Enter}');
    expect(node('Cloud')).toHaveAttribute('aria-expanded', 'false');
    expect(node('Cloud')).toHaveAttribute('aria-selected', 'false');
    expect(onExpandedIdsChange).toHaveBeenCalledWith(['cloud'], {
      id: 'cloud',
      expanded: true,
    });
    expect(onActivate).toHaveBeenCalledWith('cloud');
    rerender(
      <Tree
        aria-label="Workloads"
        activeId="cloud"
        expandedIds={['cloud']}
        nodes={lazyNodes}
      />
    );
    await user.keyboard('{ArrowRight}');
    expect(node('Cloud')).toHaveFocus();
    expect(node('Cloud')).toHaveAttribute('aria-selected', 'true');
    const loadedNodes = [
      {
        ...lazyNodes[0],
        children: [
          { id: 'mail', label: 'Mail', positionInSet: 3, setSize: -1 },
        ],
      },
    ];
    rerender(
      <Tree
        aria-label="Workloads"
        activeId="cloud"
        expandedIds={['cloud']}
        nodes={loadedNodes}
      />
    );
    await user.keyboard('{ArrowRight}');
    expect(node('Mail')).toHaveFocus();
    expect(node('Mail')).toHaveAttribute('aria-posinset', '3');
    expect(node('Mail')).toHaveAttribute('aria-setsize', '-1');
  });

  it('restores focus to a visible ancestor on collapse and to a replacement when the source changes', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <Tree
        aria-label="Workloads"
        nodes={nodes}
        expandedIds={['cloud', 'sites']}
        activeId="sharepoint"
      />
    );
    await user.tab();
    expect(node('SharePoint')).toHaveFocus();

    rerender(
      <Tree
        aria-label="Workloads"
        nodes={nodes}
        expandedIds={[]}
        activeId="sharepoint"
      />
    );
    expect(node('Cloud')).toHaveFocus();
    expect(tabStops()).toEqual([node('Cloud')]);

    rerender(<Tree aria-label="Workloads" nodes={[]} />);
    expect(screen.getByRole('group', { name: 'Workloads' })).toHaveFocus();
    expect(screen.queryByRole('tree')).not.toBeInTheDocument();
    rerender(
      <Tree
        aria-label="Workloads"
        nodes={[{ id: 'new', label: 'New' }]}
        expandedIds={[]}
      />
    );
    expect(node('New')).toHaveFocus();
    expect(tabStops()).toEqual([node('New')]);
  });

  it('exposes an empty or loading group without a tree tab stop', async () => {
    const user = userEvent.setup();
    const example = (loading: boolean) => (
      <>
        <button>Before</button>
        <Tree
          aria-label="Workloads"
          aria-busy={loading || undefined}
          nodes={[]}
          selectionMode="multiple"
        />
        <button>After</button>
      </>
    );
    const { rerender } = render(example(true));
    const group = screen.getByRole('group', { name: 'Workloads' });
    expect(group).toHaveAttribute('aria-busy', 'true');
    expect(group).not.toHaveAttribute('aria-multiselectable');
    expect(screen.queryByRole('tree')).not.toBeInTheDocument();
    await user.tab();
    await user.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();

    rerender(example(false));
    expect(group).not.toHaveAttribute('aria-busy');
    expect(screen.queryByRole('treeitem')).not.toBeInTheDocument();
  });

  it.each([{ outsideClaimsFocus: true }, { outsideClaimsFocus: false }])(
    'recovers shadow tree focus only if unclaimed (outside focus: $outsideClaimsFocus)',
    ({ outsideClaimsFocus }) => {
      const host = document.createElement('div');
      document.body.append(host);
      const shadow = host.attachShadow({ mode: 'open' });
      // React attempts to restore focus to the former shadow host during commit.
      // Browsers ignore focus() on this plain div, while happy-dom accepts it.
      vi.spyOn(host, 'focus').mockImplementation(() => {});
      const example = (replaced: boolean) => (
        <>
          {replaced && outsideClaimsFocus && <button autoFocus>Outside</button>}
          {createPortal(
            <Tree
              aria-label="Workloads"
              nodes={replaced ? [{ id: 'new', label: 'New' }] : nodes}
            />,
            shadow
          )}
        </>
      );
      const { rerender, unmount } = render(example(false));
      try {
        const cloud = shadow.querySelector<HTMLElement>('[aria-label="Cloud"]');
        expect(cloud).not.toBeNull();
        act(() => cloud?.focus());
        expect(shadow.activeElement).toBe(cloud);

        rerender(example(true));
        const newRow = shadow.querySelector('[role="treeitem"]');
        expect(newRow).toHaveAttribute('tabindex', '0');
        if (outsideClaimsFocus) {
          expect(screen.getByRole('button', { name: 'Outside' })).toHaveFocus();
          expect(shadow.activeElement).toBeNull();
        } else {
          expect(shadow.activeElement).toBe(newRow);
        }
      } finally {
        unmount();
        host.remove();
      }
    }
  );

  it('scrolls a newly visible active row without moving focus back into the tree', async () => {
    const user = userEvent.setup();
    const scroll = vi.spyOn(HTMLElement.prototype, 'scrollIntoView');
    const renderTree = (expandedIds: string[], activeId: string | null) => (
      <>
        <Tree
          aria-label="Workloads"
          nodes={nodes}
          activeId={activeId}
          expandedIds={expandedIds}
        />
        <button>Outside</button>
      </>
    );
    const { rerender } = render(renderTree([], null));
    await user.tab();
    expect(scroll.mock.instances).toContain(node('Cloud').firstElementChild);
    await user.tab();
    scroll.mockClear();

    rerender(renderTree([], 'mail'));
    expect(scroll).not.toHaveBeenCalled();
    rerender(renderTree(['cloud'], 'mail'));
    expect(scroll).toHaveBeenCalledWith({
      block: 'nearest',
      inline: 'nearest',
    });
    expect(scroll.mock.instances).toContain(node('Mail').firstElementChild);
    expect(screen.getByRole('button', { name: 'Outside' })).toHaveFocus();
  });

  it('exposes tri-state selection on the node and isolates checkbox input events', async () => {
    const user = userEvent.setup();
    const onActivate = vi.fn();
    const onExpandedIdsChange = vi.fn();
    const onCheckedChange = vi.fn();
    const checkable: TreeNode[] = [
      { ...nodes[0], checkState: 'mixed' },
      { ...nodes[1], checkState: true },
      { id: 'external', label: 'External' },
    ];
    render(
      <Tree
        aria-label="Workloads"
        selectionMode="multiple"
        nodes={checkable}
        onActivate={onActivate}
        onExpandedIdsChange={onExpandedIdsChange}
        onCheckedChange={onCheckedChange}
      />
    );

    expect(screen.getByRole('tree')).toHaveAttribute(
      'aria-multiselectable',
      'true'
    );
    expect(node('Cloud')).toHaveAttribute('aria-checked', 'mixed');
    expect(node('Cloud')).not.toHaveAttribute('aria-selected');
    expect(node('External')).not.toHaveAttribute('aria-checked');
    await user.tab();
    expect(node('Local')).toHaveFocus();
    await user.keyboard(' {ArrowUp} ');
    expect(onCheckedChange.mock.calls).toEqual([
      ['local', false],
      ['cloud', true],
    ]);

    expect(
      within(node('Cloud')).queryByRole('checkbox')
    ).not.toBeInTheDocument();
    const [checkbox] = within(node('Cloud')).getAllByRole('checkbox', {
      hidden: true,
    });
    expect(checkbox).toHaveAttribute('tabindex', '-1');
    expect(checkbox).toHaveAttribute('aria-hidden', 'true');
    await user.click(checkbox);
    expect(onCheckedChange).toHaveBeenCalledTimes(3);
    expect(onCheckedChange).toHaveBeenLastCalledWith('cloud', true);
    expect(onActivate).not.toHaveBeenCalled();
    expect(onExpandedIdsChange).not.toHaveBeenCalled();
    expect(node('Cloud')).toHaveAttribute('aria-expanded', 'false');
    expect(tabStops()).toEqual([node('Cloud')]);
    fireEvent.keyDown(node('Cloud'), { key: 'Enter' });
    expect(onActivate).toHaveBeenCalledWith('cloud');
    expect(node('Cloud')).toHaveAttribute('aria-current', 'true');
    expect(node('Cloud')).toHaveAttribute('aria-checked', 'mixed');

    await user.keyboard('{ArrowDown}');
    expect(node('Local')).toHaveFocus();
    expect(node('Local')).not.toHaveAttribute('aria-current');
    expect(node('Cloud')).toHaveAttribute('aria-current', 'true');

    await user.click(screen.getByText('Local'));
    expect(node('Local')).toHaveAttribute('aria-current', 'true');
    expect(node('Local')).toHaveAttribute('aria-checked', 'true');
    expect(node('Local')).not.toHaveAttribute('aria-selected');
    expect(node('Cloud')).not.toHaveAttribute('aria-current');
  });
});
