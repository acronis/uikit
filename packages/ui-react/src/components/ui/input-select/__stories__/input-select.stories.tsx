import { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import {
  BriefcaseIcon,
  BuildingIcon,
  FolderIcon,
  NodeTreeIcon,
} from '@acronis-platform/icons-react/stroke-mono';

import { Button } from '../../button/button';
import { TooltipProvider } from '../../tooltip';
import {
  InputSelect,
  InputSelectContent,
  InputSelectDescription,
  InputSelectError,
  InputSelectExpander,
  InputSelectField,
  InputSelectItem,
  InputSelectLabel,
  InputSelectSearch,
  InputSelectSection,
  InputSelectSectionLabel,
  InputSelectStatus,
  InputSelectTrigger,
  InputSelectValue,
  useInputSelectFilter,
} from '../input-select';

const meta = {
  title: 'UI/InputSelect',
  component: InputSelect,
  tags: ['autodocs'],
  argTypes: {
    defaultValue: {
      control: 'text',
      description: 'Uncontrolled initial value (matches an InputSelectItem `value`).',
      table: { type: { summary: 'Value | null' }, category: 'Content' },
    },
    value: {
      control: false,
      description: 'Controlled value. Pair with `onValueChange`.',
      table: { type: { summary: 'Value | null' }, category: 'Content' },
    },
    items: {
      control: false,
      description:
        'Item data structure; when set, InputSelectValue renders the selected item label instead of the raw value.',
      table: {
        type: { summary: 'Record<string, ReactNode> | { label; value }[]' },
        category: 'Content',
      },
    },
    multiple: {
      control: 'boolean',
      description:
        'Allow selecting multiple items (items show a leading checkbox; the popup stays open).',
      table: { type: { summary: 'boolean' }, defaultValue: { summary: 'false' }, category: 'Behavior' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables the select and applies the disabled token set.',
      table: { type: { summary: 'boolean' }, defaultValue: { summary: 'false' }, category: 'State' },
    },
    defaultOpen: {
      control: 'boolean',
      description: 'Whether the popup is initially open (uncontrolled).',
      table: { type: { summary: 'boolean' }, defaultValue: { summary: 'false' }, category: 'Behavior' },
    },
    onValueChange: {
      control: false,
      description: 'Called when the selected value changes.',
      table: { type: { summary: '(value, eventDetails) => void' }, category: 'Events' },
    },
    children: {
      control: false,
      description: 'InputSelectField + InputSelectContent composition.',
      table: { type: { summary: 'ReactNode' }, category: 'Composition' },
    },
  },
  decorators: [
    // The ConstrainedWidth story sets up its own flex layout wider than this
    // fixed 256px demo box, so it opts out of the shared decorator.
    (Story, context) =>
      context.id.endsWith('--constrained-width') ? (
        <Story />
      ) : (
        <div className="w-64">
          <Story />
        </div>
      ),
  ],
} satisfies Meta<typeof InputSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

const fruitItems = {
  apple: 'Apple',
  banana: 'Banana',
  blueberry: 'Blueberry',
  grapes: 'Grapes',
};

const fruits = (
  <>
    <InputSelectItem value="apple">Apple</InputSelectItem>
    <InputSelectItem value="banana">Banana</InputSelectItem>
    <InputSelectItem value="blueberry">Blueberry</InputSelectItem>
    <InputSelectItem value="grapes">Grapes</InputSelectItem>
  </>
);

// Shared render for the fruit-based stories: the Controls-panel args (defaultValue,
// multiple, disabled, defaultOpen, …) are spread onto the root, so tweaking a control
// re-renders the live select. `items` is locked so InputSelectValue can resolve labels.
const renderFruitSelect: NonNullable<Story['render']> = (args) => (
  <InputSelect {...args} items={fruitItems}>
    <InputSelectField>
      <InputSelectLabel>Fruit</InputSelectLabel>
      <InputSelectTrigger>
        <InputSelectValue placeholder="Select an option" />
      </InputSelectTrigger>
      <InputSelectDescription>Pick your favourite</InputSelectDescription>
    </InputSelectField>
    <InputSelectContent>{fruits}</InputSelectContent>
  </InputSelect>
);

export const Default: Story = {
  render: renderFruitSelect,
};

export const Required: Story = {
  render: (args) => (
    <InputSelect {...args} items={fruitItems}>
      <InputSelectField>
        <InputSelectLabel required>Fruit</InputSelectLabel>
        <InputSelectTrigger>
          <InputSelectValue placeholder="Select an option" />
        </InputSelectTrigger>
      </InputSelectField>
      <InputSelectContent>{fruits}</InputSelectContent>
    </InputSelect>
  ),
};

export const WithValue: Story = {
  args: { defaultValue: 'apple' },
  render: renderFruitSelect,
};

export const Error: Story = {
  render: (args) => (
    <InputSelect {...args} items={fruitItems}>
      <InputSelectField>
        <InputSelectLabel required>Fruit</InputSelectLabel>
        <InputSelectTrigger aria-invalid>
          <InputSelectValue placeholder="Select an option" />
        </InputSelectTrigger>
        <InputSelectError>Please choose a fruit</InputSelectError>
      </InputSelectField>
      <InputSelectContent>{fruits}</InputSelectContent>
    </InputSelect>
  ),
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'apple' },
  render: renderFruitSelect,
};

// Open popup (single select) with a working in-dropdown search. Filtering is a
// component behaviour: `InputSelectSearch` drives the filter context and each
// `InputSelectItem` hides itself when its label doesn't match — no wiring needed.
export const Open: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <InputSelect {...args} items={fruitItems}>
      <InputSelectField>
        <InputSelectLabel>Fruit</InputSelectLabel>
        <InputSelectTrigger>
          <InputSelectValue placeholder="Select an option" />
        </InputSelectTrigger>
      </InputSelectField>
      <InputSelectContent>
        <InputSelectSearch aria-label="Filter" placeholder="Search" />
        <InputSelectSection>
          <InputSelectSectionLabel>Fruits</InputSelectSectionLabel>
          {fruits}
        </InputSelectSection>
      </InputSelectContent>
    </InputSelect>
  ),
};

export const PopupShadowOverrides: Story = {
  // Computed styles cover the overrides. The Open story covers the default
  // popup's appearance in both themes.
  parameters: { snapshot: { skip: true } },
  render: () => (
    <>
      {[
        { label: 'Default shadow', className: undefined },
        {
          label: 'Custom shadow color',
          className: 'shadow-[color:var(--ui-focus-primary)]',
        },
        {
          label: 'Custom shadow size',
          className: 'shadow-[0_1px_2px_black]',
        },
        {
          label: 'Token shadow size',
          className: 'shadow-[var(--ui-shadow-sm)]',
        },
      ].map(({ label, className }) => (
        <InputSelect key={label} items={fruitItems}>
          <InputSelectTrigger aria-label={label}>
            <InputSelectValue placeholder={label} />
          </InputSelectTrigger>
          <InputSelectContent className={className}>
            {fruits}
          </InputSelectContent>
        </InputSelect>
      ))}
      <span
        hidden
        data-testid="theme-shadow"
        className="[box-shadow:var(--ui-shadow-md)]"
      />
      <span
        hidden
        data-testid="colored-shadow"
        className="shadow-[color:var(--ui-focus-primary)]"
      />
      <span
        hidden
        data-testid="custom-shadow"
        className="shadow-[0_1px_2px_black]"
      />
      <span
        hidden
        data-testid="token-shadow"
        className="[box-shadow:var(--ui-shadow-sm)]"
      />
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const { boxShadow: themeShadow } = getComputedStyle(
      canvas.getByTestId('theme-shadow')
    );
    const geometry = themeShadow.match(/(?: -?[\d.]+px){4}$/)?.[0];
    expect(geometry).toBeDefined();
    const coloredReference = canvas.getByTestId('colored-shadow');
    coloredReference.style.boxShadow = `${geometry} var(--tw-shadow-color)`;

    for (const [label, expected] of [
      ['Default shadow', themeShadow],
      ['Custom shadow color', getComputedStyle(coloredReference).boxShadow],
      [
        'Custom shadow size',
        getComputedStyle(canvas.getByTestId('custom-shadow')).boxShadow,
      ],
      [
        'Token shadow size',
        getComputedStyle(canvas.getByTestId('token-shadow')).boxShadow,
      ],
    ]) {
      await userEvent.click(canvas.getByRole('combobox', { name: label }));
      const popup = await body.findByRole('listbox');
      expect(expected).not.toBe('none');
      expect(getComputedStyle(popup).boxShadow.slice(-expected.length)).toBe(
        expected
      );
      await userEvent.keyboard('{Escape}');
      await waitFor(() =>
        expect(body.queryByRole('listbox')).not.toBeInTheDocument()
      );
    }
  },
};

export const RolePicker: Story = {
  parameters: { docs: { source: { type: 'dynamic', excludeDecorators: true } } },
  args: { defaultOpen: true, defaultValue: 'read-only' },
  render: (args) => (
    <InputSelect
      {...args}
      items={{ 'read-only': 'Read-only administrator', admin: 'Administrator' }}
    >
      <InputSelectField className="w-[232px]">
        <InputSelectLabel>Role</InputSelectLabel>
        <InputSelectTrigger>
          <InputSelectValue placeholder="Select a role" />
        </InputSelectTrigger>
      </InputSelectField>
      <InputSelectContent>
        <InputSelectItem
          value="read-only"
          description="View details about the partner and its customers."
          render={<div aria-label="Read-only administrator" />}
        >
          Read-only administrator
        </InputSelectItem>
        <InputSelectItem
          value="admin"
          description="Manage the partner, its customers, and their users."
        >
          Administrator
        </InputSelectItem>
      </InputSelectContent>
    </InputSelect>
  ),
};

export const Multiple: Story = {
  args: { multiple: true, defaultValue: ['apple', 'banana'], defaultOpen: true },
  render: (args) => (
    <InputSelect {...args} items={fruitItems}>
      <InputSelectField>
        <InputSelectLabel>Fruit</InputSelectLabel>
        <InputSelectTrigger>
          <InputSelectValue placeholder="Select options" />
        </InputSelectTrigger>
      </InputSelectField>
      <InputSelectContent>{fruits}</InputSelectContent>
    </InputSelect>
  ),
};

const longOptionLabel =
  'An extended option label that should end with an ellipsis when the dropdown is narrow';

export const LongOptionLabel: Story = {
  parameters: {
    docs: { source: { type: 'dynamic', excludeDecorators: true } },
  },
  decorators: [
    (Story) => (
      <TooltipProvider delay={0}>
        <Story />
      </TooltipProvider>
    ),
  ],
  render: () => (
    <InputSelect
      items={{ managed: longOptionLabel, 'self-service': 'Self-service' }}
    >
      <InputSelectField>
        <InputSelectLabel>Management mode</InputSelectLabel>
        <InputSelectTrigger>
          <InputSelectValue placeholder="Select a mode" />
        </InputSelectTrigger>
      </InputSelectField>
      <InputSelectContent>
        <InputSelectItem value="managed">{longOptionLabel}</InputSelectItem>
        <InputSelectItem value="self-service">Self-service</InputSelectItem>
      </InputSelectContent>
    </InputSelect>
  ),
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const trigger = await within(canvasElement).findByRole('combobox', {
      name: 'Management mode',
    });
    await userEvent.tab();
    expect(trigger).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');

    const popup = await body.findByRole('listbox');
    const option = within(popup).getByRole('option', { name: longOptionLabel });
    const tooltip = () =>
      body.getByText(longOptionLabel, { selector: '[data-side][data-open]' });

    await waitFor(() => {
      const label = within(option).getByText(longOptionLabel);
      expect(
        Math.abs(popup.offsetWidth - trigger.offsetWidth)
      ).toBeLessThanOrEqual(1);
      expect(popup.scrollWidth).toBe(popup.clientWidth);
      expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
      expect(getComputedStyle(label).textOverflow).toBe('ellipsis');
      expect(option).toHaveFocus();
      expect(tooltip()).toBeVisible();
    });

    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => {
      expect(
        within(popup).getByRole('option', { name: 'Self-service' })
      ).toHaveFocus();
      expect(body.getAllByText(longOptionLabel)).toHaveLength(1);
    });
    await userEvent.hover(option);
    await waitFor(() => expect(tooltip()).toBeVisible());
  },
};

const managedOptionLabel =
  'Managed by the organization for all enrolled devices';
const managedGroupLabel = 'Managed device groups for the North America region';

export const LongCustomAndGroupLabels: Story = {
  parameters: {
    docs: { source: { type: 'dynamic', excludeDecorators: true } },
  },
  decorators: LongOptionLabel.decorators,
  render: function LongCustomAndGroupLabelsStory() {
    const [expanded, setExpanded] = useState(false);

    return (
      <div className="w-[32rem]">
        <InputSelect items={{ managed: managedOptionLabel, child: 'Laptops' }}>
          <InputSelectField className="w-56">
            <InputSelectLabel>Device management</InputSelectLabel>
            <InputSelectTrigger>
              <InputSelectValue placeholder="Select a device group" />
            </InputSelectTrigger>
          </InputSelectField>
          <InputSelectContent>
            <InputSelectItem value="managed">
              <strong>Managed</strong> by the organization for all enrolled
              devices
            </InputSelectItem>
            <InputSelectExpander
              expanded={expanded}
              onToggle={() => setExpanded(!expanded)}
            >
              {managedGroupLabel}
            </InputSelectExpander>
            <InputSelectItem value="child" indent={2} hidden={!expanded}>
              Laptops
            </InputSelectItem>
          </InputSelectContent>
        </InputSelect>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const tooltip = (text: string) =>
      body.getByText(text, { selector: '[data-side][data-open]' });

    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');

    const popup = await body.findByRole('listbox');
    const option = within(popup).getByRole('option', {
      name: managedOptionLabel,
    });
    const group = within(popup).getByRole('button', {
      name: managedGroupLabel,
    });
    await waitFor(() => {
      expect(option).toHaveFocus();
      expect(tooltip(managedOptionLabel)).toBeVisible();
    });

    await userEvent.hover(group);
    await waitFor(() => expect(tooltip(managedGroupLabel)).toBeVisible());
    expect(group).toHaveAttribute('aria-expanded', 'false');
  },
};

const longOptionDescription =
  'Covers essential controls for teams with a long identifier like StandardImplementationGroupOneForSmallTeams.';

export const WrappingOptionDescription: Story = {
  parameters: { docs: { source: { type: 'dynamic', excludeDecorators: true } } },
  render: () => (
    <InputSelect
      multiple
      items={{ essential: 'Essential controls', advanced: 'Advanced controls' }}
    >
      <InputSelectField>
        <InputSelectLabel>Compliance standards</InputSelectLabel>
        <InputSelectTrigger>
          <InputSelectValue placeholder="Select standards" />
        </InputSelectTrigger>
      </InputSelectField>
      <InputSelectContent>
        <InputSelectSearch
          aria-label="Search standards"
          placeholder="Search standards"
        />
        <InputSelectItem value="essential" description={longOptionDescription}>
          Essential controls
        </InputSelectItem>
        <InputSelectItem value="advanced">Advanced controls</InputSelectItem>
      </InputSelectContent>
    </InputSelect>
  ),
  play: async ({ canvasElement }) => {
    const trigger = await within(canvasElement).findByRole('combobox', {
      name: 'Compliance standards',
    });
    await userEvent.click(trigger);

    const popup = await within(canvasElement.ownerDocument.body).findByRole(
      'listbox'
    );
    const description = within(popup).getByText(longOptionDescription);

    await waitFor(() => {
      expect(
        Math.abs(popup.offsetWidth - trigger.offsetWidth)
      ).toBeLessThanOrEqual(1);
      expect(popup.scrollWidth).toBe(popup.clientWidth);
      expect(popup).toHaveAttribute('data-side', 'bottom');
      expect(description.scrollWidth).toBe(description.clientWidth);
      expect(description.offsetHeight).toBeGreaterThan(
        Number.parseFloat(getComputedStyle(description).lineHeight)
      );
    });

    const option = within(popup).getByRole('option', {
      name: 'Essential controls',
    });
    expect(option).toHaveAccessibleDescription(longOptionDescription);
    await userEvent.click(option);
    expect(trigger).toHaveTextContent('Essential controls');
    expect(option).toHaveAttribute('aria-selected', 'true');
  },
};

// The loading / empty / error status rows shown inside the dropdown.
export const Statuses: Story = {
  render: () => (
    <div className="flex w-64 flex-col gap-3">
      {(['loading', 'empty', 'error'] as const).map((variant) => (
        <div
          key={variant}
          className="overflow-hidden rounded-[var(--ui-input-select-dropdown-container-border-radius)] border border-[var(--ui-input-select-dropdown-container-border-color)] bg-[var(--ui-input-select-dropdown-container-color)]"
        >
          <InputSelectStatus
            variant={variant}
            action={
              variant === 'error' ? (
                <button
                  type="button"
                  className="text-[var(--ui-link-normal-text-color-idle)] underline hover:text-[var(--ui-link-normal-text-color-hover)]"
                >
                  Try again
                </button>
              ) : undefined
            }
          >
            {variant === 'loading'
              ? 'Loading…'
              : variant === 'empty'
                ? 'No data found'
                : 'Something went wrong'}
          </InputSelectStatus>
        </div>
      ))}
    </div>
  ),
};

const tenantItems = {
  'london-office': 'London office',
  'all-clients': 'All clients',
  'apex': 'Apex Innovations',
  'bluesky': 'BlueSky Technologies',
  'cloud': 'Cloud Solutions',
  'london-obs': 'London office',
  'berlin': 'Berlin office',
  'sofia': 'Sofia office',
  'cedar': 'Cedar Grove Capital',
  'avalon': 'Avalon City Schools',
  'elysium': 'Elysium Networks',
  'zenith': 'Zenith Data Group',
  'nimbus': 'Nimbus Analytics',
  'gigawave': 'GigaWave Digital',
  'helix': 'Helix Cloud Services',
  'innovatech': 'InnovaTech Labs',
  'labeljada': 'LabelJada Cloud Solutions',
};

// The browsable tenant hierarchy. Leaves carry a `value`; branches carry `children`
// and render as expanders. Mirrors the Figma "InputSelectDropdownTenants" tree.
interface TenantNode {
  value?: string;
  label: string;
  icon: React.ReactNode;
  children?: TenantNode[];
}

const tenantTree: TenantNode[] = [
  { value: 'apex', label: 'Apex Innovations', icon: <BriefcaseIcon size={16} /> },
  { value: 'bluesky', label: 'BlueSky Technologies', icon: <BriefcaseIcon size={16} /> },
  { value: 'cloud', label: 'Cloud Solutions', icon: <BriefcaseIcon size={16} /> },
  {
    label: 'DataBridge Systems',
    icon: <BuildingIcon size={16} />,
    children: [
      {
        label: 'Obsidian Legal Group',
        icon: <BriefcaseIcon size={16} />,
        children: [
          { value: 'london-obs', label: 'London office', icon: <NodeTreeIcon size={16} /> },
          { value: 'berlin', label: 'Berlin office', icon: <NodeTreeIcon size={16} /> },
          { value: 'sofia', label: 'Sofia office', icon: <NodeTreeIcon size={16} /> },
        ],
      },
      { value: 'cedar', label: 'Cedar Grove Capital', icon: <BriefcaseIcon size={16} /> },
      { value: 'avalon', label: 'Avalon City Schools', icon: <BriefcaseIcon size={16} /> },
    ],
  },
  { value: 'elysium', label: 'Elysium Networks', icon: <BriefcaseIcon size={16} /> },
  {
    label: 'FusionSphere',
    icon: <BuildingIcon size={16} />,
    children: [
      { value: 'zenith', label: 'Zenith Data Group', icon: <BriefcaseIcon size={16} /> },
      { value: 'nimbus', label: 'Nimbus Analytics', icon: <BriefcaseIcon size={16} /> },
    ],
  },
  { value: 'gigawave', label: 'GigaWave Digital', icon: <FolderIcon size={16} /> },
  { value: 'helix', label: 'Helix Cloud Services', icon: <BriefcaseIcon size={16} /> },
  { value: 'innovatech', label: 'InnovaTech Labs', icon: <BriefcaseIcon size={16} /> },
  { value: 'labeljada', label: 'LabelJada Cloud Solutions', icon: <BriefcaseIcon size={16} /> },
];

const subtreeMatches = (node: TenantNode, q: string): boolean =>
  node.label.toLowerCase().includes(q) ||
  (node.children?.some((child) => subtreeMatches(child, q)) ?? false);

// Renders the tenant tree, reading the live search query from the InputSelect filter
// context. Filtering keeps the hierarchy (no flattening): a row shows when it, an
// ancestor, or a descendant matches, and matching branches auto-expand. Rows stay
// mounted and toggle `hidden` so Base UI's selection index stays stable.
function TenantTree() {
  const { query } = useInputSelectFilter();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    'DataBridge Systems': true,
    'Obsidian Legal Group': true,
  });
  const toggle = (key: string) =>
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));

  const q = query.trim().toLowerCase();
  const searching = q.length > 0;

  const rows: React.ReactNode[] = [];
  const walk = (
    node: TenantNode,
    depth: number,
    parentOpen: boolean,
    ancestorMatch: boolean
  ) => {
    const selfMatch = searching && node.label.toLowerCase().includes(q);
    const descendantMatch =
      searching && (node.children?.some((c) => subtreeMatches(c, q)) ?? false);
    const key = node.value ?? node.label;
    const visible = searching
      ? selfMatch || descendantMatch || ancestorMatch
      : parentOpen;
    const open = searching
      ? descendantMatch || selfMatch || ancestorMatch
      : !!expanded[node.label];

    if (node.children?.length) {
      rows.push(
        <InputSelectExpander
          key={key}
          expanded={open}
          onToggle={() => toggle(node.label)}
          indent={depth}
          hidden={!visible}
          icon={node.icon}
        >
          {node.label}
        </InputSelectExpander>
      );
      node.children.forEach((child) =>
        walk(child, depth + 1, visible && open, ancestorMatch || selfMatch)
      );
    } else {
      rows.push(
        <InputSelectItem
          key={key}
          value={node.value!}
          indent={depth || undefined}
          hidden={!visible}
          icon={node.icon}
        >
          {node.label}
        </InputSelectItem>
      );
    }
  };
  tenantTree.forEach((node) => walk(node, 1, true, false));

  const allClientsVisible = searching ? 'all clients'.includes(q) : true;
  const hasResults =
    !searching ||
    allClientsVisible ||
    tenantTree.some((node) => subtreeMatches(node, q));

  return (
    <>
      <InputSelectSection hidden={searching}>
        <InputSelectSectionLabel>Recent</InputSelectSectionLabel>
        <InputSelectItem value="london-office" icon={<NodeTreeIcon size={16} />}>
          London office
        </InputSelectItem>
      </InputSelectSection>
      <InputSelectSection hidden={searching && !hasResults}>
        <InputSelectSectionLabel>Browse</InputSelectSectionLabel>
        {/* "All clients" is the root of the whole tree, so it sits one level
            shallower than the top-level tenant rows (its children) — no indent. */}
        <InputSelectItem
          value="all-clients"
          hidden={!allClientsVisible}
          icon={<BriefcaseIcon size={16} />}
        >
          All clients
        </InputSelectItem>
        {rows}
      </InputSelectSection>
      <InputSelectStatus variant="empty" hidden={hasResults}>
        No tenants found
      </InputSelectStatus>
    </>
  );
}

// Tenant selector with icons, sections, expand/collapse, indentation and a working
// in-dropdown search — mirrors the Figma "InputSelectDropdownTenants" tree
// (node 3064-21461). The nesting spacer reserves 16 / 40 / 64 px for levels 1–3;
// expandable rows tuck their chevron right-aligned into that space so tenant icons
// stay aligned. Searching filters the tree in place, keeping the hierarchy.
export const TenantSelector: Story = {
  args: { defaultValue: 'all-clients', defaultOpen: true },
  render: (args) => (
    <InputSelect {...args} items={tenantItems}>
      <InputSelectField>
        <InputSelectLabel>Tenant</InputSelectLabel>
        <InputSelectTrigger>
          <InputSelectValue placeholder="Select a tenant" />
        </InputSelectTrigger>
      </InputSelectField>
      <InputSelectContent>
        <InputSelectSearch aria-label="Search tenants" placeholder="Search…" />
        <TenantTree />
      </InputSelectContent>
    </InputSelect>
  ),
};

// Same tenant tree as `TenantSelector`, but the popup is fully controlled (`open` /
// `onOpenChange`) and opened by an external button instead of the field's own
// trigger. The trigger still has to exist — Base UI needs it internally — but it
// stays mounted `sr-only` rather than being removed. Its layout position isn't
// where the popup should visually align, though (it sits below the button in
// flow), so `InputSelectContent`'s `anchor` prop points the popup at the visible
// button instead of the hidden trigger.
//
// Because the button isn't the Select's own trigger, Base UI classifies a press on
// it as an *outside press* and closes the popup on `pointerdown` — before the
// button's `click` handler runs. A plain `onClick={() => setOpen(true)}` would
// therefore reopen what the outside press just closed, so the button could open the
// popup but never close it. `onOpenChange` cancels that one outside press (Base UI
// then skips its own state update as well) and leaves the button's click handler as
// the single source of truth for the toggle.
function ControlledTenantSelector() {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);

  return (
    <div className="flex flex-col gap-3">
      <Button
        ref={buttonRef}
        className="self-start"
        aria-expanded={open}
        onClick={() => setOpen((isOpen) => !isOpen)}
      >
        Select a tenant
      </Button>
      <InputSelect
        items={tenantItems}
        defaultValue="all-clients"
        open={open}
        onOpenChange={(nextOpen, eventDetails) => {
          if (
            !nextOpen &&
            eventDetails.reason === 'outside-press' &&
            buttonRef.current?.contains(eventDetails.event.target as Node)
          ) {
            eventDetails.cancel();
            return;
          }
          setOpen(nextOpen);
          if (!nextOpen) {
            // The Select's own trigger is `sr-only`, so focus must never be left
            // on it (WCAG 2.4.7) — and `tabIndex={-1}` doesn't block programmatic
            // focus. At close time focus is in one of four places: still inside
            // the popup that's going away (Escape and item selection — Base UI
            // moves it to the hidden trigger *asynchronously*, after this handler
            // returns), already on that hidden trigger, lost to `document.body`
            // (an outside press onto nothing focusable — Base UI does not move
            // focus on this path), or on another element the press legitimately
            // focused. Reclaim it for the visible button in the first three cases
            // only; never steal focus from an element the user interacted with.
            const reclaimIfUnclaimed = () => {
              const active = document.activeElement;
              if (
                active === triggerRef.current ||
                active === document.body ||
                (active !== null && popupRef.current?.contains(active))
              ) {
                buttonRef.current?.focus();
              }
            };
            reclaimIfUnclaimed();
            requestAnimationFrame(reclaimIfUnclaimed);
          }
        }}
      >
        <InputSelectField className="sr-only">
          <InputSelectLabel>Tenant</InputSelectLabel>
          <InputSelectTrigger ref={triggerRef} tabIndex={-1}>
            <InputSelectValue placeholder="Select a tenant" />
          </InputSelectTrigger>
        </InputSelectField>
        <InputSelectContent
          ref={popupRef}
          side="right"
          sideOffset={60}
          anchor={buttonRef}
          collisionAvoidance={{ side: 'none', fallbackAxisSide: 'none' }}
          className="w-max"
          isPopoverStyled
        >
          <InputSelectSearch aria-label="Search tenants" placeholder="Search…" />
          <TenantTree />
        </InputSelectContent>
      </InputSelect>
    </div>
  );
}

// The popup is controlled by internal state with no `defaultOpen` lever, so the
// story opens it in `play` — otherwise the VR baseline would only ever capture the
// closed button. animationDelay lets the fade/zoom/slide settle before the shot.
export const ControlledOffsetWithDirectionPopoverStyled: Story = {
  name: 'Controlled, Offset, With Direction, Popover styled',
  parameters: { snapshot: { animationDelay: 400 } },
  render: () => <ControlledTenantSelector />,
  play: async ({ canvasElement }) => {
    const anchor = within(canvasElement).getByRole('button', {
      name: /select a tenant/i,
    });
    await userEvent.click(anchor);
    const popup = await within(canvasElement.ownerDocument.body).findByRole(
      'listbox'
    );

    await waitFor(() => {
      expect(popup.offsetWidth).toBeGreaterThan(anchor.offsetWidth);
    });
  },
};

// The tenant dropdown's loading / empty / error variants, each with the in-dropdown
// search on top — mirrors the Figma "InputSelectDropdownTenants" status variants
// (nodes 3064-21462 / 21467 / 21472).
export const StatusesWithSearch: Story = {
  render: () => (
    <div className="flex w-64 flex-col gap-3">
      {(['loading', 'empty', 'error'] as const).map((variant) => (
        <div
          key={variant}
          className="overflow-hidden rounded-[var(--ui-input-select-dropdown-container-border-radius)] border border-[var(--ui-input-select-dropdown-container-border-color)] bg-[var(--ui-input-select-dropdown-container-color)]"
        >
          <InputSelectSearch aria-label="Search tenants" placeholder="Search…" />
          <InputSelectStatus
            variant={variant}
            action={
              variant === 'error' ? (
                <button
                  type="button"
                  className="text-[var(--ui-link-normal-text-color-idle)] underline hover:text-[var(--ui-link-normal-text-color-hover)]"
                >
                  Try again
                </button>
              ) : undefined
            }
          >
            {variant === 'loading'
              ? 'Data is loading…'
              : variant === 'empty'
                ? 'No data found'
                : 'Something went wrong'}
          </InputSelectStatus>
        </div>
      ))}
    </div>
  ),
};

// The field wrapper no longer hardcodes `w-full`, so two fields in the same
// flex row size to their own min-width instead of being force-stretched to
// evenly split the row.
export const ConstrainedWidth: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 16, width: 400 }}>
      <InputSelect items={fruitItems}>
        <InputSelectField>
          <InputSelectLabel>Narrow</InputSelectLabel>
          <InputSelectTrigger>
            <InputSelectValue placeholder="Select an option" />
          </InputSelectTrigger>
        </InputSelectField>
        <InputSelectContent>{fruits}</InputSelectContent>
      </InputSelect>
      <InputSelect items={fruitItems}>
        <InputSelectField>
          <InputSelectLabel>Also narrow</InputSelectLabel>
          <InputSelectTrigger>
            <InputSelectValue placeholder="Select an option" />
          </InputSelectTrigger>
        </InputSelectField>
        <InputSelectContent>{fruits}</InputSelectContent>
      </InputSelect>
    </div>
  ),
};

// Enforced placement: `collisionAvoidance` disables Base UI's auto-flip/shift, so
// the dropdown stays pinned to the right of the trigger with a 20px offset —
// unlike every other story, which lets Base UI pick the side that fits.
export const EnforcedPlacement: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <InputSelect {...args} items={fruitItems}>
      <InputSelectField>
        <InputSelectLabel>Fruit</InputSelectLabel>
        <InputSelectTrigger>
          <InputSelectValue placeholder="Select an option" />
        </InputSelectTrigger>
      </InputSelectField>
      <InputSelectContent
        side="right"
        sideOffset={20}
        collisionAvoidance={{ side: 'none', fallbackAxisSide: 'none' }}
      >
        {fruits}
      </InputSelectContent>
    </InputSelect>
  ),
};

// Renders the dropdown with `PopoverContent`'s chrome (`--ui-popover-container-*`
// tokens, no shadow, fade/zoom/slide animation) instead of the default
// `--ui-input-select-dropdown-container-*` tokens and `--ui-shadow-md`.
// animationDelay lets the open transition settle before the screenshot.
export const PopoverStyled: Story = {
  args: { defaultOpen: true },
  parameters: { snapshot: { animationDelay: 400 } },
  render: (args) => (
    <InputSelect {...args} items={fruitItems}>
      <InputSelectField>
        <InputSelectLabel>Fruit</InputSelectLabel>
        <InputSelectTrigger>
          <InputSelectValue placeholder="Select an option" />
        </InputSelectTrigger>
      </InputSelectField>
      <InputSelectContent isPopoverStyled>{fruits}</InputSelectContent>
    </InputSelect>
  ),
};
