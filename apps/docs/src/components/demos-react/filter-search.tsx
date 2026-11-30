'use client';

import { useState } from 'react';
import { BuildingIcon } from '@acronis-platform/icons-react/stroke-mono';
import {
  DateRangePicker,
  type DateRange,
  FilterSearch,
  FilterSearchAppliedFilters,
  FilterSearchFilters,
  InputSelect,
  InputSelectContent,
  InputSelectField,
  InputSelectItem,
  InputSelectLabel,
  InputSelectTrigger,
  InputSelectValue,
  InputSearch,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  useFilterSearchFilters,
} from '@acronis-platform/ui-react';

const TENANT_ITEMS = {
  all: 'All customers',
  acme: 'Acme Corp',
  globex: 'Globex Inc',
};

const TYPE_ITEMS = {
  root: 'Root',
  partner: 'Partner',
  folder: 'Folder',
  unit: 'Unit',
};
type TenantType = keyof typeof TYPE_ITEMS;
const PRICING_ITEMS = { all: 'All', trial: 'Trial', paid: 'Paid' };
const STATUS_ITEMS = { all: 'All', active: 'Active', disabled: 'Disabled' };

function SelectField({
  filterKey,
  label,
  items,
}: {
  filterKey: string;
  label: string;
  items: Record<string, string>;
}) {
  const { filters, setFilter } = useFilterSearchFilters();
  const value = (filters[filterKey] as string) ?? 'all';
  return (
    <InputSelect
      items={items}
      value={value}
      onValueChange={(next) =>
        setFilter(filterKey, next === 'all' ? undefined : next)
      }
    >
      <InputSelectField>
        <InputSelectLabel>{label}</InputSelectLabel>
        <InputSelectTrigger>
          <InputSelectValue />
        </InputSelectTrigger>
      </InputSelectField>
      <InputSelectContent>
        {Object.entries(items).map(([key, itemLabel]) => (
          <InputSelectItem key={key} value={key}>
            {itemLabel}
          </InputSelectItem>
        ))}
      </InputSelectContent>
    </InputSelect>
  );
}

function TypeField() {
  const { filters, setFilter } = useFilterSearchFilters();
  const selected = Array.isArray(filters.type)
    ? (filters.type as TenantType[])
    : [];

  return (
    <InputSelect<TenantType, true>
      items={TYPE_ITEMS}
      multiple
      value={selected}
      onValueChange={(next) =>
        setFilter('type', next.length ? next : undefined)
      }
    >
      <InputSelectField>
        <InputSelectLabel>Type</InputSelectLabel>
        <InputSelectTrigger>
          <InputSelectValue placeholder="All types" />
        </InputSelectTrigger>
      </InputSelectField>
      <InputSelectContent>
        {Object.entries(TYPE_ITEMS).map(([value, label]) => (
          <InputSelectItem key={value} value={value}>
            {label}
          </InputSelectItem>
        ))}
      </InputSelectContent>
    </InputSelect>
  );
}

function PeriodField() {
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

function ClientFilterFields() {
  return (
    <>
      <TypeField />
      <SelectField
        filterKey="pricingMode"
        label="Pricing mode"
        items={PRICING_ITEMS}
      />
      <SelectField filterKey="status" label="Status" items={STATUS_ITEMS} />
      <PeriodField />
    </>
  );
}

const FILTER_LABEL_BY_KEY: Record<string, string> = {
  type: 'Type',
  pricingMode: 'Pricing mode',
  status: 'Status',
};

const FILTER_OPTIONS: Record<string, Record<string, string>> = {
  type: TYPE_ITEMS,
  pricingMode: PRICING_ITEMS,
  status: STATUS_ITEMS,
};

function formatFilterLabel(key: string, value: unknown): string {
  if (key === 'period') {
    const { from, to } = value as DateRange;
    return `Period: ${from?.toLocaleDateString() ?? '…'} – ${to?.toLocaleDateString() ?? '…'}`;
  }
  const option = String(value);
  return `${FILTER_LABEL_BY_KEY[key] ?? key}: ${FILTER_OPTIONS[key]?.[option] ?? option}`;
}

export function FilterSearchDemo() {
  const [filters, setFilters] = useState<Record<string, unknown>>({
    type: ['partner', 'folder'],
    pricingMode: 'trial',
  });

  return (
    <div className="flex flex-col gap-3">
      <FilterSearch>
        <Select items={TENANT_ITEMS} defaultValue="acme">
          <SelectTrigger className="w-56">
            <BuildingIcon size={16} className="shrink-0" />
            <SelectValue placeholder="All customers" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(TENANT_ITEMS).map(([key, label]) => (
              <SelectItem key={key} value={key}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <InputSearch
          placeholder="Enter text to filter"
          aria-label="Search"
          className="w-56"
        />
        <FilterSearchFilters
          value={filters}
          onValueChange={setFilters}
          label="Table filters"
        >
          <ClientFilterFields />
        </FilterSearchFilters>
      </FilterSearch>
      <FilterSearchAppliedFilters
        filters={filters}
        splitFilterKeys={['type']}
        onValueChange={setFilters}
        getFilterChipLabel={formatFilterLabel}
        getRemoveFilterValueLabel={(key, value) =>
          `Remove ${formatFilterLabel(key, value)}`
        }
      />
    </div>
  );
}
