import * as React from 'react';
import { useDirection } from '@base-ui/react/direction-provider';
import { Select as SelectPrimitive } from '@base-ui/react/select';
import {
  CheckIcon,
  CheckSmallIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CircleWarningIcon,
  InboxIcon,
  MagnifierIcon,
} from '@acronis-platform/icons-react/stroke-mono';

import { FieldPopupShadowContext } from '@/lib/field-popup-shadow';
import { cn } from '@/lib/utils';
import {
  usePortalContainer,
  usePortalContainerPositionMethod,
} from '@/lib/portal-container';
import { Tooltip, TooltipContent, TooltipTrigger } from '../tooltip';

// The next-gen select, themed by the dedicated `--ui-input-select-*` tier (global /
// normal / error / dropdown). It composes Base UI `Select` and adds the field
// furniture (label, required, description, error) and the dropdown machinery
// (in-dropdown search, sections/groups, single + multiple items, loading/empty/error
// status). The trigger box wires each state to its own token — idle / hover / open
// (`data-popup-open`) + focus ring / disabled — and switches to the error border +
// `--ui-focus-error` ring when `aria-invalid` is set. Selection mode (single vs
// multiple) flows from the `multiple` prop on the root via `InputSelectModeContext`:
// single items toggle the row background and show a trailing check; multiple items
// keep the row background and show a leading checkbox.

const InputSelectModeContext = React.createContext(false);
const InputSelectPortalContext =
  React.createContext<SelectPrimitive.Portal.Props['container']>(undefined);

interface InputSelectFilterContextValue {
  /** Current in-dropdown search query. */
  query: string;
  /** Update the search query. */
  setQuery: (query: string) => void;
}

const InputSelectFilterContext =
  React.createContext<InputSelectFilterContextValue | null>(null);

/**
 * Read the live in-dropdown search query (and its setter) from the nearest
 * `InputSelect`. Flat item lists filter themselves; use this for hierarchical
 * (tree) dropdowns that need to compute their own visibility.
 */
function useInputSelectFilter(): InputSelectFilterContextValue {
  const context = React.useContext(InputSelectFilterContext);
  if (!context) {
    throw new Error('useInputSelectFilter must be used within <InputSelect>.');
  }
  return context;
}

function InputSelect<Value, Multiple extends boolean | undefined = false>(
  props: SelectPrimitive.Root.Props<Value, Multiple>
) {
  const { onOpenChange } = props;
  const [query, setQuery] = React.useState('');
  const filter = React.useMemo(() => ({ query, setQuery }), [query]);

  // Reset the query when the popup closes so it reopens unfiltered, via two paths.
  // 1. `onOpenChange` — the only path in uncontrolled mode, where Base UI owns the
  //    open state and reports every real transition. A consumer that calls
  //    `eventDetails.cancel()` keeps the popup open (Base UI skips its own state
  //    update too), so the query must survive that.
  // 2. The `open` prop transitioning true -> false — needed in controlled mode,
  //    where a consumer can flip its own state directly (e.g. an external toggle
  //    button whose click handler runs after it cancelled Base UI's outside-press
  //    close) without `onOpenChange` ever firing for that transition. A cancelled
  //    close leaves `open` at `true`, so this path preserves the query too.
  const handleOpenChange = React.useCallback<
    NonNullable<SelectPrimitive.Root.Props<Value, Multiple>['onOpenChange']>
  >(
    (open, eventDetails) => {
      onOpenChange?.(open, eventDetails);
      if (!open && !eventDetails.isCanceled) {
        setQuery('');
      }
    },
    [onOpenChange]
  );

  const controlledOpen = props.open;
  const previousOpenRef = React.useRef(controlledOpen);
  React.useEffect(() => {
    if (previousOpenRef.current && controlledOpen === false) {
      setQuery('');
    }
    previousOpenRef.current = controlledOpen;
  }, [controlledOpen]);

  return (
    <InputSelectModeContext.Provider value={Boolean(props.multiple)}>
      <InputSelectFilterContext.Provider value={filter}>
        <SelectPrimitive.Root {...props} onOpenChange={handleOpenChange} />
      </InputSelectFilterContext.Provider>
    </InputSelectModeContext.Provider>
  );
}
InputSelect.displayName = 'InputSelect';

const InputSelectGroup = SelectPrimitive.Group;

/** Vertical field stack: label, trigger, description/error. */
const InputSelectField = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<'div'>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'flex min-w-[var(--ui-input-select-global-container-width-min)] flex-col gap-[var(--ui-input-select-global-container-gap)]',
      className
    )}
    {...props}
  />
));
InputSelectField.displayName = 'InputSelectField';

const InputSelectLabel = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label> & {
    /** Appends a required `*` after the label text. */
    required?: boolean;
  }
>(({ className, children, required, ...props }, ref) => (
  <SelectPrimitive.Label
    ref={ref}
    className={cn(
      'flex gap-[var(--ui-input-select-global-container-label-gap)] text-sm leading-4 text-[var(--ui-input-select-global-label-color-idle)] data-[disabled]:text-[var(--ui-input-select-global-label-color-disabled)]',
      className
    )}
    {...props}
  >
    {children}
    {required && (
      <span
        aria-hidden="true"
        className="text-[var(--ui-input-select-global-required-color)]"
      >
        *
      </span>
    )}
  </SelectPrimitive.Label>
));
InputSelectLabel.displayName = 'InputSelectLabel';

const InputSelectTrigger = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Trigger
    ref={ref}
    className={cn(
      'group flex h-[var(--ui-input-select-global-box-height)] w-full min-w-0 items-center gap-[var(--ui-input-select-global-box-gap)] rounded-[var(--ui-input-select-global-box-border-radius)] border bg-[var(--ui-input-select-global-box-color-idle)] border-[var(--ui-input-select-normal-box-border-color-idle)] px-[var(--ui-input-select-global-box-padding-x)] text-sm leading-6 text-[var(--ui-input-select-global-value-color-idle)] outline-none transition-colors',
      'not-data-[disabled]:hover:bg-[var(--ui-input-select-global-box-color-hover)] not-data-[disabled]:hover:border-[var(--ui-input-select-normal-box-border-color-hover)]',
      'focus-visible:border-[var(--ui-input-select-normal-box-border-color-hover)] focus-visible:ring-[3px] focus-visible:ring-[var(--ui-focus-primary)]',
      'data-[popup-open]:border-[var(--ui-input-select-normal-box-border-color-hover)] data-[popup-open]:ring-[3px] data-[popup-open]:ring-[var(--ui-focus-primary)]',
      'data-[disabled]:cursor-not-allowed data-[disabled]:border-[var(--ui-input-select-normal-box-border-color-disabled)] data-[disabled]:bg-[var(--ui-input-select-global-box-color-disabled)] data-[disabled]:text-[var(--ui-input-select-global-value-color-disabled)]',
      // Error treatment (driven by `aria-invalid`).
      'aria-invalid:border-[var(--ui-input-select-error-box-border-color-idle)] not-data-[disabled]:aria-invalid:hover:border-[var(--ui-input-select-error-box-border-color-hover)] aria-invalid:focus-visible:border-[var(--ui-input-select-error-box-border-color-hover)] aria-invalid:focus-visible:ring-[var(--ui-focus-error)] aria-invalid:data-[popup-open]:border-[var(--ui-input-select-error-box-border-color-hover)] aria-invalid:data-[popup-open]:ring-[var(--ui-focus-error)]',
      className
    )}
    {...props}
  >
    {children}
    <SelectPrimitive.Icon className="flex size-[var(--ui-input-select-global-icon-box-size)] shrink-0 items-center justify-center text-[var(--ui-input-select-normal-icon-expand-color-idle)] group-data-[disabled]:text-[var(--ui-input-select-normal-icon-expand-color-disabled)]">
      <ChevronDownIcon
        size={16}
        className="transition-transform group-data-[popup-open]:rotate-180"
      />
    </SelectPrimitive.Icon>
  </SelectPrimitive.Trigger>
));
InputSelectTrigger.displayName = 'InputSelectTrigger';

const InputSelectValue = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Value>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Value>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Value
    ref={ref}
    className={cn(
      'min-w-0 flex-1 truncate text-start text-[var(--ui-input-select-global-value-color-idle)] data-[placeholder]:text-[var(--ui-input-select-global-placeholder-color-idle)]',
      'group-data-[disabled]:!text-[var(--ui-input-select-global-value-color-disabled)] group-data-[disabled]:data-[placeholder]:!text-[var(--ui-input-select-global-placeholder-color-disabled)]',
      className
    )}
    {...props}
  />
));
InputSelectValue.displayName = 'InputSelectValue';

const InputSelectContent = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Popup>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Popup> & {
    sideOffset?: number;
    align?: SelectPrimitive.Positioner.Props['align'];
    side?: SelectPrimitive.Positioner.Props['side'];
    /**
     * Offset in px along the alignment axis (perpendicular to `side`). Defaults
     * to Base UI's own `0` when omitted — pass a value to nudge the dropdown
     * along the trigger's edge without changing its `align`.
     */
    alignOffset?: SelectPrimitive.Positioner.Props['alignOffset'];
    /**
     * Collision-avoidance strategy. Defaults to Base UI's own flip/shift
     * behavior, which may move the dropdown off the requested `side`/`align`
     * when it doesn't fit. Pass `{ side: 'none', fallbackAxisSide: 'none' }`
     * alongside an explicit `side`/`align` to lock the popup to that placement
     * with no auto-flip fallback (e.g. "always to the right, no matter what":
     * `side="right" sideOffset={20} collisionAvoidance={{ side: 'none',
     * fallbackAxisSide: 'none' }}`).
     */
    collisionAvoidance?: SelectPrimitive.Positioner.Props['collisionAvoidance'];
    /**
     * Element (or ref/getter) the popup positions itself against, overriding
     * the default of anchoring to `InputSelectTrigger`. Use when the visible
     * trigger isn't the element Base UI tracks internally — e.g. an external
     * button drives a hidden trigger, and the popup should align with the
     * button instead of the hidden trigger's layout position.
     */
    anchor?: SelectPrimitive.Positioner.Props['anchor'];
    /**
     * Container to portal the dropdown into. Defaults to the nearest
     * `PortalContainerProvider`, or `document.body` when there is none; pass an
     * element to scope the portal explicitly (e.g. a shadow root, so the popup
     * inherits styles defined there).
     */
    portalContainer?: SelectPrimitive.Portal.Props['container'];
    /**
     * Render the dropdown chrome like `PopoverContent` (`--ui-popover-container-*`
     * tokens and fade/zoom/slide enter-exit animation) instead of the default
     * `--ui-input-select-dropdown-container-*` tokens and `--ui-shadow-md`. A field
     * inside `FilterSearchFilters` uses the kit shadow in either style.
     * See `components/ui/popover/popover.tsx`.
     */
    isPopoverStyled?: boolean;
  }
>(
  (
    {
      className,
      children,
      sideOffset = 4,
      align = 'start',
      side = 'bottom',
      alignOffset,
      collisionAvoidance,
      anchor,
      portalContainer,
      isPopoverStyled = false,
      ...props
    },
    ref
  ) => {
    const ctxContainer = usePortalContainer();
    const resolvedContainer = portalContainer ?? ctxContainer;
    const positionMethod = usePortalContainerPositionMethod(resolvedContainer);
    const fieldShadow = React.useContext(FieldPopupShadowContext);

    return (
    <SelectPrimitive.Portal container={resolvedContainer}>
      <SelectPrimitive.Positioner
        sideOffset={sideOffset}
        align={align}
        side={side}
        alignOffset={alignOffset}
        collisionAvoidance={collisionAvoidance}
        anchor={anchor}
          positionMethod={positionMethod}
        alignItemWithTrigger={false}
        className="z-50 outline-none"
      >
        <SelectPrimitive.Popup
          ref={ref}
          className={cn(
            'w-[var(--anchor-width)] max-w-[var(--available-width)] max-h-[var(--available-height)] overflow-y-auto py-[var(--ui-input-select-dropdown-container-padding-y)] text-sm outline-none',
            // Keep the border/radius/background token references and the animation
            // classes below in sync with PopoverContent's container in popover.tsx —
            // Both styles share the select's anchor width, available space,
            // and default text color.
            isPopoverStyled
              ? [
                  'rounded-[var(--ui-popover-container-border-radius)] border-[length:var(--ui-popover-container-border-width)] border-solid border-[var(--ui-popover-container-border-color)] bg-[var(--ui-popover-container-color)]',
                  'duration-200 data-[open]:animate-in data-[closed]:animate-out data-[open]:fade-in-0 data-[closed]:fade-out-0 data-[open]:zoom-in-95 data-[closed]:zoom-out-95',
                  'data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2',
                ]
              : 'rounded-[var(--ui-input-select-dropdown-container-border-radius)] border border-[var(--ui-input-select-dropdown-container-border-color)] bg-[var(--ui-input-select-dropdown-container-color)]',
            fieldShadow ??
              (!isPopoverStyled &&
                'ui-input-select-popup-shadow shadow-(--input-select-popup-shadow)'),
            className
          )}
          {...props}
        >
          <InputSelectPortalContext.Provider value={resolvedContainer}>
            {children}
          </InputSelectPortalContext.Provider>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
    );
  }
);
InputSelectContent.displayName = 'InputSelectContent';

/**
 * In-dropdown search row (magnifier + input). By default it drives the
 * `InputSelect` filter context — flat `InputSelectItem`s filter themselves, and
 * tree dropdowns read the query via `useInputSelectFilter`. Pass `value`/`onChange`
 * to control the query externally.
 */
const InputSelectSearch = React.forwardRef<
  HTMLInputElement,
  React.ComponentPropsWithoutRef<'input'>
>(({ className, value, onChange, onKeyDown, ...props }, ref) => {
  const filter = React.useContext(InputSelectFilterContext);
  const setQuery = filter?.setQuery;
  const controlled = value !== undefined;

  // When the query is controlled externally, the consumer's `value` is the
  // source of truth for what's displayed, so keep the internal filter context
  // (what flat items match against) synced to it. A prop-driven value change —
  // a "clear" button resetting to '', a debounced/transformed value — doesn't
  // fire `onChange`, so driving the filter off raw DOM events alone would leave
  // `filter.query` stale and hide every item against a query the box no longer
  // shows. `setQuery` is a stable state setter, so this runs only when `value`
  // changes.
  React.useEffect(() => {
    if (controlled) {
      setQuery?.(String(value ?? ''));
    }
  }, [controlled, value, setQuery]);

  return (
    <div className="flex items-center gap-[var(--ui-input-select-dropdown-dropdown-search-gap)] px-[var(--ui-input-select-dropdown-dropdown-search-padding-x)] py-[var(--ui-input-select-dropdown-dropdown-search-padding-y)]">
      <MagnifierIcon
        size={16}
        className="shrink-0 text-[var(--ui-glyph-on-surface-primary)]"
      />
      <input
        ref={ref}
        type="search"
        value={value ?? filter?.query ?? ''}
        onChange={(event) => {
          onChange?.(event);
          // Uncontrolled: the input's value *is* the filter query, so write it
          // straight through. Controlled: the effect above syncs the filter to
          // the consumer's `value` once it re-renders, avoiding a flash of raw
          // typed text when the consumer debounces or transforms the value.
          if (!controlled) {
            filter?.setQuery(event.currentTarget.value);
          }
        }}
        // Base UI Select's typeahead would consume printable keys before they
        // reach this input, so stop those from bubbling — but let navigation and
        // selection keys (Arrow*/Home/End/Enter/Escape, all multi-char `key`
        // names) through so the user can move from the search box into the
        // filtered list and pick a result with the keyboard.
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.key.length === 1) {
            event.stopPropagation();
          }
        }}
        className={cn(
          'min-w-0 flex-1 border-0 bg-transparent p-0 text-sm leading-6 text-[var(--ui-input-select-dropdown-dropdown-search-label-color-value)] outline-none placeholder:text-[var(--ui-input-select-dropdown-dropdown-search-label-color-placeholder)] [&::-webkit-search-cancel-button]:appearance-none',
          className
        )}
        {...props}
      />
    </div>
  );
});
InputSelectSearch.displayName = 'InputSelectSearch';

/** A section (group) of items with an optional header. Divided by a top border. */
const InputSelectSection = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Group>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Group>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Group
    ref={ref}
    className={cn(
      'flex flex-col border-t border-[var(--ui-input-select-dropdown-section-container-border-color)] py-[var(--ui-input-select-dropdown-section-container-padding-y)] first:border-t-0',
      className
    )}
    {...props}
  />
));
InputSelectSection.displayName = 'InputSelectSection';

const InputSelectSectionLabel = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.GroupLabel>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.GroupLabel>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.GroupLabel
    ref={ref}
    className={cn(
      'px-[var(--ui-input-select-dropdown-section-container-header-padding-x)] py-[var(--ui-input-select-dropdown-section-container-header-padding-y)] text-sm font-semibold leading-6 text-[var(--ui-input-select-dropdown-section-label-group-color)]',
      className
    )}
    {...props}
  />
));
InputSelectSectionLabel.displayName = 'InputSelectSectionLabel';

/**
 * Width (px) of the leading nesting spacer for a 1-based tree `indent` level, per
 * the Figma "InputSelectDropdownTenants" spec: level 1 reserves 16 px (enough for a
 * single chevron) and each deeper level adds 24 px — 16 / 40 / 64 for levels 1–3.
 * The tenant icon therefore starts at the same x-position whether or not the row is
 * expandable, because the chevron lives right-aligned inside this reserved space.
 */
const NESTING_BASE = 16;
const NESTING_STEP = 24;
function nestingWidth(indent: number): number {
  return NESTING_BASE + (indent - 1) * NESTING_STEP;
}

function getClippedLabel(element: HTMLElement | null): string | null {
  if (!element || element.scrollWidth <= element.clientWidth + 1) return null;
  return element.innerText.trim() || null;
}

function InputSelectLabelTooltip({
  children,
  disabled,
  labelRef,
}: {
  children: React.ReactElement;
  disabled?: boolean;
  labelRef: React.RefObject<HTMLElement | null>;
}) {
  const portalContainer = React.useContext(InputSelectPortalContext);
  const direction = useDirection();
  const [text, setText] = React.useState<string | null>(null);
  const [side, setSide] = React.useState<'left' | 'right'>('right');
  const open = text !== null;

  React.useEffect(() => {
    const element = labelRef.current;
    if (!open || !element) return;

    // Keep an open tooltip in sync when the label changes or starts fitting.
    const update = () => setText(getClippedLabel(element));
    const resizeObserver = new ResizeObserver(update);
    const mutationObserver = new MutationObserver(update);
    resizeObserver.observe(element);
    mutationObserver.observe(element, {
      characterData: true,
      childList: true,
      subtree: true,
    });
    return () => {
      resizeObserver.disconnect();
      mutationObserver.disconnect();
    };
  }, [open, labelRef]);

  return (
    <Tooltip
      disabled={disabled}
      open={open}
      onOpenChange={(nextOpen, details) => {
        // The listbox still owns Escape while a row's tooltip is open.
        if (details.reason === 'escape-key') details.allowPropagation();
        if (!nextOpen) {
          setText(null);
          return;
        }

        const element = labelRef.current;
        const clippedLabel = getClippedLabel(element);
        if (!element || !clippedLabel) {
          details.cancel();
          return;
        }
        const rtl =
          direction === 'rtl' || getComputedStyle(element).direction === 'rtl';
        setSide(rtl ? 'left' : 'right');
        setText(clippedLabel);
      }}
    >
      <TooltipTrigger render={children} />
      <TooltipContent
        aria-hidden
        anchor={labelRef}
        portalContainer={portalContainer}
        side={side}
      >
        {text}
      </TooltipContent>
    </Tooltip>
  );
}

export interface InputSelectItemProps extends React.ComponentPropsWithoutRef<
  typeof SelectPrimitive.Item
> {
  /** Optional leading icon rendered before the label text. Colored by `--ui-input-select-dropdown-item-global-icon-tenant`. */
  icon?: React.ReactNode;
  /** Optional secondary text rendered below the option label. */
  description?: React.ReactNode;
  /** 1-based nesting level (0 / omitted = no indent). Levels 1–3 reserve 16 / 40 / 64 px. */
  indent?: number;
  /**
   * Text used to match the in-dropdown search query. Defaults to the string
   * `children`. When a query is active and this text doesn't match, the row hides
   * itself — unless `hidden` is passed explicitly (tree dropdowns compute their own
   * visibility). Rows stay mounted while hidden to keep Base UI's selection index
   * stable.
   */
  textValue?: string;
}

function getDescribedOptionAria(
  itemAria: React.AriaAttributes,
  renderAria: React.AriaAttributes | undefined,
  labelId: string,
  descriptionId: string
): React.AriaAttributes {
  const label = renderAria?.['aria-label'] ?? itemAria['aria-label'];
  const labelledBy =
    renderAria?.['aria-labelledby'] ?? itemAria['aria-labelledby'];
  const descriptions = [
    renderAria?.['aria-describedby'],
    itemAria['aria-describedby'],
    descriptionId,
  ]
    .join(' ')
    .trim()
    .split(/\s+/);

  return {
    'aria-label': label,
    'aria-labelledby':
      labelledBy?.trim() || (label?.trim() ? undefined : labelId),
    'aria-describedby': [...new Set(descriptions)].join(' '),
  };
}

const InputSelectItem = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Item>,
  InputSelectItemProps
>((itemProps, ref) => {
  const {
    className,
    children,
    icon,
    description,
    indent,
    textValue,
    hidden,
    render,
    ...props
  } = itemProps;
  const multiple = React.useContext(InputSelectModeContext);
  const filter = React.useContext(InputSelectFilterContext);
  const labelRef = React.useRef<HTMLDivElement>(null);
  const labelId = React.useId();
  const hasDescription =
    description != null &&
    description !== '' &&
    typeof description !== 'boolean';
  const descriptionId = hasDescription ? `${labelId}-description` : undefined;
  let itemRender = render;
  if (descriptionId) {
    // Base UI merges element props last and delegates callback rendering to the caller.
    // Set description ARIA after either renderer's own attributes are available.
    if (typeof render === 'function') {
      itemRender = (elementProps, state) => {
        const element = render(elementProps, state);
        return React.isValidElement<React.AriaAttributes>(element)
          ? React.cloneElement(
              element,
              getDescribedOptionAria(
                props,
                element.props,
                labelId,
                descriptionId
              )
            )
          : element;
      };
    } else if (React.isValidElement<React.AriaAttributes>(render)) {
      itemRender = React.cloneElement(
        render,
        getDescribedOptionAria(props, render.props, labelId, descriptionId)
      );
    }
  }
  const query = filter?.query.trim().toLowerCase() ?? '';
  const plainLabel = typeof children === 'string' ? children : undefined;
  const label = textValue ?? plainLabel;
  const autoHidden =
    query.length > 0 &&
    label !== undefined &&
    !label.toLowerCase().includes(query);

  const itemText = (
    <SelectPrimitive.ItemText
      ref={labelRef}
      id={hasDescription ? labelId : undefined}
      className={cn('truncate', !hasDescription && 'min-w-0 flex-1')}
    >
      {children}
    </SelectPrimitive.ItemText>
  );
  const item = (
    <SelectPrimitive.Item
      ref={ref}
      hidden={hidden ?? autoHidden}
      className={cn(
        'group/item relative flex cursor-default items-center gap-[var(--ui-input-select-dropdown-item-global-container-gap)] px-[var(--ui-input-select-dropdown-item-global-container-padding-x)] py-[var(--ui-input-select-dropdown-item-global-container-padding-y)] leading-6 text-[var(--ui-input-select-dropdown-item-global-label-color)] outline-none select-none',
        hasDescription && 'items-start',
        'bg-[var(--ui-input-select-dropdown-item-unselected-container-color-idle)] data-[highlighted]:bg-[var(--ui-input-select-dropdown-item-unselected-container-color-hover)]',
        // Single-select rows tint when selected; multiple-select rows keep the
        // unselected background (the leading checkbox carries the state).
        !multiple &&
          'data-[selected]:bg-[var(--ui-input-select-dropdown-item-selected-container-color-idle)] data-[selected]:data-[highlighted]:bg-[var(--ui-input-select-dropdown-item-selected-container-color-hover)]',
        'data-[disabled]:pointer-events-none data-[disabled]:bg-[var(--ui-input-select-dropdown-item-unselected-container-color-disabled)]',
        className
      )}
      {...props}
      {...(descriptionId && !render
        ? getDescribedOptionAria(props, undefined, labelId, descriptionId)
        : undefined)}
      render={itemRender}
    >
      {multiple && (
        <span
          aria-hidden="true"
          className={cn(
            'flex size-[var(--ui-checkbox-global-box-size)] shrink-0 items-center justify-center rounded-[var(--ui-checkbox-global-box-border-radius)] border-[length:var(--ui-checkbox-global-box-border-width)] border-[var(--ui-checkbox-unchecked-box-border-color-idle)] bg-[var(--ui-checkbox-unchecked-box-color-idle)] text-transparent group-data-[selected]/item:border-[var(--ui-checkbox-checked-box-border-color-idle)] group-data-[selected]/item:bg-[var(--ui-checkbox-checked-box-color-idle)] group-data-[selected]/item:text-[var(--ui-checkbox-checked-icon-color-idle)]',
            hasDescription && 'mt-[var(--ui-checkbox-global-box-margin-y)]'
          )}
        >
          <CheckSmallIcon size={16} />
        </span>
      )}
      {typeof indent === 'number' && indent > 0 && (
        <span
          aria-hidden="true"
          className="size-4 shrink-0"
          style={{ minWidth: nestingWidth(indent) }}
        />
      )}
      {icon && (
        <span
          className={cn(
            'flex shrink-0 items-center text-[var(--ui-input-select-dropdown-item-global-icon-tenant)]',
            hasDescription && 'min-h-6'
          )}
        >
          {icon}
        </span>
      )}
      {hasDescription ? (
        <div className="min-w-0 flex-1">
          {itemText}
          <div
            id={descriptionId}
            className="text-sm leading-6 wrap-anywhere whitespace-normal text-muted-foreground"
          >
            {description}
          </div>
        </div>
      ) : (
        itemText
      )}
      {!multiple && (
        <SelectPrimitive.ItemIndicator
          className={cn(
            'flex shrink-0 items-center text-[var(--ui-input-select-dropdown-item-global-icon-checked)]',
            hasDescription && 'min-h-6'
          )}
        >
          <CheckIcon size={16} />
        </SelectPrimitive.ItemIndicator>
      )}
    </SelectPrimitive.Item>
  );

  return (
    <InputSelectLabelTooltip
      disabled={props.disabled || (hidden ?? autoHidden)}
      labelRef={labelRef}
    >
      {item}
    </InputSelectLabelTooltip>
  );
});
InputSelectItem.displayName = 'InputSelectItem';

export interface InputSelectExpanderProps
  extends React.ComponentPropsWithoutRef<'button'> {
  /** Whether the group is currently expanded. */
  expanded: boolean;
  /** Called when the user clicks the row to toggle expand/collapse. */
  onToggle: () => void;
  /** Optional leading icon rendered after the chevron. */
  icon?: React.ReactNode;
  /** 1-based nesting level (0 / omitted = level 1). Levels 1–3 reserve 16 / 40 / 64 px; the chevron sits right-aligned inside. */
  indent?: number;
}

/**
 * A non-selectable row that acts as an expand/collapse toggle for a tree group.
 * Visually identical to `InputSelectItem` but is **not** a `SelectPrimitive.Item`,
 * so clicking it won't set the select value.
 *
 * When collapsing a group, keep its child `InputSelectItem`s mounted and toggle
 * their `hidden` prop rather than unmounting them: Base UI's Select tracks the
 * selection by list index, so removing the selected row from the DOM makes a
 * sibling inherit its index and render a phantom check. `hidden` rows keep the
 * indices stable and are skipped by keyboard navigation.
 */
const InputSelectExpander = React.forwardRef<
  HTMLButtonElement,
  InputSelectExpanderProps
>(
  (
    { className, children, expanded, onToggle, icon, indent, ...props },
    ref
  ) => {
    const labelRef = React.useRef<HTMLSpanElement>(null);
    const expander = (
      <button
        ref={ref}
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className={cn(
          'group/item relative flex w-full cursor-default items-center gap-[var(--ui-input-select-dropdown-item-global-container-gap)] px-[var(--ui-input-select-dropdown-item-global-container-padding-x)] py-[var(--ui-input-select-dropdown-item-global-container-padding-y)] text-start leading-6 text-[var(--ui-input-select-dropdown-item-global-label-color)] outline-none select-none',
          'bg-[var(--ui-input-select-dropdown-item-unselected-container-color-idle)] hover:bg-[var(--ui-input-select-dropdown-item-unselected-container-color-hover)]',
          className
        )}
        {...props}
      >
        <span
          aria-hidden="true"
          className="flex shrink-0 items-center justify-end text-[var(--ui-input-select-dropdown-item-global-icon-collapse)]"
          style={{
            minWidth:
              typeof indent === 'number' && indent > 0
                ? nestingWidth(indent)
                : NESTING_BASE,
          }}
        >
          {expanded ? (
            <ChevronDownIcon size={16} />
          ) : (
            <ChevronRightIcon size={16} />
          )}
        </span>
        {icon && (
          <span className="flex shrink-0 items-center text-[var(--ui-input-select-dropdown-item-global-icon-tenant)]">
            {icon}
          </span>
        )}
        <span ref={labelRef} className="min-w-0 flex-1 truncate">
          {children}
        </span>
      </button>
    );

    return (
      <InputSelectLabelTooltip
        disabled={props.disabled || props.hidden}
        labelRef={labelRef}
      >
        {expander}
      </InputSelectLabelTooltip>
    );
  }
);
InputSelectExpander.displayName = 'InputSelectExpander';

const InputSelectDescription = React.forwardRef<
  HTMLParagraphElement,
  React.ComponentPropsWithoutRef<'p'>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn(
      'text-xs leading-4 text-[var(--ui-input-select-normal-description-color-idle)]',
      className
    )}
    {...props}
  />
));
InputSelectDescription.displayName = 'InputSelectDescription';

const InputSelectError = React.forwardRef<
  HTMLParagraphElement,
  React.ComponentPropsWithoutRef<'p'>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn(
      'text-xs leading-4 text-[var(--ui-input-select-error-error-msg-color)]',
      className
    )}
    {...props}
  />
));
InputSelectError.displayName = 'InputSelectError';

export interface InputSelectStatusProps
  extends React.ComponentPropsWithoutRef<'div'> {
  /** Which status to show. Drives the leading icon. */
  variant: 'loading' | 'empty' | 'error';
  /** Optional trailing action (e.g. a "Try again" button) — shown for `error`. */
  action?: React.ReactNode;
}

/** Loading / empty / error status row shown instead of items inside the dropdown. */
const InputSelectStatus = React.forwardRef<HTMLDivElement, InputSelectStatusProps>(
  ({ className, variant, children, action, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'flex min-h-[var(--ui-input-select-dropdown-container-status-width-min)] flex-col items-center justify-center gap-[var(--ui-input-select-dropdown-container-status-gap)] border-t border-[var(--ui-input-select-dropdown-section-container-border-color)] px-[var(--ui-input-select-dropdown-container-status-padding-x)] py-[var(--ui-input-select-dropdown-container-status-padding-y)] text-center text-sm leading-6 text-[var(--ui-input-select-dropdown-item-global-label-color)]',
        className
      )}
      {...props}
    >
      {variant === 'loading' && (
        <span
          aria-hidden="true"
          className="size-6 animate-spin rounded-full border-2 border-[var(--ui-glyph-on-surface-primary)] border-t-transparent"
        />
      )}
      {variant === 'empty' && <InboxIcon size={24} className="text-[var(--ui-glyph-on-status-info)]" />}
      {variant === 'error' && <CircleWarningIcon size={24} className="text-[var(--ui-glyph-on-status-warning)]" />}
      {children}
      {variant === 'error' && action}
    </div>
  )
);
InputSelectStatus.displayName = 'InputSelectStatus';

export {
  InputSelect,
  InputSelectField,
  InputSelectLabel,
  InputSelectTrigger,
  InputSelectValue,
  InputSelectContent,
  InputSelectSearch,
  InputSelectGroup,
  InputSelectSection,
  InputSelectSectionLabel,
  InputSelectItem,
  InputSelectExpander,
  InputSelectDescription,
  InputSelectError,
  InputSelectStatus,
  useInputSelectFilter,
};
