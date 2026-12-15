'use client';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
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
  Tag,
} from '@acronis-platform/ui-react';

export function SheetDemo() {
  return (
    <Sheet>
      <SheetTrigger
        render={<Button variant="secondary">Open details</Button>}
      />
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>Workload details</SheetTitle>
          <SheetCloseButton />
        </SheetHeader>
        <SheetBody>
          <SheetDescription>
            Inspect and act on the selected workload without leaving the page.
          </SheetDescription>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
            <dt className="text-muted-foreground">Status</dt>
            <dd className="font-medium">Protected</dd>
            <dt className="text-muted-foreground">Last backup</dt>
            <dd className="font-medium">5 minutes ago</dd>
          </dl>
        </SheetBody>
        <SheetFooter>
          <SheetClose render={<Button variant="ghost">Close</Button>} />
          <Button>Edit</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export function SheetContextHeaderDemo() {
  return (
    <Sheet>
      <SheetTrigger
        render={<Button variant="secondary">Open workload sheet</Button>}
      />
      <SheetContent resizable className="w-full sm:max-w-3xl">
        <SheetContextHeader
          title="APX-SALES-WS33"
          breadcrumbs={
            <Breadcrumb aria-label="Workload navigation">
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink render={<SheetClose />}>
                    All devices
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>APX-SALES-WS33</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          }
          badges={
            <>
              <Tag>Apex Innovations</Tag>
              <Tag>Windows computer</Tag>
              <Tag variant="success">Online</Tag>
              <Tag variant="critical">Critical</Tag>
            </>
          }
          actions={<SheetCloseButton />}
        />
        <SheetBody>
          <SheetDescription>
            Inspect the selected workload without leaving the page.
          </SheetDescription>
        </SheetBody>
      </SheetContent>
    </Sheet>
  );
}
