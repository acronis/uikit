'use client';

import { useState } from 'react';
import { FolderIcon } from '@acronis-platform/icons-react/stroke-mono';
import { Tree } from '@acronis-platform/ui-react';

export function TreeDemo() {
  const [activeId, setActiveId] = useState<string | null>('mail');
  const [checked, setChecked] = useState({ mail: true, sites: false });
  const allChecked = checked.mail && checked.sites;
  const anyChecked = checked.mail || checked.sites;

  return (
    <div className="w-72">
      <Tree
        aria-label="Workloads"
        activeId={activeId}
        onActivate={setActiveId}
        selectionMode="multiple"
        defaultExpandedIds={['cloud']}
        nodes={[
          {
            id: 'cloud',
            label: 'Cloud applications',
            icon: <FolderIcon size={16} />,
            checkState: allChecked || (anyChecked ? 'mixed' : false),
            children: [
              { id: 'mail', label: 'Mailboxes', checkState: checked.mail },
              {
                id: 'sites',
                label: 'SharePoint sites',
                checkState: checked.sites,
              },
            ],
          },
          { id: 'local', label: 'Local workloads' },
        ]}
        onCheckedChange={(id, next) => {
          if (id === 'cloud') setChecked({ mail: next, sites: next });
          else if (id === 'mail' || id === 'sites')
            setChecked((previous) => ({ ...previous, [id]: next }));
        }}
      />
    </div>
  );
}
