import { createRef, useRef, useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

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
  type InputSelectItemProps,
} from '../input-select';

const popupShadowClass = 'shadow-(--input-select-popup-shadow)';

function Field({
  contentClassName,
  ...props
}: React.ComponentProps<typeof InputSelect> & { contentClassName?: string }) {
  return (
    <InputSelect items={{ apple: 'Apple', banana: 'Banana' }} {...props}>
      <InputSelectField>
        <InputSelectLabel>Fruit</InputSelectLabel>
        <InputSelectTrigger>
          <InputSelectValue placeholder="Select an option" />
        </InputSelectTrigger>
        <InputSelectDescription>Pick one</InputSelectDescription>
      </InputSelectField>
      <InputSelectContent className={contentClassName}>
        <InputSelectItem value="apple">Apple</InputSelectItem>
        <InputSelectItem value="banana">Banana</InputSelectItem>
      </InputSelectContent>
    </InputSelect>
  );
}

describe('InputSelect', () => {
  it('renders a labelled trigger showing the placeholder', () => {
    render(<Field />);
    const trigger = screen.getByRole('combobox', { name: 'Fruit' });
    expect(trigger).toBeInTheDocument();
    expect(trigger).toHaveTextContent('Select an option');
  });

  it('renders the description', () => {
    render(<Field />);
    expect(screen.getByText('Pick one')).toBeInTheDocument();
  });

  it('appends a required marker without changing the accessible name', () => {
    render(
      <InputSelect>
        <InputSelectLabel required>Fruit</InputSelectLabel>
        <InputSelectTrigger>
          <InputSelectValue placeholder="Select an option" />
        </InputSelectTrigger>
        <InputSelectContent>
          <InputSelectItem value="apple">Apple</InputSelectItem>
        </InputSelectContent>
      </InputSelect>
    );
    expect(screen.getByText('*')).toBeInTheDocument();
    expect(
      screen.getByRole('combobox', { name: 'Fruit' })
    ).toBeInTheDocument();
  });

  it('opens, selects an option, and fires onValueChange', async () => {
    const onValueChange = vi.fn();
    render(<Field onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole('combobox', { name: 'Fruit' }));
    await userEvent.click(screen.getByRole('option', { name: 'Apple' }));
    expect(onValueChange).toHaveBeenCalledWith('apple', expect.anything());
    expect(screen.getByRole('combobox', { name: 'Fruit' })).toHaveTextContent(
      'Apple'
    );
  });

  it('shows the full 16px check on the selected single-select option only', async () => {
    render(<Field defaultValue="apple" />);
    await userEvent.click(screen.getByRole('combobox', { name: 'Fruit' }));

    const selected = screen.getByRole('option', {
      name: 'Apple',
      selected: true,
    });
    const check = selected.querySelector('svg');
    expect(check).toHaveAttribute('data-icon', 'check');
    expect(check).toHaveAttribute('width', '16');
    expect(check).toHaveAttribute('height', '16');
    expect(check).toHaveAttribute('aria-hidden', 'true');
    expect(
      screen
        .getByRole('option', { name: 'Banana', selected: false })
        .querySelector('svg')
    ).toBeNull();
  });

  it('associates the option description while keeping its name and selected label', async () => {
    render(
      <InputSelect items={{ apple: 'Apple' }}>
        <span id="availability" hidden>
          Available today.
        </span>
        <InputSelectTrigger aria-label="Fruit">
          <InputSelectValue placeholder="Select an option" />
        </InputSelectTrigger>
        <InputSelectContent>
          <InputSelectItem
            value="apple"
            aria-describedby="availability"
            description={<em>A crisp fruit.</em>}
          >
            Apple
          </InputSelectItem>
        </InputSelectContent>
      </InputSelect>
    );
    const trigger = screen.getByRole('combobox', { name: 'Fruit' });
    await userEvent.click(trigger);
    const option = screen.getByRole('option', { name: 'Apple' });
    expect(option).toHaveAccessibleDescription(
      'Available today. A crisp fruit.'
    );
    await userEvent.click(option);
    expect(trigger).toHaveTextContent(/^Apple$/);
  });

  it.each([
    [
      'element',
      <div
        key="option"
        aria-label="Custom apple name"
        aria-describedby="details"
      />,
      'Custom apple name',
    ],
    [
      'callback',
      (props) => (
        <div
          {...props}
          aria-labelledby="option-name"
          aria-describedby="details availability"
        />
      ),
      'Custom apple name',
    ],
    [
      'element with an unset label',
      <div key="option" aria-label={undefined} aria-describedby="details" />,
      'Item apple name',
    ],
  ] satisfies [string, InputSelectItemProps['render'], string][])(
    'preserves the accessible name and descriptions from a render %s',
    async (_kind, renderOption, accessibleName) => {
      render(
        <InputSelect items={{ apple: 'Apple' }}>
          <span id="option-name" hidden>
            Custom apple name
          </span>
          <span id="availability" hidden>
            Available today.
          </span>
          <span id="details" hidden>
            Grown locally.
          </span>
          <InputSelectTrigger aria-label="Fruit">
            <InputSelectValue placeholder="Select an option" />
          </InputSelectTrigger>
          <InputSelectContent>
            <InputSelectItem
              value="apple"
              render={renderOption}
              aria-label="Item apple name"
              aria-describedby="availability"
              description="A crisp fruit."
            >
              Apple
            </InputSelectItem>
          </InputSelectContent>
        </InputSelect>
      );
      const trigger = screen.getByRole('combobox', { name: 'Fruit' });
      await userEvent.click(trigger);
      const option = screen.getByRole('option');
      expect(option).toHaveAccessibleName(accessibleName);
      expect(option).toHaveAccessibleDescription(
        'Grown locally. Available today. A crisp fruit.'
      );
      expect(option.getAttribute('aria-describedby')?.split(' ')).toHaveLength(
        3
      );
      await userEvent.click(option);
      expect(trigger).toHaveTextContent(/^Apple$/);
    }
  );

  it('keeps the full option name available and selects it with a custom popup width', async () => {
    const longLabel =
      'An extended option label that will be truncated in a narrow dropdown';
    const onValueChange = vi.fn();
    render(
      <InputSelect items={{ managed: longLabel }} onValueChange={onValueChange}>
        <InputSelectTrigger aria-label="Management mode">
          <InputSelectValue placeholder="Select a mode" />
        </InputSelectTrigger>
        <InputSelectContent className="w-80">
          <InputSelectItem value="managed">{longLabel}</InputSelectItem>
        </InputSelectContent>
      </InputSelect>
    );

    const trigger = screen.getByRole('combobox', { name: 'Management mode' });
    await userEvent.click(trigger);
    const popup = screen.getByRole('listbox');
    expect(popup).toHaveClass('w-80', 'max-w-[var(--available-width)]');
    expect(popup).not.toHaveClass('w-[var(--anchor-width)]');

    await userEvent.click(screen.getByRole('option', { name: longLabel }));
    expect(onValueChange).toHaveBeenCalledWith('managed', expect.anything());
    expect(trigger).toHaveTextContent(longLabel);
  });

  it.each(['plain text', 'markup'] as const)(
    'reveals clipped %s on keyboard focus and preserves Escape and selection',
    async (labelType) => {
      const longLabel = 'An option label that overflows its available width';
      const scrollWidth = vi
        .spyOn(HTMLElement.prototype, 'scrollWidth', 'get')
        .mockImplementation(function (this: HTMLElement) {
          return this.classList.contains('truncate') &&
            this.textContent === longLabel
            ? 240
            : 0;
        });
      const user = userEvent.setup();
      const onValueChange = vi.fn();

      try {
        render(
          <InputSelect
            items={{ long: longLabel, short: 'Short' }}
            onValueChange={onValueChange}
          >
            <InputSelectTrigger aria-label="Mode" />
            <InputSelectContent>
              <InputSelectItem
                value="long"
                description="Further details"
                render={<div id="long-option" />}
                textValue="Search alias"
              >
                {labelType === 'markup' ? (
                  <strong>{longLabel}</strong>
                ) : (
                  longLabel
                )}
              </InputSelectItem>
              <InputSelectItem value="short">Short</InputSelectItem>
            </InputSelectContent>
          </InputSelect>
        );

        const trigger = screen.getByRole('combobox', { name: 'Mode' });
        await user.tab();
        await user.keyboard('{ArrowDown}');

        const longOption = await screen.findByRole('option', {
          name: longLabel,
        });
        await waitFor(() => {
          expect(longOption).toHaveFocus();
          expect(screen.getAllByText(longLabel)).toHaveLength(2);
        });
        expect(longOption).toHaveAccessibleDescription('Further details');
        expect(longOption).toHaveAttribute('id', 'long-option');

        await user.keyboard('{ArrowDown}');
        await waitFor(() => {
          expect(screen.getByRole('option', { name: 'Short' })).toHaveFocus();
          expect(screen.getAllByText(longLabel)).toHaveLength(1);
          expect(screen.getAllByText('Short')).toHaveLength(1);
        });

        await user.keyboard('{ArrowUp}');
        await waitFor(() =>
          expect(screen.getAllByText(longLabel)).toHaveLength(2)
        );
        await user.keyboard('{Escape}');
        await waitFor(() => {
          expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
          expect(trigger).toHaveFocus();
        });

        await user.keyboard('{ArrowDown}');
        await waitFor(() =>
          expect(screen.getAllByText(longLabel)).toHaveLength(2)
        );
        await user.keyboard('{Enter}');
        expect(onValueChange).toHaveBeenCalledWith('long', expect.anything());
      } finally {
        scrollWidth.mockRestore();
      }
    }
  );

  it('reveals a clipped expandable group label on hover and still toggles the group', async () => {
    const longLabel = 'An expandable group label that overflows its row';
    const scrollWidth = vi
      .spyOn(HTMLElement.prototype, 'scrollWidth', 'get')
      .mockImplementation(function (this: HTMLElement) {
        return this.classList.contains('truncate') &&
          this.textContent === longLabel
          ? 240
          : 0;
      });
    const onToggle = vi.fn();
    const onValueChange = vi.fn();
    const user = userEvent.setup();

    try {
      render(
        <InputSelect items={{ child: 'Child' }} onValueChange={onValueChange}>
          <InputSelectTrigger aria-label="Group" />
          <InputSelectContent>
            <InputSelectExpander expanded={false} onToggle={onToggle}>
              {longLabel}
            </InputSelectExpander>
            <InputSelectItem value="child" hidden>
              Child
            </InputSelectItem>
          </InputSelectContent>
        </InputSelect>
      );

      await user.click(screen.getByRole('combobox', { name: 'Group' }));
      const expander = screen.getByRole('button', { name: longLabel });
      await user.hover(expander);
      await waitFor(() =>
        expect(screen.getAllByText(longLabel)).toHaveLength(2)
      );
      expect(expander).toHaveAttribute('aria-expanded', 'false');

      await user.click(expander);
      expect(onToggle).toHaveBeenCalledOnce();
      expect(onValueChange).not.toHaveBeenCalled();
      expect(screen.getByRole('listbox')).toBeInTheDocument();
    } finally {
      scrollWidth.mockRestore();
    }
  });

  it('retains option focus when the label switches between text and markup', async () => {
    const user = userEvent.setup();
    const label = 'Managed';
    const options = (children: React.ReactNode) => (
      <InputSelect items={{ managed: label }}>
        <InputSelectTrigger aria-label="Mode" />
        <InputSelectContent>
          <InputSelectItem value="managed">{children}</InputSelectItem>
        </InputSelectContent>
      </InputSelect>
    );
    const { rerender } = render(options(label));

    await user.tab();
    await user.keyboard('{ArrowDown}');
    const option = await screen.findByRole('option', { name: label });
    await waitFor(() => expect(option).toHaveFocus());

    rerender(options(<strong>{label}</strong>));
    expect(screen.getByRole('option', { name: label })).toBe(option);
    expect(option).toHaveFocus();

    rerender(options(label));
    expect(screen.getByRole('option', { name: label })).toBe(option);
    expect(option).toHaveFocus();
  });

  it('displays the mapped label after selecting an option with a custom description', async () => {
    const onValueChange = vi.fn();
    render(
      <InputSelect
        multiple
        items={{ essential: 'Essential controls' }}
        onValueChange={onValueChange}
      >
        <InputSelectTrigger aria-label="Compliance standards">
          <InputSelectValue placeholder="Select standards" />
        </InputSelectTrigger>
        <InputSelectContent>
          <InputSelectItem
            value="essential"
            description="Covers baseline compliance requirements"
          >
            Essential controls
          </InputSelectItem>
        </InputSelectContent>
      </InputSelect>
    );

    const trigger = screen.getByRole('combobox', { name: 'Compliance standards' });
    await userEvent.click(trigger);
    const option = screen.getByRole('option', { name: 'Essential controls' });
    expect(option).toHaveAccessibleDescription(
      'Covers baseline compliance requirements'
    );
    await userEvent.click(option);

    expect(onValueChange).toHaveBeenCalledWith(['essential'], expect.anything());
    expect(trigger).toHaveTextContent(/^Essential controls$/);
  });

  it('applies the idle input-select token classes to the trigger', () => {
    render(<Field />);
    expect(screen.getByRole('combobox', { name: 'Fruit' })).toHaveClass(
      'bg-[var(--ui-input-select-global-box-color-idle)]',
      'border-[var(--ui-input-select-normal-box-border-color-idle)]'
    );
  });

  it('sizes the trigger chevron icon box to the icon-box-size token', () => {
    render(<Field />);
    const trigger = screen.getByRole('combobox', { name: 'Fruit' });
    expect(trigger.querySelector('svg')?.parentElement).toHaveClass(
      'size-[var(--ui-input-select-global-icon-box-size)]'
    );
  });

  it('takes the error treatment when the trigger is aria-invalid', () => {
    render(
      <InputSelect>
        <InputSelectField>
          <InputSelectTrigger aria-invalid>
            <InputSelectValue placeholder="Select an option" />
          </InputSelectTrigger>
          <InputSelectError>Required field</InputSelectError>
        </InputSelectField>
        <InputSelectContent>
          <InputSelectItem value="apple">Apple</InputSelectItem>
        </InputSelectContent>
      </InputSelect>
    );
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Required field')).toBeInTheDocument();
  });

  it('supports multiple selection, keeping the popup open', async () => {
    render(
      <InputSelect multiple>
        <InputSelectTrigger aria-label="Fruit">
          <InputSelectValue placeholder="Select options" />
        </InputSelectTrigger>
        <InputSelectContent>
          <InputSelectItem value="apple">Apple</InputSelectItem>
          <InputSelectItem value="banana">Banana</InputSelectItem>
        </InputSelectContent>
      </InputSelect>
    );
    await userEvent.click(screen.getByRole('combobox', { name: 'Fruit' }));
    await userEvent.click(screen.getByRole('option', { name: 'Apple' }));
    await userEvent.click(screen.getByRole('option', { name: 'Banana' }));
    // Both options stay reachable — the popup did not close after the first pick.
    const apple = screen.getByRole('option', { name: 'Apple' });
    expect(apple).toHaveAttribute('data-selected');
    expect(apple.querySelector('svg')).toHaveAttribute('data-icon', 'check-small');
    expect(screen.getByRole('option', { name: 'Banana' })).toHaveAttribute(
      'data-selected'
    );
  });

  it('renders a section with a group label and an in-dropdown search', async () => {
    render(
      <InputSelect>
        <InputSelectTrigger aria-label="Fruit">
          <InputSelectValue placeholder="Select an option" />
        </InputSelectTrigger>
        <InputSelectContent>
          <InputSelectSearch aria-label="Filter" placeholder="Search" />
          <InputSelectSection>
            <InputSelectSectionLabel>Citrus</InputSelectSectionLabel>
            <InputSelectItem value="lemon">Lemon</InputSelectItem>
          </InputSelectSection>
        </InputSelectContent>
      </InputSelect>
    );
    await userEvent.click(screen.getByRole('combobox', { name: 'Fruit' }));
    expect(screen.getByText('Citrus')).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: 'Filter' })).toBeInTheDocument();
  });

  it('renders the empty status', () => {
    render(<InputSelectStatus variant="empty">No data found</InputSelectStatus>);
    expect(screen.getByText('No data found')).toBeInTheDocument();
  });

  it('does not open when disabled', async () => {
    render(<Field disabled />);
    const trigger = screen.getByRole('combobox', { name: 'Fruit' });
    expect(trigger).toHaveAttribute('data-disabled');
    await userEvent.click(trigger);
    expect(
      screen.queryByRole('option', { name: 'Apple' })
    ).not.toBeInTheDocument();
  });

  it('indents nested items by the Figma nesting width (16 / 40 / 64 for levels 1–3)', async () => {
    render(
      <InputSelect>
        <InputSelectTrigger aria-label="Tenant">
          <InputSelectValue placeholder="Select" />
        </InputSelectTrigger>
        <InputSelectContent>
          <InputSelectItem value="root">Root</InputSelectItem>
          <InputSelectItem value="child" indent={3}>
            Child
          </InputSelectItem>
        </InputSelectContent>
      </InputSelect>
    );
    await userEvent.click(screen.getByRole('combobox', { name: 'Tenant' }));
    const child = screen.getByRole('option', { name: 'Child' });
    expect(child.querySelector('[aria-hidden="true"]')).toHaveStyle({
      minWidth: '64px',
    });
    // An un-indented item reserves no nesting spacer.
    const root = screen.getByRole('option', { name: 'Root' });
    expect(root.querySelector('[aria-hidden="true"]')).toBeNull();
  });

  it('forwards the ref to the trigger element', () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <InputSelect>
        <InputSelectTrigger ref={ref} aria-label="Fruit">
          <InputSelectValue placeholder="Select an option" />
        </InputSelectTrigger>
        <InputSelectContent>
          <InputSelectItem value="apple">Apple</InputSelectItem>
        </InputSelectContent>
      </InputSelect>
    );
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it('does not force the field wrapper to full width, so it can shrink in a constrained flex/grid ancestor', () => {
    render(
      <InputSelect items={{ apple: 'Apple' }}>
        <InputSelectField data-testid="field">
          <InputSelectTrigger aria-label="Fruit">
            <InputSelectValue placeholder="Select an option" />
          </InputSelectTrigger>
        </InputSelectField>
        <InputSelectContent>
          <InputSelectItem value="apple">Apple</InputSelectItem>
        </InputSelectContent>
      </InputSelect>
    );
    const wrapper = screen.getByTestId('field');
    expect(wrapper).not.toHaveClass('w-full');
    expect(wrapper).toHaveClass(
      'min-w-[var(--ui-input-select-global-container-width-min)]'
    );
  });

  it('renders the dropdown with input-select tokens by default', async () => {
    render(<Field />);
    await userEvent.click(screen.getByRole('combobox', { name: 'Fruit' }));
    const popup = screen.getByRole('listbox');
    expect(popup).toHaveClass(
      'bg-[var(--ui-input-select-dropdown-container-color)]',
      popupShadowClass,
      'w-[var(--anchor-width)]',
      'max-w-[var(--available-width)]'
    );
    expect(popup).not.toHaveClass('shadow-md');
  });

  it('retains the default shadow geometry with a caller-provided shadow color', async () => {
    const shadowColor = 'shadow-[color:var(--ui-focus-primary)]';
    render(<Field contentClassName={shadowColor} />);
    await userEvent.click(screen.getByRole('combobox', { name: 'Fruit' }));
    expect(screen.getByRole('listbox')).toHaveClass(
      popupShadowClass,
      shadowColor
    );
  });

  it('replaces the default shadow geometry with a caller-provided shadow', async () => {
    const customShadow = 'shadow-[0_1px_2px_black]';
    render(<Field contentClassName={customShadow} />);
    await userEvent.click(screen.getByRole('combobox', { name: 'Fruit' }));
    const popup = screen.getByRole('listbox');
    expect(popup).toHaveClass(customShadow);
    expect(popup).not.toHaveClass(popupShadowClass);
  });

  it('renders the dropdown with popover tokens and no shadow when isPopoverStyled', async () => {
    render(
      <InputSelect items={{ apple: 'Apple' }}>
        <InputSelectTrigger aria-label="Fruit">
          <InputSelectValue placeholder="Select an option" />
        </InputSelectTrigger>
        <InputSelectContent isPopoverStyled>
          <InputSelectItem value="apple">Apple</InputSelectItem>
        </InputSelectContent>
      </InputSelect>
    );
    await userEvent.click(screen.getByRole('combobox', { name: 'Fruit' }));
    const popup = screen.getByRole('listbox');
    expect(popup).toHaveClass(
      'bg-[var(--ui-popover-container-color)]',
      'w-[var(--anchor-width)]',
      'max-w-[var(--available-width)]'
    );
    expect(popup).not.toHaveClass(
      'bg-[var(--ui-input-select-dropdown-container-color)]'
    );
    expect(popup).not.toHaveClass('shadow-md');
    expect(popup).not.toHaveClass(popupShadowClass);
  });

  it('forwards className to the field wrapper', () => {
    render(
      <InputSelect items={{ apple: 'Apple' }}>
        <InputSelectField className="w-24" data-testid="field">
          <InputSelectTrigger aria-label="Fruit">
            <InputSelectValue placeholder="Select an option" />
          </InputSelectTrigger>
        </InputSelectField>
        <InputSelectContent>
          <InputSelectItem value="apple">Apple</InputSelectItem>
        </InputSelectContent>
      </InputSelect>
    );
    expect(screen.getByTestId('field')).toHaveClass('w-24');
  });
});

describe('InputSelectContent positioning', () => {
  // happy-dom reports every element as a zero-sized rect at the origin, so
  // floating-ui resolves every placement to translate(0, 0) and no offset is
  // observable. Give the anchor/popup a real box so the computed transform
  // actually reflects the offsets under test.
  function mockLayout() {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
      () =>
        ({
          width: 200,
          height: 32,
          x: 100,
          y: 100,
          top: 100,
          left: 100,
          right: 300,
          bottom: 132,
          toJSON() {},
        }) as DOMRect
    );
  }

  function open(content: React.ReactNode) {
    render(
      <InputSelect defaultOpen items={{ apple: 'Apple' }}>
        <InputSelectTrigger aria-label="Fruit">
          <InputSelectValue placeholder="Select an option" />
        </InputSelectTrigger>
        {content}
      </InputSelect>
    );
    return screen.getByRole('listbox').parentElement as HTMLElement;
  }

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('forwards alignOffset and collisionAvoidance to the positioner', async () => {
    mockLayout();
    const positioner = open(
      <InputSelectContent
        side="right"
        sideOffset={20}
        alignOffset={24}
        collisionAvoidance={{ side: 'none', align: 'none', fallbackAxisSide: 'none' }}
      >
        <InputSelectItem value="apple">Apple</InputSelectItem>
      </InputSelectContent>
    );
    // `side` sticks (no flip), the popup clears the 200px-wide anchor by
    // `sideOffset`, and `alignOffset` shifts it down the alignment axis.
    expect(positioner).toHaveAttribute('data-side', 'right');
    await waitFor(() => {
      expect(positioner.style.transform).toBe('translate(220px, 24px)');
    });
  });

  it('keeps Base UI collision avoidance when collisionAvoidance is omitted', async () => {
    mockLayout();
    const positioner = open(
      <InputSelectContent side="right" sideOffset={20} alignOffset={24}>
        <InputSelectItem value="apple">Apple</InputSelectItem>
      </InputSelectContent>
    );
    // Same offsets, but Base UI's default avoidance flips the popup off the
    // requested side and shifts away the alignOffset — the contrast that proves
    // the previous test's placement came from `collisionAvoidance`.
    await waitFor(() => {
      expect(positioner.style.transform).toBe('translate(-20px, 0px)');
    });
    expect(positioner).toHaveAttribute('data-side', 'left');
  });

  // `anchor` swaps the element the popup measures itself against, so give the
  // external anchor a box distinct from every other element's and read the
  // resulting transform: it can only come from the element actually measured.
  function mockLayoutWithAnchor() {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
      function (this: Element) {
        const isAnchor = this.getAttribute('data-testid') === 'external-anchor';
        const x = isAnchor ? 400 : 100;
        const y = isAnchor ? 300 : 100;
        return {
          width: 200,
          height: 32,
          x,
          y,
          top: y,
          left: x,
          right: x + 200,
          bottom: y + 32,
          toJSON() {},
        } as DOMRect;
      }
    );
  }

  const anchorRef = createRef<HTMLDivElement>();

  function Anchored({ anchored }: { anchored: boolean }) {
    return (
      <>
        <div ref={anchorRef} data-testid="external-anchor" />
        <InputSelect defaultOpen items={{ apple: 'Apple' }}>
          <InputSelectTrigger aria-label="Fruit">
            <InputSelectValue placeholder="Select an option" />
          </InputSelectTrigger>
          <InputSelectContent
            anchor={anchored ? anchorRef : undefined}
            collisionAvoidance={{ side: 'none', align: 'none', fallbackAxisSide: 'none' }}
          >
            <InputSelectItem value="apple">Apple</InputSelectItem>
          </InputSelectContent>
        </InputSelect>
      </>
    );
  }

  it('positions the popup against the trigger when anchor is omitted', async () => {
    mockLayoutWithAnchor();
    render(<Anchored anchored={false} />);
    const positioner = screen.getByRole('listbox').parentElement as HTMLElement;
    // Trigger box: left 100, bottom 132, plus the default 4px sideOffset.
    await waitFor(() => {
      expect(positioner.style.transform).toBe('translate(0px, 36px)');
    });
  });

  it('positions the popup against a custom anchor element', async () => {
    mockLayoutWithAnchor();
    render(<Anchored anchored />);
    const positioner = screen.getByRole('listbox').parentElement as HTMLElement;
    // Anchor box: left 400, bottom 332, plus the default 4px sideOffset — i.e.
    // 300px further right and 200px further down than the trigger.
    await waitFor(() => {
      expect(positioner.style.transform).toBe('translate(300px, 236px)');
    });
  });
});

// The pattern the `ControlledOffsetWithDirectionPopoverStyled` story documents: an
// external button drives a controlled popup that anchors to the button while the
// Select's own trigger stays `sr-only`.
describe('InputSelect driven by an external button', () => {
  function ExternalButtonSelect() {
    const [open, setOpen] = useState(false);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const popupRef = useRef<HTMLDivElement>(null);

    return (
      <>
        <button ref={buttonRef} type="button" onClick={() => setOpen((v) => !v)}>
          Open
        </button>
        <input aria-label="Bystander" />
        <InputSelect
          items={{ apple: 'Apple' }}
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
              // The Select's own trigger is `sr-only`, so focus must never be
              // left on it (WCAG 2.4.7) — and `tabIndex={-1}` doesn't block
              // programmatic focus. At close time focus is in one of four
              // places: still inside the popup that's going away (Escape and
              // item selection — Base UI moves it to the hidden trigger
              // *asynchronously*, after this handler returns), already on that
              // hidden trigger, lost to `document.body` (an outside press onto
              // nothing focusable — Base UI does not move focus on this path),
              // or on another element the press legitimately focused. Reclaim it
              // for the visible button in the first three cases only; never
              // steal it from an element the user actually interacted with.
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
          <InputSelectTrigger
            ref={triggerRef}
            aria-label="Fruit"
            className="sr-only"
            tabIndex={-1}
          >
            <InputSelectValue placeholder="Select an option" />
          </InputSelectTrigger>
          <InputSelectContent ref={popupRef} anchor={buttonRef}>
            <InputSelectSearch aria-label="Filter" placeholder="Search" />
            <InputSelectItem value="apple">Apple</InputSelectItem>
          </InputSelectContent>
        </InputSelect>
      </>
    );
  }

  // Without the cancel, Base UI's outside-press close on `pointerdown` and the
  // button's `click` handler fight: the button can open the popup but never close
  // it.
  it('opens on the first click and closes on the second', async () => {
    render(<ExternalButtonSelect />);
    const button = screen.getByRole('button', { name: 'Open' });

    await userEvent.click(button);
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    await userEvent.click(button);
    await waitFor(() => {
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    await userEvent.click(button);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('still closes on an outside press away from the button', async () => {
    render(<ExternalButtonSelect />);
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    await userEvent.click(document.body);
    await waitFor(() => {
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });
  });

  it('preserves the query on a cancelled close and keeps the popup open', async () => {
    render(<ExternalButtonSelect />);
    const button = screen.getByRole('button', { name: 'Open' });

    await userEvent.click(button);
    await userEvent.type(screen.getByLabelText('Filter'), 'app');
    expect(screen.getByLabelText('Filter')).toHaveValue('app');

    // The button's pointerdown makes Base UI attempt an outside-press close, which
    // the fixture cancels; the popup stays open and the query must survive.
    fireEvent.pointerDown(button);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getByLabelText('Filter')).toHaveValue('app');
  });

  // The button's own `onClick` flips the controlled `open` to `false` directly,
  // after the fixture cancelled Base UI's outside-press close — so `onOpenChange`
  // never reports this transition and the reset has to key off `open` itself.
  it('resets the query after a real close and reopen', async () => {
    render(<ExternalButtonSelect />);
    const button = screen.getByRole('button', { name: 'Open' });

    await userEvent.click(button);
    await userEvent.type(screen.getByLabelText('Filter'), 'app');
    expect(screen.getByLabelText('Filter')).toHaveValue('app');

    await userEvent.click(button);
    await waitFor(() => {
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    await userEvent.click(button);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getByLabelText('Filter')).toHaveValue('');
  });

  it('resets the query after an outside-press close and reopen', async () => {
    render(<ExternalButtonSelect />);
    const button = screen.getByRole('button', { name: 'Open' });

    await userEvent.click(button);
    await userEvent.type(screen.getByLabelText('Filter'), 'app');

    await userEvent.click(document.body);
    await waitFor(() => {
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    await userEvent.click(button);
    expect(screen.getByLabelText('Filter')).toHaveValue('');
  });

  // WCAG 2.4.7: the sr-only trigger is invisible, so it must not be a Tab stop —
  // otherwise a keyboard user lands on a focus ring they cannot see.
  it('keeps the sr-only trigger out of the Tab sequence', () => {
    render(<ExternalButtonSelect />);
    expect(screen.getByRole('combobox', { name: 'Fruit' })).toHaveAttribute(
      'tabindex',
      '-1'
    );
  });

  // `tabIndex={-1}` alone is not enough: on both Escape and item selection Base
  // UI calls `.focus()` on the sr-only trigger *asynchronously* (focus is still
  // inside the popup when `onOpenChange` runs), and script-driven focus still
  // works on a `tabIndex={-1}` element. On an
  // outside press onto nothing focusable, focus is instead simply lost to
  // `document.body`. Either way the fixture has to reclaim it for the visible
  // button.
  it.each([
    ['Escape', async () => userEvent.keyboard('{Escape}')],
    ['an outside press', async () => userEvent.click(document.body)],
    [
      'an item selection',
      async () => userEvent.click(screen.getByRole('option', { name: 'Apple' })),
    ],
  ])('returns focus to the external button after %s close', async (_, close) => {
    render(<ExternalButtonSelect />);
    const button = screen.getByRole('button', { name: 'Open' });

    await userEvent.click(button);
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    await close();
    await waitFor(() => {
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });
    // Base UI's own refocus of the sr-only trigger lands after `onOpenChange`
    // returns, so the fixture's deferred refocus is what has to win.
    await waitFor(() => {
      expect(button).toHaveFocus();
    });
    expect(screen.getByRole('combobox', { name: 'Fruit' })).not.toHaveFocus();
  });

  // The refocus must be a *reclaim*, not an unconditional grab: an outside press
  // that lands on another focusable element is that element's focus to keep, and
  // stealing it back one frame later would silently undo the user's click.
  it('leaves focus on another focusable element pressed to close the popup', async () => {
    render(<ExternalButtonSelect />);
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    const bystander = screen.getByLabelText('Bystander');
    await userEvent.click(bystander);
    await waitFor(() => {
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    expect(bystander).toHaveFocus();
    // The deferred reclaim runs a frame after the close — give it the chance to
    // misbehave before asserting focus survived.
    await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
    expect(bystander).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Open' })).not.toHaveFocus();
  });
});

describe('InputSelectExpander', () => {
  it('reflects the expanded state and toggles on click', async () => {
    const onToggle = vi.fn();
    const { rerender } = render(
      <InputSelectExpander expanded={false} onToggle={onToggle}>
        DataBridge Systems
      </InputSelectExpander>
    );
    const button = screen.getByRole('button', { name: 'DataBridge Systems' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(button);
    expect(onToggle).toHaveBeenCalledTimes(1);
    rerender(
      <InputSelectExpander expanded onToggle={onToggle}>
        DataBridge Systems
      </InputSelectExpander>
    );
    expect(button).toHaveAttribute('aria-expanded', 'true');
  });

  it.each([
    [undefined, '16px'],
    [1, '16px'],
    [2, '40px'],
    [3, '64px'],
  ])(
    'tucks the chevron into a %s-indent nesting spacer of %s',
    (indent, expected) => {
      render(
        <InputSelectExpander expanded={false} onToggle={() => {}} indent={indent}>
          Node
        </InputSelectExpander>
      );
      const button = screen.getByRole('button', { name: 'Node' });
      expect(button.firstElementChild).toHaveStyle({ minWidth: expected });
    }
  );
});

describe('InputSelect in-dropdown search', () => {
  function SearchableSelect() {
    return (
      <InputSelect>
        <InputSelectTrigger aria-label="Fruit">
          <InputSelectValue placeholder="Select an option" />
        </InputSelectTrigger>
        <InputSelectContent>
          <InputSelectSearch aria-label="Filter" placeholder="Search" />
          <InputSelectItem value="apple">Apple</InputSelectItem>
          <InputSelectItem value="banana">Banana</InputSelectItem>
        </InputSelectContent>
      </InputSelect>
    );
  }

  it('shows the typed query and filters items to matches', async () => {
    render(<SearchableSelect />);
    await userEvent.click(screen.getByRole('combobox', { name: 'Fruit' }));
    const search = screen.getByRole('searchbox', { name: 'Filter' });
    await userEvent.type(search, 'ban');
    // The typed text is reflected in the field (Base UI no longer swallows keys).
    expect(search).toHaveValue('ban');
    // Non-matching rows hide themselves; matches stay.
    expect(screen.getByRole('option', { name: 'Banana' })).toBeVisible();
    // Apple hides (kept mounted, so still queryable by text) instead of unmounting.
    expect(screen.getByText('Apple').closest('[role="option"]')).not.toBeVisible();
  });

  // No `open`/`onOpenChange` props: Base UI owns the open state, so the reset can
  // only come from the `onOpenChange` path (the `open`-prop effect stays inert
  // because `props.open` is `undefined` for the whole lifecycle).
  it('resets the query on an uncontrolled close, so the popup reopens unfiltered', async () => {
    render(<SearchableSelect />);
    await userEvent.click(screen.getByRole('combobox', { name: 'Fruit' }));
    await userEvent.type(screen.getByRole('searchbox', { name: 'Filter' }), 'ban');
    expect(screen.getByRole('searchbox', { name: 'Filter' })).toHaveValue('ban');
    expect(screen.getByText('Apple').closest('[role="option"]')).not.toBeVisible();

    await userEvent.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    await userEvent.click(screen.getByRole('combobox', { name: 'Fruit' }));
    expect(screen.getByRole('searchbox', { name: 'Filter' })).toHaveValue('');
    expect(screen.getByRole('option', { name: 'Apple' })).toBeVisible();
  });

  it('follows an externally controlled value and re-syncs when it changes outside onChange', async () => {
    function ControlledSearchableSelect({
      query,
      onChange,
    }: {
      query: string;
      onChange: React.ChangeEventHandler<HTMLInputElement>;
    }) {
      return (
        <InputSelect>
          <InputSelectTrigger aria-label="Fruit">
            <InputSelectValue placeholder="Select an option" />
          </InputSelectTrigger>
          <InputSelectContent>
            <InputSelectSearch aria-label="Filter" value={query} onChange={onChange} />
            <InputSelectItem value="apple">Apple</InputSelectItem>
            <InputSelectItem value="banana">Banana</InputSelectItem>
          </InputSelectContent>
        </InputSelect>
      );
    }

    const onChange = vi.fn();
    const { rerender } = render(
      <ControlledSearchableSelect query="ban" onChange={onChange} />
    );
    await userEvent.click(screen.getByRole('combobox', { name: 'Fruit' }));
    const search = screen.getByRole('searchbox', { name: 'Filter' });
    // The external value drives both the box and the internal filter items match against.
    expect(search).toHaveValue('ban');
    expect(screen.getByText('Apple').closest('[role="option"]')).not.toBeVisible();
    // A prop-driven reset (e.g. a consumer "clear" button) fires no onChange, yet
    // the filter must still clear so Apple reappears — the desync this guards against.
    rerender(<ControlledSearchableSelect query="" onChange={onChange} />);
    expect(search).toHaveValue('');
    expect(screen.getByRole('option', { name: 'Apple' })).toBeVisible();
  });

  it('keeps a non-string-children item visible while filtering, unless textValue is given', async () => {
    render(
      <InputSelect>
        <InputSelectTrigger aria-label="Fruit">
          <InputSelectValue placeholder="Select an option" />
        </InputSelectTrigger>
        <InputSelectContent>
          <InputSelectSearch aria-label="Filter" placeholder="Search" />
          <InputSelectItem value="apple">Apple</InputSelectItem>
          <InputSelectItem value="jsx">
            <span>Custom</span>
          </InputSelectItem>
          <InputSelectItem value="labelled" textValue="Cherry">
            <span>Cherry node</span>
          </InputSelectItem>
        </InputSelectContent>
      </InputSelect>
    );
    await userEvent.click(screen.getByRole('combobox', { name: 'Fruit' }));
    await userEvent.type(screen.getByRole('searchbox', { name: 'Filter' }), 'zzz');
    // Apple has a string label that doesn't match → hides.
    expect(screen.getByText('Apple').closest('[role="option"]')).not.toBeVisible();
    // JSX children with no textValue → no text to match, so it degrades to visible.
    expect(screen.getByText('Custom').closest('[role="option"]')).toBeVisible();
    // JSX children WITH textValue match against that text → hides like a string label.
    expect(
      screen.getByText('Cherry node').closest('[role="option"]')
    ).not.toBeVisible();
  });

  it('filters a described option by its label instead of its description', async () => {
    render(
      <InputSelect>
        <InputSelectTrigger aria-label="Fruit">
          <InputSelectValue placeholder="Select an option" />
        </InputSelectTrigger>
        <InputSelectContent>
          <InputSelectSearch aria-label="Filter" />
          <InputSelectItem value="apple" description="Crisp and sweet">
            Apple
          </InputSelectItem>
        </InputSelectContent>
      </InputSelect>
    );
    await userEvent.click(screen.getByRole('combobox', { name: 'Fruit' }));
    const search = screen.getByRole('searchbox', { name: 'Filter' });
    await userEvent.type(search, 'crisp');
    expect(screen.queryByRole('option', { name: 'Apple' })).toBeNull();
    await userEvent.clear(search);
    await userEvent.type(search, 'apple');
    expect(screen.getByRole('option', { name: 'Apple' })).toBeVisible();
  });

  it('drops filtered-out items from the accessibility tree while keeping them mounted', async () => {
    render(
      <InputSelect>
        <InputSelectTrigger aria-label="Fruit">
          <InputSelectValue placeholder="Select an option" />
        </InputSelectTrigger>
        <InputSelectContent>
          <InputSelectSearch aria-label="Filter" placeholder="Search" />
          <InputSelectItem value="apple">Apple</InputSelectItem>
          <InputSelectItem value="zzz">Zzz</InputSelectItem>
          <InputSelectItem value="apricot">Apricot</InputSelectItem>
        </InputSelectContent>
      </InputSelect>
    );
    await userEvent.click(screen.getByRole('combobox', { name: 'Fruit' }));
    // "ap" keeps Apple + Apricot and hides the middle Zzz.
    await userEvent.type(screen.getByRole('searchbox', { name: 'Filter' }), 'ap');
    // A `hidden` row leaves the accessibility tree (so it can't be a keyboard-nav
    // or screen-reader target) but stays in the DOM — which is what keeps Base UI's
    // selection-by-index stable. (That Base UI's composite navigation also visually
    // skips the hidden row is a layout-driven, real-browser behaviour, exercised in
    // Storybook rather than here — happy-dom has no layout to honour it.)
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual([
      'Apple',
      'Apricot',
    ]);
    expect(screen.getByText('Zzz').closest('[role="option"]')).toBeInTheDocument();
  });

  it('respects an explicit hidden prop instead of auto-filtering', async () => {
    render(
      <InputSelect>
        <InputSelectTrigger aria-label="Fruit">
          <InputSelectValue placeholder="Select an option" />
        </InputSelectTrigger>
        <InputSelectContent>
          <InputSelectSearch aria-label="Filter" placeholder="Search" />
          {/* Consumer-controlled visibility wins over the query auto-filter. */}
          <InputSelectItem value="apple" hidden={false}>
            Apple
          </InputSelectItem>
          <InputSelectItem value="banana">Banana</InputSelectItem>
        </InputSelectContent>
      </InputSelect>
    );
    await userEvent.click(screen.getByRole('combobox', { name: 'Fruit' }));
    await userEvent.type(screen.getByRole('searchbox', { name: 'Filter' }), 'ban');
    // Apple would auto-hide, but the explicit hidden={false} keeps it shown.
    expect(screen.getByRole('option', { name: 'Apple' })).toBeVisible();
  });

  it('keeps typed characters but lets navigation keys reach the list', () => {
    const ancestorKeyDown = vi.fn();
    render(
      <div onKeyDown={ancestorKeyDown}>
        <InputSelectSearch aria-label="Filter" placeholder="Search" />
      </div>
    );
    const search = screen.getByRole('searchbox', { name: 'Filter' });
    // Printable keys are consumed here so Base UI's typeahead doesn't steal them
    // from the input — they must NOT bubble to the popup's key handler.
    fireEvent.keyDown(search, { key: 'a' });
    expect(ancestorKeyDown).not.toHaveBeenCalled();
    // Navigation/selection keys bubble so list nav + Enter-select work from the box.
    fireEvent.keyDown(search, { key: 'ArrowDown' });
    fireEvent.keyDown(search, { key: 'Enter' });
    fireEvent.keyDown(search, { key: 'Escape' });
    expect(ancestorKeyDown).toHaveBeenCalledTimes(3);
  });
});
