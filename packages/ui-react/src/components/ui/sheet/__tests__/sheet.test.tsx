import { createRef } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '../../breadcrumb';
import { Tag } from '../../tag';
import {
  Details,
  Sheet,
  SheetBody,
  SheetClose,
  SheetCloseButton,
  SheetContent,
  SheetContextHeader,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '../index';

// The default portal renders the popup into document.body, which Testing
// Library's `screen` queries — Base UI requires the popup to sit in a portal.
function OpenSheet(props: { side?: 'top' | 'bottom' | 'left' | 'right' } = {}) {
  return (
    <Sheet open>
      <SheetContent side={props.side}>
        <SheetHeader>
          <SheetTitle>Workload details</SheetTitle>
          <SheetCloseButton />
        </SheetHeader>
        <SheetBody>
          <SheetDescription>Inspect the selected workload.</SheetDescription>
        </SheetBody>
        <SheetFooter>Footer</SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

describe('Sheet', () => {
  it('resizes an opt-in right sheet within viewport bounds', () => {
    render(
      <Sheet open>
        <SheetContent resizable resizeLabel="Resize details">
          <SheetTitle>Details</SheetTitle>
        </SheetContent>
      </Sheet>
    );
    const sheet = screen.getByRole('dialog');
    const edge = screen.getByRole('separator', { name: 'Resize details' });
    expect(sheet).toHaveClass('transition-none');
    vi.spyOn(sheet, 'getBoundingClientRect').mockReturnValue({
      width: 600,
    } as DOMRect);
    Object.defineProperty(edge, 'setPointerCapture', { value: vi.fn() });

    fireEvent.pointerDown(edge, { pointerId: 1, clientX: 400, button: 0 });
    fireEvent.pointerMove(edge, { pointerId: 1, clientX: 200 });
    expect(sheet).toHaveStyle({ width: '800px' });
    fireEvent.pointerMove(edge, { pointerId: 1, clientX: 400 });
    expect(sheet).toHaveStyle({ width: '600px' });
    fireEvent.pointerMove(edge, { pointerId: 1, clientX: 2000 });
    expect(sheet).toHaveStyle({ width: '384px' });
    fireEvent.pointerMove(edge, { pointerId: 1, clientX: -2000 });
    expect(sheet).toHaveStyle({ width: `${window.innerWidth}px` });
    fireEvent.pointerUp(edge, { pointerId: 1 });
    fireEvent.pointerMove(edge, { pointerId: 1, clientX: 300 });
    expect(sheet).toHaveStyle({ width: `${window.innerWidth}px` });

    fireEvent.keyDown(edge, { key: 'ArrowRight' });
    expect(sheet).toHaveStyle({ width: '584px' });
  });

  it('does not add a resize edge unless a right sheet opts in', () => {
    render(
      <Sheet open>
        <SheetContent side="left" resizable>
          <SheetTitle>Details</SheetTitle>
        </SheetContent>
      </Sheet>
    );
    expect(screen.queryByRole('separator')).not.toBeInTheDocument();
  });

  it('leaves the default right sheet non-resizable', () => {
    render(<OpenSheet />);
    expect(screen.queryByRole('separator')).not.toBeInTheDocument();
    expect(screen.getByRole('dialog').style.minWidth).toBe('');
    expect(screen.getByRole('dialog')).not.toHaveClass('transition-none');
  });

  it('keeps the sheet controls ahead of the resize edge in the focus order', async () => {
    render(
      <Sheet open>
        <SheetContent resizable>
          <SheetTitle>Details</SheetTitle>
          <SheetCloseButton />
        </SheetContent>
      </Sheet>
    );

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus()
    );
    await userEvent.tab();
    expect(
      screen.getByRole('separator', { name: 'Resize sheet' })
    ).toHaveFocus();
  });

  it('names the sheet from the context heading without manual ID wiring', () => {
    render(
      <Sheet open>
        <SheetContent>
          <SheetContextHeader
            title="Workload"
            breadcrumbs={<span>Devices</span>}
            badges={<Tag>Online</Tag>}
          />
        </SheetContent>
      </Sheet>
    );

    expect(
      screen.getByRole('dialog', { name: 'Workload' })
    ).toBeInTheDocument();
    expect(screen.queryByRole('banner')).not.toBeInTheDocument();
  });

  it('supports a standalone host with an explicitly labelled heading', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <div role="dialog" aria-labelledby="host-workload-title">
        <SheetContextHeader
          ref={ref}
          data-testid="context-header"
          className="bg-background custom-header"
          title="A long workload name"
          titleId="host-workload-title"
          breadcrumbs={<span>Devices</span>}
        />
      </div>
    );

    expect(
      screen.getByRole('dialog', { name: 'A long workload name' })
    ).toBeInTheDocument();
    expect(screen.getByRole('heading')).toHaveAttribute(
      'title',
      'A long workload name'
    );
    expect(ref.current).toBe(screen.getByTestId('context-header'));
    expect(ref.current).toHaveClass('bg-background', 'custom-header');
    expect(ref.current).not.toHaveClass('bg-muted');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('banner')).not.toBeInTheDocument();
  });

  it('keeps the subject name separate from the breadcrumb trail and badges', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    render(
      <Sheet open onOpenChange={onOpenChange}>
        <SheetContent aria-labelledby="workload-title">
          <SheetContextHeader
            title="APX-SALES-WS33"
            titleId="workload-title"
            breadcrumbs={
              <Breadcrumb aria-label="Location">
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink render={<SheetClose />}>
                      All devices
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>PowerShell</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            }
            badges={
              <>
                <Tag>Administrator</Tag>
                <Tag variant="success">Online</Tag>
              </>
            }
            actions={<SheetCloseButton />}
          />
          <SheetDescription>Inspect the terminal.</SheetDescription>
        </SheetContent>
      </Sheet>
    );

    expect(
      screen.getByRole('dialog', { name: 'APX-SALES-WS33' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'APX-SALES-WS33' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('navigation', { name: 'Location' })
    ).toHaveTextContent('PowerShell');
    expect(screen.getByText('Administrator')).toBeInTheDocument();
    expect(screen.getByText('Online')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'All devices' }));
    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything());
  });

  it('renders the open sheet with its title, description, and footer', () => {
    render(<OpenSheet />);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Workload details')).toBeInTheDocument();
    expect(
      screen.getByText('Inspect the selected workload.')
    ).toBeInTheDocument();
    expect(screen.getByText('Footer')).toBeInTheDocument();
  });

  it('defaults to the right side', () => {
    render(<OpenSheet />);
    expect(screen.getByRole('dialog')).toHaveClass('right-0', 'inset-y-0');
  });

  it('anchors to the requested side', () => {
    render(<OpenSheet side="left" />);
    expect(screen.getByRole('dialog')).toHaveClass('left-0', 'inset-y-0');
  });

  it('drives the panel surface from the bridged semantic tokens', () => {
    render(<OpenSheet />);
    expect(screen.getByRole('dialog')).toHaveClass(
      'bg-muted',
      'text-foreground'
    );
  });

  it('exposes an accessible Close button', () => {
    render(<OpenSheet />);
    const close = screen.getByRole('button', { name: 'Close' });
    expect(close).toBeInTheDocument();
    expect(close).toHaveClass('text-muted-foreground');
  });

  it('forwards the ref to the popup element', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Sheet open>
        <SheetContent ref={ref}>
          <SheetTitle>Title</SheetTitle>
        </SheetContent>
      </Sheet>
    );
    expect(ref.current).toBeInstanceOf(HTMLElement);
  });

  it('opens from the trigger and closes via onOpenChange', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Sheet onOpenChange={onOpenChange}>
        <SheetTrigger>Open</SheetTrigger>
        <SheetContent>
          <SheetTitle>Title</SheetTitle>
          <SheetCloseButton />
        </SheetContent>
      </Sheet>
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything());
  });

  it('exports Details as an alias of Sheet', () => {
    expect(Details).toBe(Sheet);
  });
});
