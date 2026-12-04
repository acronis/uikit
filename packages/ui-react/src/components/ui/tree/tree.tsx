'use client';

import * as React from 'react';

import { cn } from '@/lib/utils';
import { TreeItem } from '../tree-item';

export interface TreeNode {
  /** Stable ID, unique within the tree. */
  id: string;
  label: string;
  children?: readonly TreeNode[];
  /** Marks a branch before its children are available. */
  hasChildren?: boolean;
  /** Display-only leading content. */
  icon?: React.ReactNode;
  /** Display-only trailing content. */
  extras?: React.ReactNode;
  /** Omit for nodes that cannot be checked in multiple selection mode. */
  checkState?: boolean | 'mixed';
  /** One-based position in the full sibling set, when partially rendered. */
  positionInSet?: number;
  /** Full sibling count when partially rendered, or -1 if unknown. */
  setSize?: number;
}

export interface TreeExpansionChange {
  id: string;
  expanded: boolean;
}

export interface TreeProps extends Omit<
  React.ComponentPropsWithoutRef<'ul'>,
  'aria-multiselectable' | 'children' | 'role' | 'tabIndex'
> {
  nodes: readonly TreeNode[];
  selectionMode?: 'single' | 'multiple';
  activeId?: string | null;
  defaultActiveId?: string | null;
  expandedIds?: readonly string[];
  defaultExpandedIds?: readonly string[];
  onActivate?: (id: string) => void;
  onExpandedIdsChange?: (
    ids: readonly string[],
    change: TreeExpansionChange
  ) => void;
  onCheckedChange?: (id: string, checked: boolean) => void;
}

interface TreeRow {
  node: TreeNode;
  parentId?: string;
  index: number;
  isBranch: boolean;
  isExpanded: boolean;
  children: TreeRow[];
}

function collectVisibleRows(
  nodes: readonly TreeNode[],
  expandedIds: readonly string[]
) {
  const expanded = new Set(expandedIds);
  const byId = new Map<string, TreeRow>();
  const ordered: TreeRow[] = [];

  function collect(
    siblings: readonly TreeNode[],
    parentId?: string
  ): TreeRow[] {
    return siblings.map((node) => {
      const isBranch =
        node.hasChildren === true || Boolean(node.children?.length);
      const row: TreeRow = {
        node,
        parentId,
        index: ordered.length,
        isBranch,
        isExpanded: isBranch && expanded.has(node.id),
        children: [],
      };
      ordered.push(row);
      byId.set(node.id, row);
      if (row.isExpanded && node.children) {
        row.children = collect(node.children, node.id);
      }
      return row;
    });
  }

  return { roots: collect(nodes), ordered, byId };
}

function getActiveElement(root: HTMLElement): Element | null {
  // Focus inside a shadow root is retargeted to its host in ownerDocument.
  const scope = root.getRootNode() as Document | ShadowRoot;
  return scope.activeElement;
}

function isCheckboxTarget(target: EventTarget): boolean {
  return (
    target instanceof Element &&
    Boolean(target.closest('[data-slot="tree-item-checkbox"]'))
  );
}

function scrollRowIntoView(item: HTMLLIElement | undefined) {
  // The treeitem owns its entire subtree. Scroll just the visual row.
  item?.firstElementChild?.scrollIntoView?.({
    block: 'nearest',
    inline: 'nearest',
  });
}

const EMPTY_IDS: readonly string[] = [];

const Tree = React.forwardRef<HTMLUListElement, TreeProps>(
  (
    {
      nodes,
      selectionMode = 'single',
      activeId: controlledActiveId,
      defaultActiveId = null,
      expandedIds: controlledExpandedIds,
      defaultExpandedIds = EMPTY_IDS,
      onActivate,
      onExpandedIdsChange,
      onCheckedChange,
      onBlur,
      className,
      ...props
    },
    forwardedRef
  ) => {
    const rootRef = React.useRef<HTMLUListElement>(null);
    const elements = React.useRef(new Map<string, HTMLLIElement>());
    const lastFocusedItem = React.useRef<HTMLLIElement | null>(null);
    const [focusedPath, setFocusedPath] = React.useState<string[]>([]);
    const [internalActiveId, setActiveId] = React.useState(defaultActiveId);
    const [internalExpandedIds, setExpandedIds] =
      React.useState(defaultExpandedIds);
    const activeId =
      controlledActiveId === undefined ? internalActiveId : controlledActiveId;
    const expandedIds = controlledExpandedIds ?? internalExpandedIds;
    const multiple = selectionMode === 'multiple';
    const { roots, ordered, byId } = React.useMemo(
      () => collectVisibleRows(nodes, expandedIds),
      [expandedIds, nodes]
    );
    const empty = roots.length === 0;
    const visibleActiveId =
      activeId !== null && byId.has(activeId) ? activeId : undefined;
    const preferredId = multiple
      ? ordered.find(({ node }) => node.checkState === true)?.node.id
      : visibleActiveId;
    const tabStopId =
      focusedPath.find((id) => byId.has(id)) ??
      preferredId ??
      ordered[0]?.node.id;

    React.useImperativeHandle(forwardedRef, () => rootRef.current!, []);

    React.useLayoutEffect(() => {
      const root = rootRef.current;
      if (!root) return;

      const activeElement = getActiveElement(root);
      // A shadow root reports null when a control elsewhere owns focus.
      const { activeElement: documentFocus, body } = root.ownerDocument;
      const previous = lastFocusedItem.current;
      const lostFocusedRow = previous && !previous.isConnected;
      if (lostFocusedRow) lastFocusedItem.current = null;

      if (
        activeElement === root ||
        (lostFocusedRow && (documentFocus === null || documentFocus === body))
      ) {
        if (tabStopId === undefined) {
          root.focus({ preventScroll: true });
        } else {
          elements.current.get(tabStopId)?.focus({ preventScroll: true });
        }
      }
    }, [byId, tabStopId]);

    const previousVisibleActiveId = React.useRef(visibleActiveId);
    React.useEffect(() => {
      const previous = previousVisibleActiveId.current;
      previousVisibleActiveId.current = visibleActiveId;
      if (visibleActiveId !== undefined && visibleActiveId !== previous) {
        scrollRowIntoView(elements.current.get(visibleActiveId));
      }
    }, [visibleActiveId]);

    function activate(id: string) {
      if (controlledActiveId === undefined) setActiveId(id);
      onActivate?.(id);
    }

    function toggleExpansion(row: TreeRow) {
      const { id } = row.node;
      const expanded = !row.isExpanded;
      const next = expanded
        ? [...expandedIds, id]
        : expandedIds.filter((value) => value !== id);
      if (controlledExpandedIds === undefined) setExpandedIds(next);
      onExpandedIdsChange?.(next, { id, expanded });
    }

    function focusRow(id: string | undefined) {
      if (id !== undefined)
        elements.current.get(id)?.focus({ preventScroll: true });
    }

    function handleRowFocus(
      event: React.FocusEvent<HTMLLIElement>,
      row: TreeRow
    ) {
      if (event.target !== event.currentTarget) return;

      const path = [row.node.id];
      let parentId = row.parentId;
      while (parentId !== undefined) {
        path.push(parentId);
        parentId = byId.get(parentId)?.parentId;
      }
      lastFocusedItem.current = event.currentTarget;
      setFocusedPath(path);
      scrollRowIntoView(event.currentTarget);
    }

    function handleTreeBlur(event: React.FocusEvent<HTMLUListElement>) {
      const root = event.currentTarget;
      const previous = lastFocusedItem.current;
      if (event.relatedTarget) {
        if (!root.contains(event.relatedTarget)) lastFocusedItem.current = null;
      } else if (previous) {
        // A removed row can blur during the commit. Keep its reference until
        // focus recovery has had a chance to see that it was disconnected.
        queueMicrotask(() => {
          if (
            lastFocusedItem.current === previous &&
            previous.isConnected &&
            !root.contains(getActiveElement(root))
          ) {
            lastFocusedItem.current = null;
          }
        });
      }
      onBlur?.(event);
    }

    function handleRowKeyDown(
      event: React.KeyboardEvent<HTMLLIElement>,
      row: TreeRow
    ) {
      if (
        event.target !== event.currentTarget ||
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      )
        return;

      switch (event.key) {
        case 'ArrowDown':
          focusRow(ordered[row.index + 1]?.node.id);
          break;
        case 'ArrowUp':
          focusRow(ordered[row.index - 1]?.node.id);
          break;
        case 'Home':
          focusRow(ordered[0]?.node.id);
          break;
        case 'End':
          focusRow(ordered[ordered.length - 1]?.node.id);
          break;
        case 'ArrowRight':
          if (row.isExpanded) focusRow(row.children[0]?.node.id);
          else if (row.isBranch) toggleExpansion(row);
          break;
        case 'ArrowLeft':
          if (row.isExpanded) toggleExpansion(row);
          else focusRow(row.parentId);
          break;
        case 'Enter':
          activate(row.node.id);
          break;
        case ' ':
          if (!multiple) activate(row.node.id);
          else if (row.node.checkState !== undefined) {
            onCheckedChange?.(row.node.id, row.node.checkState !== true);
          }
          break;
        default:
          return;
      }

      event.preventDefault();
      event.stopPropagation();
    }

    function renderRows(rows: TreeRow[], level: number): React.ReactNode {
      return rows.map((row, index) => {
        const { node, isBranch, isExpanded, children } = row;
        const isActive = activeId === node.id;
        const checkState = multiple ? node.checkState : undefined;

        return (
          <li
            key={node.id}
            ref={(element) => {
              if (element) elements.current.set(node.id, element);
              else elements.current.delete(node.id);
            }}
            role="treeitem"
            aria-label={node.label}
            aria-level={level}
            aria-posinset={node.positionInSet ?? index + 1}
            aria-setsize={node.setSize ?? rows.length}
            aria-expanded={isBranch ? isExpanded : undefined}
            aria-selected={multiple ? undefined : isActive}
            aria-checked={checkState}
            aria-current={multiple && isActive ? true : undefined}
            tabIndex={tabStopId === node.id ? 0 : -1}
            data-slot="tree-node"
            className="min-w-0 focus-visible:outline-none"
            onFocus={(event) => handleRowFocus(event, row)}
            onKeyDown={(event) => handleRowKeyDown(event, row)}
          >
            <TreeItem
              title={node.label}
              hasIcon={node.icon != null}
              icon={node.icon}
              isExpandable={isBranch}
              expanded={isExpanded}
              selected={isActive}
              hasCheckbox={checkState !== undefined}
              checkboxProps={{
                'aria-hidden': true,
                tabIndex: -1,
                checked: checkState === true,
                indeterminate: checkState === 'mixed',
                readOnly: !onCheckedChange,
                onCheckedChange: (checked) =>
                  onCheckedChange?.(node.id, checked),
              }}
              className="cursor-pointer"
              onMouseDown={(event) => {
                if (isCheckboxTarget(event.target)) event.preventDefault();
              }}
              onClick={(event) => {
                // Base UI forwards the visible checkbox click to its input.
                // Both events originate inside the same checkbox slot.
                if (isCheckboxTarget(event.target)) return;
                focusRow(node.id);
                activate(node.id);
                if (isBranch) toggleExpansion(row);
              }}
            >
              {node.extras}
            </TreeItem>
            {children.length > 0 && (
              <ul
                role="group"
                data-slot="tree-group"
                className="m-0 list-none ps-4"
              >
                {renderRows(children, level + 1)}
              </ul>
            )}
          </li>
        );
      });
    }

    return (
      <ul
        {...props}
        ref={rootRef}
        role={empty ? 'group' : 'tree'}
        aria-multiselectable={(!empty && multiple) || undefined}
        tabIndex={empty ? -1 : undefined}
        data-slot="tree"
        className={cn('m-0 list-none p-0', className)}
        onBlur={handleTreeBlur}
      >
        {renderRows(roots, 1)}
      </ul>
    );
  }
);
Tree.displayName = 'Tree';

export { Tree };
