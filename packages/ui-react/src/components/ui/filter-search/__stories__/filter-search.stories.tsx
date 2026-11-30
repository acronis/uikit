import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { format, parseISO } from 'date-fns';
import { BuildingIcon } from '@acronis-platform/icons-react/stroke-mono';

import {
  FilterSearch,
  FilterSearchActions,
  FilterSearchAppliedFilters,
  FilterSearchFilters,
  type FilterSearchAppliedFiltersProps,
  useFilterSearchFilters,
} from '../filter-search';
import { InputSearch as Search } from '../../input-search/input-search';
import { ButtonMenu } from '../../button-menu/button-menu';
import { Button } from '../../button/button';
import { InputDatePicker } from '../../input-date-picker/input-date-picker';
import {
  DateRangePicker,
  type DateRange,
} from '../../date-range-picker/date-range-picker';
import { Separator } from '../../separator/separator';
import {
  InputSelect,
  InputSelectContent,
  InputSelectField,
  InputSelectItem,
  InputSelectLabel,
  InputSelectTrigger,
  InputSelectValue,
} from '../../input-select/input-select';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '../../select/select';
import { PortalContainerProvider } from '@/lib/portal-container';

const meta = {
  title: 'UI/FilterSearch',
  component: FilterSearch,
  tags: ['autodocs'],
  argTypes: {
    className: {
      control: 'text',
      description: 'Additional CSS classes for the root container.',
      table: { type: { summary: 'string' }, category: 'Appearance' },
    },
    children: {
      control: false,
      description:
        'Compose Search, ButtonMenu, Select, FilterSearchActions, and other elements as children.',
      table: { type: { summary: 'ReactNode' }, category: 'Content' },
    },
  },
  parameters: {
    layout: 'fullscreen',
    docs: { source: { type: 'dynamic', excludeDecorators: true } },
  },
  decorators: [
    // FilterSearch itself carries no padding — outer spacing is the
    // consumer's call (e.g. a page/card shell). The story canvas provides it
    // here so the toolbar row and any sibling row (FilterSearchAppliedFilters)
    // share the same left edge instead of drifting apart.
    (Story) => (
      <div className="w-full max-w-[1152px] px-4 py-6">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FilterSearch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <FilterSearch>
      <Search placeholder="Placeholder" aria-label="Search" className="w-56" />
      <ButtonMenu variant="secondary">Table filters</ButtonMenu>
    </FilterSearch>
  ),
};

const tenantItems = {
  all: 'All customers',
  acme: 'Acme Corp',
  globex: 'Globex Inc',
};

export const WithTenantSwitcher: Story = {
  render: () => (
    <FilterSearch>
      <Select items={tenantItems} defaultValue="all">
        <SelectTrigger className="w-56">
          <BuildingIcon
            size={16}
            className="shrink-0 text-[var(--ui-input-select-normal-icon-expand-color-idle)]"
          />
          <SelectValue placeholder="All customers" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All customers</SelectItem>
          <SelectItem value="acme">Acme Corp</SelectItem>
          <SelectItem value="globex">Globex Inc</SelectItem>
        </SelectContent>
      </Select>
      <Search placeholder="Placeholder" aria-label="Search" className="w-56" />
      <ButtonMenu variant="secondary">Table filters</ButtonMenu>
    </FilterSearch>
  ),
};

// --- Example filter fields, each bound to the draft via the context hook. ---

const TYPE_ITEMS = { all: 'All', device: 'Device', workload: 'Workload' };
const PRICING_ITEMS = { all: 'All', trial: 'Trial', paid: 'Paid' };
const STATUS_ITEMS = { all: 'All', active: 'Active', disabled: 'Disabled' };
const MANAGEMENT_ITEMS = {
  all: 'All',
  managed: 'Managed',
  unmanaged: 'Unmanaged',
};
const BILLING_ITEMS = { all: 'All', monthly: 'Monthly', annual: 'Annual' };

function SelectField({
  filterKey,
  label,
  items,
  isPopoverStyled,
}: {
  filterKey: string;
  label: string;
  items: Record<string, string>;
  isPopoverStyled?: boolean;
}) {
  const { filters, setFilter } = useFilterSearchFilters();
  const value = (filters[filterKey] as string) ?? 'all';
  return (
    <InputSelect
      items={items}
      value={value}
      onValueChange={(next) => setFilter(filterKey, next)}
    >
      <InputSelectField>
        <InputSelectLabel>{label}</InputSelectLabel>
        <InputSelectTrigger>
          <InputSelectValue />
        </InputSelectTrigger>
      </InputSelectField>
      <InputSelectContent isPopoverStyled={isPopoverStyled}>
        {Object.entries(items).map(([key, itemLabel]) => (
          <InputSelectItem key={key} value={key}>
            {itemLabel}
          </InputSelectItem>
        ))}
      </InputSelectContent>
    </InputSelect>
  );
}

function CeoBirthdayField() {
  const { filters, setFilter } = useFilterSearchFilters();
  return (
    <InputDatePicker
      label="CEO birthday"
      placeholder="Select date"
      value={(filters.ceoBirthday as string) ?? undefined}
      onClick={() => setFilter('ceoBirthday', '2001-01-01')}
    />
  );
}

function DeviceFilterFields() {
  return (
    <>
      <SelectField filterKey="type" label="Type" items={TYPE_ITEMS} />
      <SelectField
        filterKey="pricingMode"
        label="Pricing mode"
        items={PRICING_ITEMS}
      />
      <SelectField
        filterKey="status"
        label="Status"
        items={STATUS_ITEMS}
        isPopoverStyled
      />
      <SelectField
        filterKey="management"
        label="Management"
        items={MANAGEMENT_ITEMS}
      />
      <SelectField
        filterKey="billingMode"
        label="Billing mode"
        items={BILLING_ITEMS}
      />
      <Separator />
      <CeoBirthdayField />
    </>
  );
}

function getDeviceFilterChipLabel(
  key: string,
  value: unknown
): React.ReactNode {
  const labelByKey: Record<string, string> = {
    type: 'Type',
    pricingMode: 'Pricing mode',
    status: 'Status',
    management: 'Management',
    billingMode: 'Billing mode',
    ceoBirthday: 'CEO birthday',
  };
  return `${labelByKey[key] ?? key}: ${String(value)}`;
}

// A controlled wrapper so the story reflects real applied-filter state, laid
// out as two stacked rows — the toolbar, then the applied-filter chips —
// matching the real "Table filters" screen this was modeled on.
function FilterSearchWithFiltersExample({
  initialFilters,
}: {
  initialFilters?: Record<string, unknown>;
}) {
  const [filters, setFilters] = React.useState<Record<string, unknown>>(
    initialFilters ?? {}
  );
  return (
    <div className="flex flex-col gap-3">
      <FilterSearch>
        <Select items={tenantItems} defaultValue="acme">
          <SelectTrigger className="w-56">
            <BuildingIcon
              size={16}
              className="shrink-0 text-[var(--ui-input-select-normal-icon-expand-color-idle)]"
            />
            <SelectValue placeholder="All customers" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All customers</SelectItem>
            <SelectItem value="acme">Acme Corp</SelectItem>
            <SelectItem value="globex">Globex Inc</SelectItem>
          </SelectContent>
        </Select>
        <Search
          placeholder="Enter text to filter"
          aria-label="Search"
          className="w-56"
        />
        <FilterSearchFilters
          value={filters}
          onValueChange={setFilters}
          label="Table filters"
        >
          <DeviceFilterFields />
        </FilterSearchFilters>
      </FilterSearch>
      <FilterSearchAppliedFilters
        filters={filters}
        onValueChange={setFilters}
        getFilterChipLabel={getDeviceFilterChipLabel}
      />
    </div>
  );
}

export const WithFiltersAndChips: Story = {
  name: 'With filter popover and applied-filter chips',
  render: () => (
    <FilterSearchWithFiltersExample initialFilters={{ pricingMode: 'trial' }} />
  ),
  parameters: {
    docs: {
      source: {
        code: `<div className="flex flex-col gap-3">
  <FilterSearch>
    <Select items={tenantItems} defaultValue="acme">
      <SelectTrigger className="w-56">
        <BuildingIcon size={16} className="shrink-0" />
        <SelectValue placeholder="All customers" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All customers</SelectItem>
        <SelectItem value="acme">Acme Corp</SelectItem>
        <SelectItem value="globex">Globex Inc</SelectItem>
      </SelectContent>
    </Select>
    <InputSearch placeholder="Enter text to filter" aria-label="Search" className="w-56" />
    <FilterSearchFilters value={filters} onValueChange={setFilters} label="Table filters">
      <DeviceFilterFields />
    </FilterSearchFilters>
  </FilterSearch>
  <FilterSearchAppliedFilters
    filters={filters}
    onValueChange={setFilters}
    getFilterChipLabel={getDeviceFilterChipLabel}
  />
</div>`,
      },
    },
  },
};

const CLIENT_TYPES = ['Root', 'Partner', 'Folder', 'Unit', 'Customer'];

function ClientTypeField() {
  const { filters, setFilter } = useFilterSearchFilters();
  const selected = (filters.Type as string[] | undefined) ?? [];

  return (
    <InputSelect<string, true>
      multiple
      value={selected}
      onValueChange={(next) =>
        setFilter('Type', next.length ? next : undefined)
      }
    >
      <InputSelectField>
        <InputSelectLabel>Type</InputSelectLabel>
        <InputSelectTrigger>
          <InputSelectValue placeholder="All types" />
        </InputSelectTrigger>
      </InputSelectField>
      <InputSelectContent>
        {CLIENT_TYPES.map((type) => (
          <InputSelectItem key={type} value={type}>
            {type}
          </InputSelectItem>
        ))}
      </InputSelectContent>
    </InputSelect>
  );
}

function ClientTypeFiltersExample(
  chipProps: Pick<FilterSearchAppliedFiltersProps, 'splitFilterKeys'>
) {
  const [filters, setFilters] = React.useState<Record<string, unknown>>({
    Type: ['Root', 'Partner', 'Folder', 'Unit'],
  });

  return (
    <div className="flex max-w-sm flex-col gap-3">
      <FilterSearch>
        <Search
          placeholder="Search clients"
          aria-label="Search clients"
          className="w-56"
        />
        <FilterSearchFilters
          value={filters}
          onValueChange={setFilters}
          label="Table filters"
        >
          <ClientTypeField />
        </FilterSearchFilters>
      </FilterSearch>
      <FilterSearchAppliedFilters
        filters={filters}
        onValueChange={setFilters}
        {...chipProps}
      />
    </div>
  );
}

const splitTypeFilterKeys = ['Type'] as const;

function clientTypeFiltersSource(splitFilterKeys?: readonly string[]): string {
  const splitProp = splitFilterKeys
    ? `\n    splitFilterKeys={${JSON.stringify(splitFilterKeys)}}`
    : '';

  return `<div className="flex max-w-sm flex-col gap-3">
  <FilterSearch>
    <InputSearch placeholder="Search clients" aria-label="Search clients" className="w-56" />
    <FilterSearchFilters value={filters} onValueChange={setFilters} label="Table filters">
      <ClientTypeField />
    </FilterSearchFilters>
  </FilterSearch>
  <FilterSearchAppliedFilters
    filters={filters}${splitProp}
    onValueChange={setFilters}
  />
</div>`;
}

export const WithGroupedFilterChips: Story = {
  name: 'With grouped filter chips (default)',
  render: () => <ClientTypeFiltersExample />,
  parameters: {
    docs: { source: { code: clientTypeFiltersSource() } },
  },
};

export const WithPerValueChips: Story = {
  name: 'With per-value filter chips',
  render: () => (
    <ClientTypeFiltersExample splitFilterKeys={splitTypeFilterKeys} />
  ),
  parameters: {
    docs: { source: { code: clientTypeFiltersSource(splitTypeFilterKeys) } },
  },
};

// A date-range filter field bound to the draft via the context hook — the
// primary real-world composition the DateRangePicker was designed for (a
// date-range filter living inside a filter-search flyout).
function PeriodFilterField() {
  const { filters, setFilter } = useFilterSearchFilters();
  return (
    <DateRangePicker
      label="Period"
      placeholder="Select a date range"
      value={(filters.period as DateRange | undefined) ?? {}}
      onValueChange={(range) =>
        setFilter('period', range.from ? range : undefined)
      }
    />
  );
}

function AlertsFilterFields() {
  return (
    <>
      <SelectField filterKey="status" label="Status" items={STATUS_ITEMS} />
      <Separator />
      <PeriodFilterField />
    </>
  );
}

function getAlertsFilterChipLabel(
  key: string,
  value: unknown
): React.ReactNode {
  if (key === 'period') {
    const range = value as DateRange;
    const from = range.from?.toLocaleDateString();
    const to = range.to?.toLocaleDateString();
    return `Period: ${from ?? '…'} – ${to ?? '…'}`;
  }
  return `${key === 'status' ? 'Status' : key}: ${String(value)}`;
}

const ISO_DAY = 'yyyy-MM-dd';

// Serialize the applied filter set to a URL query string, round-tripping the
// `period` date-range as `from`/`to` ISO params — the realistic reason a
// date-range filter exists inside FilterSearch: its state syncs to the address
// bar so a filtered view is shareable/bookmarkable.
function filtersToQuery(filters: Record<string, unknown>): string {
  const params = new URLSearchParams();
  if (typeof filters.status === 'string') params.set('status', filters.status);
  const period = filters.period as DateRange | undefined;
  if (period?.from) params.set('from', format(period.from, ISO_DAY));
  if (period?.to) params.set('to', format(period.to, ISO_DAY));
  return params.toString();
}

function queryToFilters(query: string): Record<string, unknown> {
  const params = new URLSearchParams(query);
  const next: Record<string, unknown> = {};
  const status = params.get('status');
  if (status) next.status = status;
  const from = params.get('from');
  const to = params.get('to');
  if (from || to) {
    next.period = {
      from: from ? parseISO(from) : undefined,
      to: to ? parseISO(to) : undefined,
    } satisfies DateRange;
  }
  return next;
}

function FilterSearchWithDateRangeExample() {
  // The URL query string is the source of truth; filters derive from it and
  // every change writes back to it (shown below — no real navigation).
  const [query, setQuery] = React.useState('from=2026-07-01&to=2026-07-15');
  const filters = React.useMemo(() => queryToFilters(query), [query]);
  const setFilters = (next: Record<string, unknown>) =>
    setQuery(filtersToQuery(next));
  return (
    <div className="flex flex-col gap-3">
      <FilterSearch>
        <Search
          placeholder="Enter text to filter"
          aria-label="Search"
          className="w-56"
        />
        <FilterSearchFilters
          value={filters}
          onValueChange={setFilters}
          label="Table filters"
        >
          <AlertsFilterFields />
        </FilterSearchFilters>
      </FilterSearch>
      <FilterSearchAppliedFilters
        filters={filters}
        onValueChange={setFilters}
        getFilterChipLabel={getAlertsFilterChipLabel}
      />
      <code className="text-xs text-muted-foreground">
        ?{query || '(empty)'}
      </code>
    </div>
  );
}

const dateRangeDocs = {
  source: {
    code: `function PeriodFilterField() {
  const { filters, setFilter } = useFilterSearchFilters();
  return (
    <DateRangePicker
      label="Period"
      placeholder="Select a date range"
      value={(filters.period as DateRange | undefined) ?? {}}
      onValueChange={(range) => setFilter('period', range.from ? range : undefined)}
    />
  );
}

<div className="flex flex-col gap-3">
  <FilterSearch>
    <InputSearch placeholder="Enter text to filter" aria-label="Search" className="w-56" />
    <FilterSearchFilters value={filters} onValueChange={setFilters} label="Table filters">
      <SelectField filterKey="status" label="Status" items={STATUS_ITEMS} />
      <PeriodFilterField />
    </FilterSearchFilters>
  </FilterSearch>
  <FilterSearchAppliedFilters
    filters={filters}
    onValueChange={setFilters}
    getFilterChipLabel={getAlertsFilterChipLabel}
  />
  <code className="text-xs text-muted-foreground">?{query || '(empty)'}</code>
</div>`,
  },
};

export const WithDateRangeFilter: Story = {
  name: 'With date-range filter field',
  parameters: { docs: dateRangeDocs },
  render: () => <FilterSearchWithDateRangeExample />,
};

export const WithStatusFilterOpen: Story = {
  name: 'With status filter field (open)',
  parameters: { snapshot: { fullPage: true, animationDelay: 400 } },
  render: () => <FilterSearchWithFiltersExample initialFilters={{}} />,
  play: async () => {
    const body = within(document.body);
    await userEvent.click(
      await body.findByRole('button', { name: 'Table filters' })
    );
    await expect(body.getByRole('button', { name: 'Apply' })).toBeEnabled();
    await userEvent.click(body.getByRole('combobox', { name: 'Status' }));
    const listbox = await body.findByRole('listbox');
    await expect(getComputedStyle(listbox).boxShadow).not.toBe('none');
  },
};

// Same composition as above, but the `play` opens the Filters popover AND the
// Period field's calendar so the popover-over-popover state is captured for VR —
// the initial (closed) render above never exercises the nested overlay. `fullPage`
// is required because both popovers portal outside `#storybook-root`.
export const WithDateRangeFilterOpen: Story = {
  name: 'With date-range filter field (open)',
  parameters: {
    docs: dateRangeDocs,
    snapshot: { fullPage: true, animationDelay: 400 },
  },
  render: () => <FilterSearchWithDateRangeExample />,
  play: async () => {
    const body = within(document.body);
    await userEvent.click(
      await body.findByRole('button', { name: 'Table filters' })
    );
    await userEvent.click(await body.findByRole('button', { name: 'Period' }));
    // Wait for the dual-month calendar (two grids) to paint inside the nested popover.
    const [grid] = await body.findAllByRole('grid');
    const calendar = grid.closest('[data-slot="calendar-panel"]')!;
    await expect(getComputedStyle(calendar).boxShadow).not.toBe('none');
  },
};

// Regression coverage for PLTFRM-92756: reproduces a constrained MFE/Shadow
// DOM host (a small, overflow-hidden mount point) via PortalContainerProvider.
// The Filters popover must still render fully visible against the viewport
// instead of being clipped at the mount's own edge — resize the canvas/mount
// to confirm the popup never gets cut off.
function ConstrainedPortalContainerExample() {
  const [mount, setMount] = React.useState<HTMLDivElement | null>(null);
  const [filters, setFilters] = React.useState<Record<string, unknown>>({});
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        The dashed box simulates a constrained MFE/Shadow DOM host container
        (small, offset, <code>overflow: hidden</code>). The popover portals
        inside it but must stay fully visible against the viewport.
      </p>
      <div
        ref={setMount}
        className="relative h-40 w-72 overflow-hidden rounded border border-dashed border-border"
      >
        {mount && (
          <PortalContainerProvider container={mount}>
            <div className="absolute inset-0 flex items-start justify-end p-2">
              <FilterSearchFilters
                value={filters}
                onValueChange={setFilters}
                label="Table filters"
              >
                <SelectField
                  filterKey="status"
                  label="Status"
                  items={STATUS_ITEMS}
                />
              </FilterSearchFilters>
            </div>
          </PortalContainerProvider>
        )}
      </div>
    </div>
  );
}

export const InConstrainedPortalContainer: Story = {
  name: 'Inside a constrained portal container (regression)',
  parameters: {
    docs: {
      source: {
        code: `<div
  ref={setMount}
  className="relative h-40 w-72 overflow-hidden rounded border border-dashed border-border"
>
  {mount && (
    <PortalContainerProvider container={mount}>
      <div className="absolute inset-0 flex items-start justify-end p-2">
        <FilterSearchFilters value={filters} onValueChange={setFilters} label="Table filters">
          <SelectField filterKey="status" label="Status" items={STATUS_ITEMS} />
        </FilterSearchFilters>
      </div>
    </PortalContainerProvider>
  )}
</div>`,
      },
    },
    snapshot: { fullPage: true, animationDelay: 400 },
  },
  render: () => <ConstrainedPortalContainerExample />,
  play: async () => {
    const body = within(document.body);
    await userEvent.click(
      await body.findByRole('button', { name: 'Table filters' })
    );
    await body.findByText('Status');
  },
};

export const WithButtons: Story = {
  render: () => (
    <FilterSearch>
      <Select items={tenantItems} defaultValue="all">
        <SelectTrigger className="w-56">
          <BuildingIcon
            size={16}
            className="shrink-0 text-[var(--ui-input-select-normal-icon-expand-color-idle)]"
          />
          <SelectValue placeholder="All customers" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All customers</SelectItem>
          <SelectItem value="acme">Acme Corp</SelectItem>
          <SelectItem value="globex">Globex Inc</SelectItem>
        </SelectContent>
      </Select>
      <Search placeholder="Placeholder" aria-label="Search" className="w-56" />
      <ButtonMenu variant="secondary">Table filters</ButtonMenu>
      <FilterSearchActions>
        <ButtonMenu variant="secondary">Label</ButtonMenu>
        <ButtonMenu variant="secondary">Label</ButtonMenu>
        <Button>Label</Button>
      </FilterSearchActions>
    </FilterSearch>
  ),
};
