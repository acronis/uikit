'use client';

import { useState } from 'react';
import {
  FolderIcon,
  PencilIcon,
} from '@acronis-platform/icons-react/stroke-mono';
import { ButtonIcon, Tag, Tree, TreeItem } from '@acronis-platform/ui-react';

export function TreeItemDemo() {
  const [checked, setChecked] = useState(false);

  return (
    <div className="flex flex-col gap-8">
      <Tree
        aria-label="Workloads"
        className="w-80"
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
                id: 'machines',
                label: 'Machines with agents',
                hasChildren: true,
                icon: <FolderIcon size={16} />,
              },
              {
                id: 'cloud',
                label: 'Cloud applications',
                icon: <FolderIcon size={16} />,
              },
              {
                id: 'unmanaged',
                label: 'Unmanaged workloads',
                icon: <FolderIcon size={16} />,
              },
            ],
          },
        ]}
      />

      <div className="flex w-80 flex-col">
        <TreeItem title="Chevron and title only (the Figma default)" />
        <TreeItem hasIcon title="With the placeholder icon" />
        <TreeItem
          hasIcon
          icon={<FolderIcon size={16} />}
          title="With a custom icon"
        />
        <TreeItem
          hasCheckbox
          hasIcon
          icon={<FolderIcon size={16} />}
          title="With a checkbox"
          checkboxProps={{
            checked,
            onCheckedChange: (value) => setChecked(Boolean(value)),
          }}
        />
        <TreeItem
          hasIcon
          icon={<FolderIcon size={16} />}
          title="With an action in the extras slot"
        >
          <ButtonIcon aria-label="Rename">
            <PencilIcon size={16} />
          </ButtonIcon>
        </TreeItem>
        <TreeItem
          isExpandable={false}
          hasIcon
          icon={<FolderIcon size={16} />}
          title="A leaf row — no chevron"
        />
        <TreeItem
          expanded
          hasIcon
          icon={<FolderIcon size={16} />}
          title="Expanded — the chevron points down"
        />
        <TreeItem
          hasIcon
          icon={<FolderIcon size={16} />}
          selected
          title="Selected"
        />
        <TreeItem
          hasIcon
          icon={<FolderIcon size={16} />}
          title="A very long row label that has to truncate rather than wrap or widen the row"
        />
      </div>
    </div>
  );
}
