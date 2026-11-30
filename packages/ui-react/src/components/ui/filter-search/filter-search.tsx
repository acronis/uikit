import * as React from 'react';
import { ChevronDownIcon } from '@acronis-platform/icons-react/stroke-mono';

import { FieldPopupShadowContext } from '@/lib/field-popup-shadow';
import { cn } from '@/lib/utils';
import { Button } from '../button';
import { Chip } from '../chip';
import {
  FilterChips,
  FilterChipsList,
  FilterChipsReset,
  type FilterChipsProps,
} from '../filter-chips';
import { Popover, PopoverContent, PopoverTrigger } from '../popover';

// A composable toolbar for data tables: arranges a search field, optional
// filters button, optional tenant/scope switcher, and trailing action buttons
// in a single horizontal row. Maps to the Figma "FilterSearch" component. The
// root container uses 16px inter-item gap (Figma `gap/gap-16`) and centers
// children vertically. `FilterSearchActions` is a right-aligned flex area that
// pushes its content to the trailing edge.
//
// No dedicated token tier — spacing is the Figma `gap/gap-16` semantic token
// (16px), and each child (Search, ButtonMenu, Select) brings its own
// `--ui-*` tier.
//
// `FilterSearchFilters` is still design-pending (no Figma node yet, unlike the
// FilterSearch node itself): the filter popover — trigger + form +
// Reset/Cancel/Apply. Compose it as a child of `<FilterSearch>` in place of a
// plain filter trigger, and reconcile against the real design with
// `/figma-component FilterSearchFilters <url> --update` once a mockup lands.
//
// `FilterSearchAppliedFilters` is no longer design-pending: its chip row landed
// in Figma as its own "FilterChips" component, so it renders through
// `FilterChips`/`FilterChipsList`/`FilterChipsReset` rather than repeating that
// layout. It keeps its data-driven API (a `filters` record) as the convenience
// wrapper over those slot-based parts; render it as a sibling row below
// `<FilterSearch>`.

export type FilterSearchProps = React.ComponentPropsWithoutRef<'div'>;

const FilterSearch = React.forwardRef<HTMLDivElement, FilterSearchProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex items-center gap-4', className)}
      {...props}
    />
  )
);
FilterSearch.displayName = 'FilterSearch';

export type FilterSearchActionsProps = React.ComponentPropsWithoutRef<'div'>;

const FilterSearchActions = React.forwardRef<
  HTMLDivElement,
  FilterSearchActionsProps
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'flex h-8 min-w-px flex-1 items-center justify-end gap-4',
      className
    )}
    {...props}
  />
));
FilterSearchActions.displayName = 'FilterSearchActions';

interface FilterSearchFiltersContextValue {
  /** The current draft filters being edited inside the popover. */
  filters: Record<string, unknown>;
  /** Set a single draft filter value by key. */
  setFilter: (key: string, value: unknown) => void;
}

const FilterSearchFiltersContext =
  React.createContext<FilterSearchFiltersContextValue | null>(null);

/**
 * Bind a filter field child (rendered inside `FilterSearchFilters`'s popover) to
 * the component's draft filters. Returns the current draft map and a per-key
 * setter. Field children are plain JSX (no render prop) and wire their own
 * `onChange` to `setFilter`; Apply commits the draft, Cancel/dismiss reverts it.
 */
export function useFilterSearchFilters(): FilterSearchFiltersContextValue {
  const context = React.useContext(FilterSearchFiltersContext);
  if (context === null) {
    throw new Error(
      'useFilterSearchFilters must be used within a <FilterSearchFilters> popover.'
    );
  }
  return context;
}

export interface FilterSearchFiltersProps extends Omit<
  React.ComponentPropsWithoutRef<'button'>,
  'value' | 'onValueChange'
> {
  /** The applied filter values, keyed by an arbitrary consumer-chosen id. */
  value: Record<string, unknown>;
  /** Called when Apply is pressed, including when the draft is unchanged. */
  onValueChange: (next: Record<string, unknown>) => void;
  /** Called with the committed filters when Apply is pressed (fires alongside `onValueChange`). */
  onApply?: (filters: Record<string, unknown>) => void;
  /** Label for the filter trigger button. */
  label?: React.ReactNode;
  /** Label for the "Reset filters" action inside the popover. */
  resetFiltersLabel?: React.ReactNode;
  /** Label for the "Cancel" action inside the popover. */
  cancelLabel?: React.ReactNode;
  /** Label for the "Apply" action inside the popover. */
  applyLabel?: React.ReactNode;
  /**
   * Filter field children rendered inside the popover form. Plain children —
   * wire each field to the draft via `useFilterSearchFilters`. Group fields with
   * a `Separator` as a layout convention if desired.
   */
  children?: React.ReactNode;
  /** Additional classes merged onto the trigger button. */
  className?: string;
  /** Additional classes merged onto the popover content. */
  contentClassName?: string;
  /** Which side of the trigger to render the popover on. Defaults to `'bottom'`. */
  side?: React.ComponentProps<typeof PopoverContent>['side'];
  /** Alignment of the popover along the chosen side. Defaults to `'start'`. */
  align?: React.ComponentProps<typeof PopoverContent>['align'];
  /** Distance in px between the trigger and the popover. */
  sideOffset?: React.ComponentProps<typeof PopoverContent>['sideOffset'];
  /**
   * Portal container the popover mounts into. Defaults to the nearest
   * `PortalContainerProvider`, or `document.body` if none is set — see
   * `PopoverContent`'s `portalContainer` prop.
   */
  portalContainer?: React.ComponentProps<
    typeof PopoverContent
  >['portalContainer'];
  /**
   * Element/rect the popover is confined to when avoiding collisions. See
   * `PopoverContent`'s `collisionBoundary` prop for the default behavior
   * inside a constrained portal container.
   */
  collisionBoundary?: React.ComponentProps<
    typeof PopoverContent
  >['collisionBoundary'];
  /**
   * Which CSS `position` the popover uses. See `PopoverContent`'s
   * `positionMethod` prop for the default behavior inside a constrained
   * portal container.
   */
  positionMethod?: React.ComponentProps<
    typeof PopoverContent
  >['positionMethod'];
}

const FilterSearchFilters = React.forwardRef<
  HTMLButtonElement,
  FilterSearchFiltersProps
>(
  (
    {
      value,
      onValueChange,
      onApply,
      label = 'Filters',
      resetFiltersLabel = 'Reset filters',
      cancelLabel = 'Cancel',
      applyLabel = 'Apply',
      children,
      className,
      contentClassName,
      side,
      align = 'start',
      sideOffset,
      portalContainer,
      collisionBoundary,
      positionMethod,
      ...rest
    },
    ref
  ) => {
    const [open, setOpen] = React.useState(false);
    const [draft, setDraft] = React.useState<Record<string, unknown>>(value);

    const handleOpenChange = (nextOpen: boolean) => {
      // Snapshot the applied filters on open; revert the draft on any dismiss
      // (outside press / Escape) so an un-applied edit never leaks out.
      setDraft(value);
      setOpen(nextOpen);
    };

    const setFilter = React.useCallback((key: string, filterValue: unknown) => {
      setDraft((previous) => {
        if (filterValue === undefined) {
          if (!(key in previous)) return previous;
          const next = { ...previous };
          delete next[key];
          return next;
        }
        return { ...previous, [key]: filterValue };
      });
    }, []);

    const filterContext = React.useMemo<FilterSearchFiltersContextValue>(
      () => ({ filters: draft, setFilter }),
      [draft, setFilter]
    );

    const handleReset = () => setDraft({});

    const handleCancel = () => {
      setDraft(value);
      setOpen(false);
    };

    const handleApply = () => {
      onValueChange(draft);
      onApply?.(draft);
      setOpen(false);
    };

    const resetDisabled = Object.keys(draft).length === 0;

    return (
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger
          ref={ref}
          render={
            <Button
              variant="secondary"
              className={cn(
                'group data-[popup-open]:border-[var(--ui-button-secondary-container-border-color-active)] data-[popup-open]:bg-[var(--ui-button-secondary-container-color-active)] data-[popup-open]:text-[var(--ui-button-secondary-label-color-active)]',
                className
              )}
              {...rest}
            />
          }
        >
          {label}
          <ChevronDownIcon
            size={16}
            className="transition-transform group-data-[popup-open]:rotate-180"
          />
        </PopoverTrigger>
        <PopoverContent
          side={side}
          align={align}
          sideOffset={sideOffset}
          portalContainer={portalContainer}
          collisionBoundary={collisionBoundary}
          positionMethod={positionMethod}
          className={cn('w-96 p-0', contentClassName)}
        >
          <form
            onSubmit={(event) => {
              event.preventDefault();
              handleApply();
            }}
          >
            <div className="flex max-h-80 flex-col gap-4 overflow-y-auto p-4">
              <FilterSearchFiltersContext.Provider value={filterContext}>
                <FieldPopupShadowContext.Provider value="shadow-[var(--ui-shadow-md)]">
                  {children}
                </FieldPopupShadowContext.Provider>
              </FilterSearchFiltersContext.Provider>
            </div>
            <div className="flex items-center gap-2 border-t border-border p-4">
              <Button
                type="button"
                variant="ghost"
                disabled={resetDisabled}
                onClick={handleReset}
              >
                {resetFiltersLabel}
              </Button>
              <div className="ms-auto flex items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleCancel}
                >
                  {cancelLabel}
                </Button>
                <Button type="submit" variant="default">
                  {applyLabel}
                </Button>
              </div>
            </div>
          </form>
        </PopoverContent>
      </Popover>
    );
  }
);
FilterSearchFilters.displayName = 'FilterSearchFilters';

function formatFilterObject(value: object): string {
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return '[object Object]';
  }
}

function defaultFilterChipLabel(key: string, value: unknown): string {
  const text = Array.isArray(value)
    ? value.map((entry) => String(entry)).join(', ')
    : typeof value === 'object' && value !== null
      ? formatFilterObject(value)
      : String(value);
  return `${key}: ${text}`;
}

function defaultFilterValueRemoveLabel(
  key: string,
  value: unknown,
  chipLabel: React.ReactNode
): string {
  const text =
    typeof chipLabel === 'string' && chipLabel.trim()
      ? chipLabel
      : defaultFilterChipLabel(key, value);
  return `Remove ${text}`;
}

export interface FilterSearchAppliedFiltersProps extends Omit<
  FilterChipsProps,
  'children'
> {
  /** The currently applied filter values, keyed by an arbitrary consumer-chosen id. */
  filters: Record<string, unknown>;
  /** Called with the remaining filters when a chip is removed or "Reset filters" clears all. */
  onValueChange: (next: Record<string, unknown>) => void;
  /** Render one chip per array entry for these field keys. Other fields stay grouped. */
  splitFilterKeys?: readonly string[];
  /** Format a chip from the field key and its whole value or an individual split value. */
  getFilterChipLabel?: (key: string, value: unknown) => React.ReactNode;
  /** Format a grouped chip's remove-button label. Defaults to `"Remove <key> filter"`. */
  getRemoveFilterLabel?: (key: string) => string;
  /** Format a split chip's remove-button label. Defaults to `"Remove <chip label>"` for text labels. */
  getRemoveFilterValueLabel?: (key: string, value: unknown) => string;
  /** Label for the "Reset filters" action. */
  resetFiltersLabel?: React.ReactNode;
}

interface AppliedFilterChip {
  field: string;
  value: unknown;
  selection?: { values: readonly unknown[]; index: number };
}

/**
 * Renders removable chips for applied fields or their selected values, plus
 * a "Reset filters" action that clears all filters immediately.
 */
const FilterSearchAppliedFilters = React.forwardRef<
  HTMLDivElement,
  FilterSearchAppliedFiltersProps
>(
  (
    {
      className,
      filters,
      onValueChange,
      splitFilterKeys,
      getFilterChipLabel = defaultFilterChipLabel,
      getRemoveFilterLabel = (key) => `Remove ${key} filter`,
      getRemoveFilterValueLabel,
      resetFiltersLabel = 'Reset filters',
      ...props
    },
    ref
  ) => {
    const listRef = React.useRef<HTMLDivElement>(null);
    const chips = Object.entries(filters).flatMap<AppliedFilterChip>(
      ([field, value]) => {
        if (!splitFilterKeys?.includes(field) || !Array.isArray(value)) {
          return [{ field, value }];
        }
        // Match chip keys to the positions in the compact array emitted on removal.
        const values: unknown[] = value.filter(() => true);
        return values.map((entry, index) => ({
          field,
          value: entry,
          selection: { values, index },
        }));
      }
    );
    if (chips.length === 0) return null;

    const handleRemove = (
      { field, selection }: AppliedFilterChip,
      chipIndex: number
    ) => {
      const next = { ...filters };
      const remaining = selection?.values.filter(
        (_, index) => index !== selection.index
      );
      if (remaining?.length) {
        next[field] = remaining;
      } else {
        delete next[field];
      }

      // Split chips are keyed by position, so a following value in the same
      // field takes over the focused button. The last position is unmounted.
      if (selection && chips[chipIndex + 1]?.field !== field) {
        const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>(
          '[data-filter-chip] > button'
        );
        if (buttons?.[chipIndex]?.matches(':focus')) {
          (buttons[chipIndex + 1] ?? buttons[chipIndex - 1])?.focus();
        }
      }
      onValueChange(next);
    };

    return (
      <FilterChips ref={ref} className={className} {...props}>
        <FilterChipsList ref={listRef}>
          {chips.map((chip, chipIndex) => {
            const label = getFilterChipLabel(chip.field, chip.value);
            const removeLabel = chip.selection
              ? (getRemoveFilterValueLabel?.(chip.field, chip.value) ??
                defaultFilterValueRemoveLabel(chip.field, chip.value, label))
              : getRemoveFilterLabel(chip.field);
            return (
              <Chip
                key={JSON.stringify([chip.field, chip.selection?.index])}
                data-filter-chip=""
                variant="removable"
                onRemove={() => handleRemove(chip, chipIndex)}
                removeLabel={removeLabel}
              >
                {label}
              </Chip>
            );
          })}
          <FilterChipsReset onClick={() => onValueChange({})}>
            {resetFiltersLabel}
          </FilterChipsReset>
        </FilterChipsList>
      </FilterChips>
    );
  }
);
FilterSearchAppliedFilters.displayName = 'FilterSearchAppliedFilters';

export {
  FilterSearch,
  FilterSearchActions,
  FilterSearchFilters,
  FilterSearchAppliedFilters,
};
