import * as React from 'react';
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';

import { cn } from '@/lib/utils';
import { SheetContentContext } from './sheet-content-context';

export interface SheetContextHeaderProps extends Omit<
  React.ComponentPropsWithoutRef<'div'>,
  'children' | 'title'
> {
  /** Breadcrumb navigation rendered on the first row. */
  breadcrumbs: React.ReactNode;
  /** Primary heading for the sheet's subject, not the final breadcrumb. */
  title: string;
  /** Optional tags or badges next to the title. Wraps if the row runs out of room. */
  badges?: React.ReactNode;
  /** Optional host-owned controls such as the sheet's close button. */
  actions?: React.ReactNode;
  /** Heading ID for hosts that provide their own sheet container. */
  titleId?: string;
}

/** Two-row sheet chrome that can also be used outside a Base UI `Sheet`. */
export const SheetContextHeader = React.forwardRef<
  HTMLDivElement,
  SheetContextHeaderProps
>(
  (
    { className, breadcrumbs, title, badges, actions, titleId, ...props },
    ref
  ) => {
    const insideSheetContent = React.useContext(SheetContentContext);
    const Heading = insideSheetContent ? DialogPrimitive.Title : 'h2';

    return (
      <div
        ref={ref}
        className={cn(
          'flex shrink-0 flex-col gap-2 border-b border-border bg-muted p-4 text-foreground',
          className
        )}
        {...props}
      >
        <div className="flex min-w-0 items-center justify-between gap-2">
          <div className="min-w-0">{breadcrumbs}</div>
          {actions != null && (
            <div className="flex shrink-0 items-center gap-2">{actions}</div>
          )}
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <Heading
            id={titleId}
            title={title}
            className="ui-typography-headings-title min-w-0 truncate"
          >
            {title}
          </Heading>
          {badges}
        </div>
      </div>
    );
  }
);
SheetContextHeader.displayName = 'SheetContextHeader';
