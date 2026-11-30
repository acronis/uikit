import { useState } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Popover as PopoverPrimitive } from '@base-ui/react/popover';

import {
  FilterSearch,
  FilterSearchActions,
  FilterSearchAppliedFilters,
  FilterSearchFilters,
  useFilterSearchFilters,
} from '../filter-search';
import {
  DateRangePicker,
  type DateRange,
} from '../../date-range-picker/date-range-picker';
import {
  InputSelect,
  InputSelectContent,
  InputSelectItem,
  InputSelectTrigger,
} from '../../input-select';
import { PortalContainerProvider } from '@/lib/portal-container';

const positionerSpy = vi.spyOn(
  PopoverPrimitive.Positioner as unknown as {
    render: (...args: unknown[]) => unknown;
  },
  'render'
);

// The spy is created once at module scope, so its call history accumulates
// across tests unless cleared — otherwise a `toHaveBeenCalledWith` assertion
// can pass on a call made by an earlier test, not the one under test.
beforeEach(() => {
  positionerSpy.mockClear();
});

describe('FilterSearch', () => {
  it('renders a div with default flex layout', () => {
    render(<FilterSearch data-testid="root" />);
    const el = screen.getByTestId('root');
    expect(el.tagName).toBe('DIV');
    expect(el.className).toContain('flex');
    expect(el.className).toContain('gap-4');
  });

  it('forwards ref', () => {
    const ref = { current: null } as React.RefObject<HTMLDivElement | null>;
    render(<FilterSearch ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it('merges custom className', () => {
    render(<FilterSearch data-testid="root" className="my-class" />);
    const el = screen.getByTestId('root');
    expect(el.className).toContain('my-class');
  });

  it('renders children', () => {
    render(
      <FilterSearch>
        <span>child</span>
      </FilterSearch>
    );
    expect(screen.getByText('child')).toBeInTheDocument();
  });

  it('spreads native HTML attributes', () => {
    render(<FilterSearch data-testid="root" aria-label="Table toolbar" />);
    expect(screen.getByTestId('root')).toHaveAttribute(
      'aria-label',
      'Table toolbar'
    );
  });
});

describe('FilterSearchActions', () => {
  it('renders a div with flex-1 and right-aligned layout', () => {
    render(<FilterSearchActions data-testid="actions" />);
    const el = screen.getByTestId('actions');
    expect(el.tagName).toBe('DIV');
    expect(el.className).toContain('flex-1');
    expect(el.className).toContain('justify-end');
  });

  it('forwards ref', () => {
    const ref = { current: null } as React.RefObject<HTMLDivElement | null>;
    render(<FilterSearchActions ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it('renders action children', () => {
    render(
      <FilterSearchActions>
        <button>Action</button>
      </FilterSearchActions>
    );
    expect(screen.getByText('Action')).toBeInTheDocument();
  });
});

describe('FilterSearch composition', () => {
  it('renders a full toolbar layout', () => {
    render(
      <FilterSearch data-testid="toolbar">
        <input placeholder="Search" aria-label="Search" />
        <button>Table filters</button>
        <FilterSearchActions>
          <button>Export</button>
        </FilterSearchActions>
      </FilterSearch>
    );
    const toolbar = screen.getByTestId('toolbar');
    expect(toolbar.children).toHaveLength(3);
    expect(screen.getByPlaceholderText('Search')).toBeInTheDocument();
    expect(screen.getByText('Table filters')).toBeInTheDocument();
    expect(screen.getByText('Export')).toBeInTheDocument();
  });
});

// A field child wired to the draft via the context hook, exactly as a consumer
// would wire a real field (InputSelect, Search, …) inside the popover.
function StatusField() {
  const { filters, setFilter } = useFilterSearchFilters();
  return (
    <div>
      <span data-testid="draft-status">{String(filters.status ?? '')}</span>
      <button type="button" onClick={() => setFilter('status', 'active')}>
        Set status
      </button>
      <button type="button" onClick={() => setFilter('status', undefined)}>
        Clear status
      </button>
    </div>
  );
}

function FiltersHarness({
  initial,
  onValueChange,
  onApply,
}: {
  initial?: Record<string, unknown>;
  onValueChange?: (next: Record<string, unknown>) => void;
  onApply?: (filters: Record<string, unknown>) => void;
}) {
  const [value, setValue] = useState<Record<string, unknown>>(initial ?? {});
  return (
    <FilterSearchFilters
      value={value}
      onValueChange={(next) => {
        setValue(next);
        onValueChange?.(next);
      }}
      onApply={onApply}
    >
      <StatusField />
    </FilterSearchFilters>
  );
}

describe('FilterSearchFilters', () => {
  it('renders the filter trigger', () => {
    render(<FiltersHarness />);
    expect(screen.getByRole('button', { name: 'Filters' })).toBeInTheDocument();
  });

  it('forwards passthrough props like data-testid to the trigger button', () => {
    render(
      <FilterSearchFilters
        value={{}}
        onValueChange={() => {}}
        data-testid="filters-trigger"
      />
    );
    expect(screen.getByTestId('filters-trigger')).toBe(
      screen.getByRole('button', { name: 'Filters' })
    );
  });

  it('opens the popover from the trigger', async () => {
    const user = userEvent.setup();
    render(<FiltersHarness />);
    expect(screen.queryByText('Set status')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Filters' }));
    expect(screen.getByText('Set status')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Apply' })).toBeInTheDocument();
  });

  it('applies the drafted filters on Apply', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onApply = vi.fn();
    render(<FiltersHarness onValueChange={onValueChange} onApply={onApply} />);

    await user.click(screen.getByRole('button', { name: 'Filters' }));
    await user.click(screen.getByRole('button', { name: 'Set status' }));
    expect(screen.getByTestId('draft-status')).toHaveTextContent('active');

    await user.click(screen.getByRole('button', { name: 'Apply' }));
    expect(onValueChange).toHaveBeenCalledWith({ status: 'active' });
    expect(onApply).toHaveBeenCalledWith({ status: 'active' });
    expect(screen.queryByText('Set status')).not.toBeInTheDocument();
  });

  it('deletes the draft key instead of committing undefined', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <FiltersHarness
        initial={{ status: 'active' }}
        onValueChange={onValueChange}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Filters' }));
    await user.click(screen.getByRole('button', { name: 'Clear status' }));
    expect(screen.getByTestId('draft-status')).toHaveTextContent('');

    await user.click(screen.getByRole('button', { name: 'Apply' }));
    expect(onValueChange).toHaveBeenCalledWith({});
  });

  it('reverts the draft on Cancel without applying', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<FiltersHarness onValueChange={onValueChange} />);

    await user.click(screen.getByRole('button', { name: 'Filters' }));
    await user.click(screen.getByRole('button', { name: 'Set status' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onValueChange).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Filters' }));
    expect(screen.getByTestId('draft-status')).toHaveTextContent('');
  });

  it('reverts the draft on Escape without applying', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<FiltersHarness onValueChange={onValueChange} />);

    await user.click(screen.getByRole('button', { name: 'Filters' }));
    await user.click(screen.getByRole('button', { name: 'Set status' }));
    await user.keyboard('{Escape}');
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.queryByText('Set status')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Filters' }));
    expect(screen.getByTestId('draft-status')).toHaveTextContent('');
  });

  it('reverts the draft on an outside press without applying', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<FiltersHarness onValueChange={onValueChange} />);

    await user.click(screen.getByRole('button', { name: 'Filters' }));
    await user.click(screen.getByRole('button', { name: 'Set status' }));
    await user.click(document.body);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.queryByText('Set status')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Filters' }));
    expect(screen.getByTestId('draft-status')).toHaveTextContent('');
  });

  it('disables Reset filters when nothing is drafted and clears when pressed', async () => {
    const user = userEvent.setup();
    render(<FiltersHarness initial={{ status: 'active' }} />);

    await user.click(screen.getByRole('button', { name: 'Filters' }));
    const reset = screen.getByRole('button', { name: 'Reset filters' });
    expect(reset).toBeEnabled();
    await user.click(reset);
    expect(screen.getByTestId('draft-status')).toHaveTextContent('');
  });

  it.each([{}, { status: 'active' }])(
    'applies %j without editing the draft',
    async (initial) => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const onApply = vi.fn();
      render(
        <FiltersHarness
          initial={initial}
          onValueChange={onValueChange}
          onApply={onApply}
        />
      );

      const trigger = screen.getByRole('button', { name: 'Filters' });
      await user.click(trigger);
      const apply = screen.getByRole('button', { name: 'Apply' });
      expect(apply).toBeEnabled();
      await user.click(apply);

      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(initial);
      expect(onApply).toHaveBeenCalledExactlyOnceWith(initial);
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    }
  );

  it.each([false, true])(
    'uses the kit shadow on a field dropdown (isPopoverStyled: %s)',
    async (isPopoverStyled) => {
      const user = userEvent.setup();
      render(
        <FilterSearchFilters value={{}} onValueChange={vi.fn()}>
          <InputSelect items={{ active: 'Active' }}>
            <InputSelectTrigger aria-label="Status">
              Choose status
            </InputSelectTrigger>
            <InputSelectContent isPopoverStyled={isPopoverStyled}>
              <InputSelectItem value="active">Active</InputSelectItem>
            </InputSelectContent>
          </InputSelect>
        </FilterSearchFilters>
      );

      await user.click(screen.getByRole('button', { name: 'Filters' }));
      await user.click(screen.getByRole('combobox', { name: 'Status' }));
      expect(screen.getByRole('listbox')).toHaveClass(
        'shadow-[var(--ui-shadow-md)]'
      );
    }
  );

  it('overrides the footer action labels', async () => {
    const user = userEvent.setup();
    render(
      <FilterSearchFilters
        value={{}}
        onValueChange={() => {}}
        resetFiltersLabel="Effacer"
        cancelLabel="Annuler"
        applyLabel="Appliquer"
      />
    );

    await user.click(screen.getByRole('button', { name: 'Filters' }));
    expect(screen.getByRole('button', { name: 'Effacer' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Annuler' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Appliquer' })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Reset filters' })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Cancel' })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Apply' })
    ).not.toBeInTheDocument();
  });
});

describe('FilterSearchFilters popover configuration', () => {
  it('mounts the popover inside a constrained PortalContainerProvider container', async () => {
    const user = userEvent.setup();
    const container = document.createElement('div');
    container.setAttribute('data-testid', 'constrained-mount');
    // Simulate a small/offset MFE host container, the reproduction shape for
    // PLTFRM-92756.
    container.style.position = 'absolute';
    container.style.width = '200px';
    container.style.height = '100px';
    document.body.appendChild(container);

    render(
      <PortalContainerProvider container={container}>
        <FilterSearchFilters value={{}} onValueChange={() => {}}>
          <span>Field</span>
        </FilterSearchFilters>
      </PortalContainerProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Filters' }));
    expect(container.textContent).toContain('Field');

    // PLTFRM-92756: an 'absolute'-positioned popup shares its constrained
    // portal container's containing block and gets clipped at the
    // container's own edge. The fix defaults to 'fixed' whenever a custom
    // portal container is resolved, so it escapes the constraint.
    const positioner = screen.getByText('Field').closest('form')
      ?.parentElement?.parentElement;
    expect(positioner).toHaveStyle({ position: 'fixed' });
    expect(positionerSpy).toHaveBeenCalledWith(
      expect.objectContaining({ positionMethod: 'fixed' }),
      null
    );

    document.body.removeChild(container);
  });

  it('lets an explicit portalContainer prop override the context container', async () => {
    const user = userEvent.setup();
    const contextContainer = document.createElement('div');
    document.body.appendChild(contextContainer);
    const propContainer = document.createElement('div');
    document.body.appendChild(propContainer);

    render(
      <PortalContainerProvider container={contextContainer}>
        <FilterSearchFilters
          value={{}}
          onValueChange={() => {}}
          portalContainer={propContainer}
        >
          <span>Field</span>
        </FilterSearchFilters>
      </PortalContainerProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Filters' }));
    expect(propContainer.textContent).toContain('Field');
    expect(contextContainer.textContent).not.toContain('Field');

    document.body.removeChild(contextContainer);
    document.body.removeChild(propContainer);
  });

  it('accepts side, align, sideOffset, collisionBoundary, positionMethod, and contentClassName overrides', async () => {
    const user = userEvent.setup();
    const boundary = document.createElement('div');
    document.body.appendChild(boundary);

    render(
      <FilterSearchFilters
        value={{}}
        onValueChange={() => {}}
        side="top"
        align="end"
        sideOffset={12}
        collisionBoundary={boundary}
        positionMethod="fixed"
        contentClassName="my-popover-class"
      >
        <span>Field</span>
      </FilterSearchFilters>
    );

    await user.click(screen.getByRole('button', { name: 'Filters' }));
    expect(
      screen.getByText('Field').closest('.my-popover-class')
    ).not.toBeNull();
    expect(positionerSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        side: 'top',
        align: 'end',
        sideOffset: 12,
        collisionBoundary: boundary,
        positionMethod: 'fixed',
      }),
      null
    );

    document.body.removeChild(boundary);
  });
});

// A DateRangePicker wired as a filter field inside FilterSearchFilters — the
// real-world composition that produces a popover-over-popover: the Filters popup
// is open, and opening the date-range calendar stacks a second Popover on top.
function DateRangeField() {
  const { filters, setFilter } = useFilterSearchFilters();
  return (
    <DateRangePicker
      label="Period"
      placeholder="Select a range"
      value={(filters.period as DateRange | undefined) ?? {}}
      onValueChange={(range) =>
        setFilter('period', range.from ? range : undefined)
      }
    />
  );
}

function NestedPopoverHarness() {
  const [value, setValue] = useState<Record<string, unknown>>({});
  return (
    <FilterSearchFilters value={value} onValueChange={setValue}>
      <DateRangeField />
    </FilterSearchFilters>
  );
}

// Open the outer Filters popup, then the inner DateRangePicker calendar.
async function openBothPopovers(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Filters' }));
  await user.click(screen.getByRole('button', { name: 'Period' }));
}

// The outer popup is identified by its "Reset filters" button (unique to
// FilterSearchFilters); the inner popup by its calendar grids (unique to
// DateRangePicker's CalendarPanel). Both popups render "Cancel"/"Apply" buttons
// (CalendarPanel's own footer mirrors the outer's), so those labels are never
// queried unscoped while both are open.
const outerOpen = () =>
  screen.queryByRole('button', { name: 'Reset filters' }) !== null;
const innerOpen = () => screen.queryAllByRole('grid').length > 0;

describe('FilterSearchFilters nested popover (DateRangePicker field)', () => {
  it('keeps the outer Filters popup open while the inner calendar is open', async () => {
    const user = userEvent.setup();
    render(<NestedPopoverHarness />);

    await user.click(screen.getByRole('button', { name: 'Filters' }));
    expect(outerOpen()).toBe(true);
    expect(innerOpen()).toBe(false);

    await user.click(screen.getByRole('button', { name: 'Period' }));
    // The outer popup stays mounted/visible once the inner one opens on top.
    expect(outerOpen()).toBe(true);
    expect(innerOpen()).toBe(true);
    const grids = screen.getAllByRole('grid');
    expect(grids).toHaveLength(2);
    expect(grids[0].closest('[data-slot="calendar-panel"]')).toHaveClass(
      'shadow-[var(--ui-shadow-md)]'
    );
  });

  it('paints the inner calendar on top of the outer popup (later in document order at equal z-index)', async () => {
    const user = userEvent.setup();
    render(<NestedPopoverHarness />);
    await openBothPopovers(user);

    // Both popups portal to document.body appended in open order; the inner
    // (opened second) is a later sibling, so at equal z-index it paints above.
    const outerMarker = screen.getByRole('button', { name: 'Reset filters' });
    const innerMarker = screen.getAllByRole('grid')[0];
    expect(
      outerMarker.compareDocumentPosition(innerMarker) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it('closes only the inner calendar on the first Escape and returns focus to its trigger', async () => {
    const user = userEvent.setup();
    render(<NestedPopoverHarness />);
    await openBothPopovers(user);

    await user.keyboard('{Escape}');
    // Inner closed, outer still open.
    expect(innerOpen()).toBe(false);
    expect(outerOpen()).toBe(true);
    // Focus returns to the DateRangePicker trigger inside the outer popup.
    expect(screen.getByRole('button', { name: 'Period' })).toHaveFocus();

    // A second Escape closes the outer popup.
    await user.keyboard('{Escape}');
    expect(outerOpen()).toBe(false);
  });

  it('does not dismiss the outer popup when a day is clicked in the inner calendar', async () => {
    const user = userEvent.setup();
    render(<NestedPopoverHarness />);
    await openBothPopovers(user);

    await user.click(screen.getAllByText('15')[0]);
    // Clicking calendar content is not an outside press for either popup.
    expect(innerOpen()).toBe(true);
    expect(outerOpen()).toBe(true);
  });

  it('does not dismiss the outer popup when the inner Apply is pressed', async () => {
    const user = userEvent.setup();
    render(<NestedPopoverHarness />);
    await openBothPopovers(user);

    const calendar = screen
      .getAllByRole('grid')[0]
      .closest<HTMLElement>('[role="dialog"]')!;
    await user.click(within(calendar).getAllByText('15')[0]);
    await user.click(within(calendar).getByRole('button', { name: 'Apply' }));

    expect(innerOpen()).toBe(false);
    expect(outerOpen()).toBe(true);
  });

  it('closes the inner calendar on an outside press', async () => {
    const user = userEvent.setup();
    render(<NestedPopoverHarness />);
    await openBothPopovers(user);

    await user.click(document.body);
    expect(innerOpen()).toBe(false);
  });
});

describe('FilterSearchAppliedFilters', () => {
  it('renders nothing when there are no applied filters', () => {
    render(
      <FilterSearchAppliedFilters
        data-testid="applied"
        filters={{}}
        onValueChange={() => {}}
      />
    );
    expect(screen.queryByTestId('applied')).not.toBeInTheDocument();
  });

  it('renders one removable chip per applied filter plus a Reset filters action', () => {
    render(
      <FilterSearchAppliedFilters
        filters={{ status: 'active', type: 'server' }}
        onValueChange={() => {}}
      />
    );
    expect(screen.getByText('status: active')).toBeInTheDocument();
    expect(screen.getByText('type: server')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Reset filters' })
    ).toBeInTheDocument();
  });

  it('removes a single filter when its chip is removed', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <FilterSearchAppliedFilters
        filters={{ status: 'active', type: 'server' }}
        onValueChange={onValueChange}
      />
    );

    await user.click(
      screen.getByRole('button', { name: 'Remove status filter' })
    );
    expect(onValueChange).toHaveBeenCalledWith({ type: 'server' });
  });

  it('clears all filters when Reset filters is pressed', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <FilterSearchAppliedFilters
        filters={{ status: 'active', type: 'server' }}
        onValueChange={onValueChange}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Reset filters' }));
    expect(onValueChange).toHaveBeenCalledWith({});
  });

  it('overrides the remove-filter chip label', () => {
    render(
      <FilterSearchAppliedFilters
        filters={{ status: 'active' }}
        onValueChange={() => {}}
        getRemoveFilterLabel={(key) => `Clear ${key}`}
      />
    );
    expect(
      screen.getByRole('button', { name: 'Clear status' })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Remove status filter' })
    ).not.toBeInTheDocument();
  });

  it('overrides the Reset filters label', () => {
    render(
      <FilterSearchAppliedFilters
        filters={{ status: 'active' }}
        onValueChange={() => {}}
        resetFiltersLabel="Effacer"
      />
    );
    expect(screen.getByRole('button', { name: 'Effacer' })).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Reset filters' })
    ).not.toBeInTheDocument();
  });

  it('formats an object filter value as JSON instead of [object Object]', () => {
    render(
      <FilterSearchAppliedFilters
        filters={{ range: { min: 1, max: 10 } }}
        onValueChange={() => {}}
      />
    );
    expect(screen.getByText('range: {"min":1,"max":10}')).toBeInTheDocument();
  });

  it('formats an array filter value as a comma-separated list', () => {
    render(
      <FilterSearchAppliedFilters
        filters={{ status: ['active', 'pending'] }}
        onValueChange={() => {}}
      />
    );
    expect(screen.getByText('status: active, pending')).toBeInTheDocument();
  });

  it.each([
    { kind: 'dense', values: ['Partner', 'Folder'] },
    {
      kind: 'sparse',
      values: new Array<string>(1).concat('Partner', 'Folder'),
    },
  ])('keeps focus when removing from a $kind array', async ({ values }) => {
    const user = userEvent.setup();
    const selections = Object.freeze(values);
    const onValueChange = vi.fn();

    function Example() {
      const [filters, setFilters] = useState<Record<string, unknown>>({
        Type: selections,
        Status: 'Active',
      });
      return (
        <FilterSearchAppliedFilters
          filters={filters}
          splitFilterKeys={['Type']}
          onValueChange={(next) => {
            onValueChange(next);
            setFilters(next);
          }}
        />
      );
    }

    render(<Example />);
    expect(screen.getByText('Type: Partner')).toBeInTheDocument();
    expect(screen.getByText('Type: Folder')).toBeInTheDocument();

    await user.tab();
    expect(
      screen.getByRole('button', { name: 'Remove Type: Partner' })
    ).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith({
      Type: ['Folder'],
      Status: 'Active',
    });
    expect(screen.queryByText('Type: Partner')).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Remove Type: Folder' })
    ).toHaveFocus();

    await user.keyboard(' ');
    expect(onValueChange).toHaveBeenLastCalledWith({ Status: 'Active' });
    expect(
      screen.getByRole('button', { name: 'Remove Status filter' })
    ).toHaveFocus();
  });

  it('focuses the previous chip when the last split chip in the row is removed', async () => {
    const user = userEvent.setup();

    function Example() {
      const [filters, setFilters] = useState<Record<string, unknown>>({
        Type: ['Partner', 'Folder'],
      });
      return (
        <FilterSearchAppliedFilters
          filters={filters}
          splitFilterKeys={['Type']}
          onValueChange={setFilters}
        />
      );
    }

    render(<Example />);
    screen.getByRole('button', { name: 'Remove Type: Folder' }).focus();
    await user.keyboard('{Enter}');

    expect(
      screen.getByRole('button', { name: 'Remove Type: Partner' })
    ).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('group')).not.toBeInTheDocument();
  });

  it('ignores empty split arrays when deciding whether to render the row', () => {
    render(
      <FilterSearchAppliedFilters
        filters={{ type: [] }}
        splitFilterKeys={['type']}
        onValueChange={() => {}}
      />
    );

    expect(screen.queryByRole('group')).not.toBeInTheDocument();
  });

  it('uses visible text to name split remove buttons for non-JSON values', () => {
    const folder = { label: 'Folder' };
    Object.assign(folder, { parent: folder });

    render(
      <FilterSearchAppliedFilters
        filters={{ Type: [{ id: 1n, label: 'Partner' }, folder] }}
        splitFilterKeys={['Type']}
        onValueChange={() => {}}
        getFilterChipLabel={(_, value) => (value as { label: string }).label}
      />
    );

    expect(
      screen.getByRole('button', { name: 'Remove Partner' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Remove Folder' })
    ).toBeInTheDocument();
  });

  it('uses the object string when toJSON returns undefined', () => {
    const partner = {
      toJSON: () => undefined,
      toString: () => 'Partner',
    };

    render(
      <FilterSearchAppliedFilters
        filters={{ Type: [partner] }}
        splitFilterKeys={['Type']}
        onValueChange={() => {}}
      />
    );

    expect(screen.getByText('Type: Partner')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Remove Type: Partner' })
    ).toBeInTheDocument();
  });

  it('falls back to a readable label when a split object cannot be serialized', () => {
    render(
      <FilterSearchAppliedFilters
        filters={{ Type: [{ id: 1n }] }}
        splitFilterKeys={['Type']}
        onValueChange={() => {}}
      />
    );

    expect(screen.getByText('Type: [object Object]')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Remove Type: [object Object]' })
    ).toBeInTheDocument();
  });

  it('uses a safe remove label for a rich chip label and non-JSON value', () => {
    render(
      <FilterSearchAppliedFilters
        filters={{ Type: [{ id: 1n }] }}
        splitFilterKeys={['Type']}
        onValueChange={() => {}}
        getFilterChipLabel={() => <strong>Partner</strong>}
      />
    );

    expect(screen.getByText('Partner')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Remove Type: [object Object]' })
    ).toBeInTheDocument();
  });

  it('formats split values and grouped fields separately and resets both', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const modes = ['trial', 'production'];
    render(
      <FilterSearchAppliedFilters
        filters={{
          type: ['partner', 'folder'],
          mode: modes,
          status: 'active',
          empty: [],
        }}
        splitFilterKeys={['type', 'status', 'empty']}
        onValueChange={onValueChange}
        getFilterChipLabel={(key, value) => `${key}: ${String(value)}`}
        getRemoveFilterLabel={(key) => `Effacer ${key}`}
        getRemoveFilterValueLabel={(key, value) =>
          `Effacer ${String(value)} de ${key}`
        }
        resetFiltersLabel="Tout effacer"
      />
    );

    expect(screen.getByText('type: partner')).toBeInTheDocument();
    expect(screen.getByText('mode: trial,production')).toBeInTheDocument();
    expect(screen.queryByText('empty:')).not.toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: 'Effacer folder de type' })
    );
    expect(onValueChange).toHaveBeenLastCalledWith({
      type: ['partner'],
      mode: modes,
      status: 'active',
      empty: [],
    });
    await user.click(screen.getByRole('button', { name: 'Effacer status' }));
    expect(onValueChange).toHaveBeenLastCalledWith({
      type: ['partner', 'folder'],
      mode: modes,
      empty: [],
    });
    await user.click(screen.getByRole('button', { name: 'Tout effacer' }));
    expect(onValueChange).toHaveBeenLastCalledWith({});
  });

  it('removes one occurrence when selected values repeat', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <FilterSearchAppliedFilters
        filters={{ type: ['partner', 'folder', 'partner'] }}
        splitFilterKeys={['type']}
        onValueChange={onValueChange}
      />
    );

    const [, lastPartner] = screen.getAllByRole('button', {
      name: 'Remove type: partner',
    });
    await user.click(lastPartner);
    expect(onValueChange).toHaveBeenCalledWith({
      type: ['partner', 'folder'],
    });
  });

  it('supports a custom chip label formatter', () => {
    render(
      <FilterSearchAppliedFilters
        filters={{ status: 'active' }}
        onValueChange={() => {}}
        getFilterChipLabel={(key, value) => `${key.toUpperCase()}=${value}`}
      />
    );
    expect(screen.getByText('STATUS=active')).toBeInTheDocument();
  });
});
