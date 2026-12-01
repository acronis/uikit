/**
 * Generate Storybook stories from component specs.
 *
 * Drives output from each state's `kind` (see anatomy.yaml):
 *   - kind=prop     → static matrix / variations (snapshot by passing props)
 *   - kind=pseudo   → a story per CSS pseudo-state. `:hover`/`:active` emit
 *                     addon-ready `parameters.pseudo` (needs a pseudo-states
 *                     addon to paint); `:focus-visible` is driven by a real
 *                     `play` tab() so it works without one.
 *   - kind=internal → an Interaction `play` story that performs the real
 *                     interaction so the component lands in the after-interaction
 *                     state (e.g. Switch click → checked).
 *
 * Output: packages/ui-react/src/components/ui/<name>/__stories__/<name>.generated.stories.tsx
 * Run:    pnpm --filter @acronis-platform/ui-spec generate:stories
 *
 * NOTE (spike limitation): the state *axes* are spec-derived; the small
 * per-component "how to instantiate" hint below (sample content, aria-label) is
 * not yet in the spec — a future `story` hint in api.yaml would remove it.
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { listComponentNames, loadSpec } from '../lib/load';
import type { AnatomySpec, ApiSpec } from '../types';

const PKG_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const UI_REACT_UI = resolve(PKG_ROOT, '../ui-react/src/components/ui');

export interface RenderHint {
  sample?: string;
  extraImports?: string[];
  ariaLabel?: string;
  /** Fixed prop string applied to every generated instance, for components
   *  driven by props rather than children (e.g. CardFilter's `label`/`value`). */
  props?: string;
  /** Per-variant prop-string builder, used **instead of** the static `props`
   *  field in the plain Variants-loop branch (variants without a size axis).
   *  Called once per variant at generation time, so whatever it returns is
   *  written to the output file as literal text (Tailwind-scannable). Use it
   *  when an instance has to reference a variant-specific token (e.g.
   *  StepperItem's avatar label color). */
  variantProps?: (variant: string) => string;
  /** Extra props for the single-instance stories only (pseudo-states and
   *  transitions), never the variant matrix — which sets `variant` itself and
   *  would end up with a duplicate attribute. Use it when a pseudo-state only
   *  exists under one variant (e.g. Timeline's disclosure control is `tree`-only,
   *  so the hover / focus-visible stories have nothing to paint in `default`). */
  baseProps?: string;
  /** Root component/import to render when it differs from `index.component`
   *  (e.g. Resizable's root export is `ResizablePanelGroup`). */
  root?: string;
  /** Skip story generation entirely — for imperative components whose static
   *  render shows nothing (e.g. Toast: the region is empty until `toast()` is
   *  called, so a generated "All States" story is a blank snapshot). Such
   *  components rely on their hand-written stories for VR. */
  skip?: boolean;
  /** The spec's `disabled` prop lives on a child part (e.g. a Tabs trigger),
   *  not the root — so the generated States story must not render
   *  `<Root disabled>`. Such parts rely on hand-written stories for VR. */
  partDisabled?: boolean;
  /** Object-literal body for `meta.args`, for a component with a **required**
   *  prop (e.g. Timer's `value`). Every generated story supplies its own props
   *  through `render`, so these args are never read — but Storybook's types
   *  demand that a required prop be satisfiable from `meta.args`, and without
   *  them `satisfies Meta<typeof X>` fails typecheck. */
  metaArgs?: string;
  /** Show the rendered JSX in Storybook's code panel. */
  dynamicSource?: boolean;
  /** Element to hover or press when capturing a pseudo-state baseline. */
  pointerSnapshotSelector?: string;
}

const RENDER: Record<string, RenderHint> = {
  // The variant axis would render eight modals — each a portaled, fixed,
  // focus-trapping overlay — stacked at screen center, so an auto "All variants"
  // grid is a misleading (and focus-trap-fighting) snapshot. The hand-written
  // stories cover each variant in its own story (one clean modal per snapshot).
  dialog: { skip: true },
  avatar: {
    // No fixed `sample` (children) — letting `variant` drive the no-children
    // path is the point: `text` shows the default `label` ('SB'), `icon`
    // shows this fixed icon, so the grid actually demonstrates both.
    extraImports: [
      "import { UserIcon } from '@acronis-platform/icons-react/stroke-mono';",
    ],
    props: 'icon={<UserIcon size={16} />}',
  },
  button: { sample: 'Label' },
  'button-menu': { sample: 'Label' },
  chip: { sample: 'Label' },
  'card-filter': {
    extraImports: [
      "import { CircleInfoIcon } from '@acronis-platform/icons-react/stroke-mono';",
    ],
    props: 'label="Active filters" value="125" icon={<CircleInfoIcon />}',
  },
  // Each variant reads a different content slot, so supply all of them at once
  // and let the variant pick. `children` is deliberately omitted: only the
  // `card-*` variants consume it (as the nested card's parts), and a shared
  // sample would leak that markup into the other four variants.
  'card-section': {
    props:
      'content="Arbitrary section content." contentList={<div className="py-2 text-sm leading-6">Title — Description</div>} contentTable={<div className="px-4 py-2 text-sm leading-6">Table row</div>}',
  },
  'filter-cards': {
    extraImports: [
      "import { CardFilter } from '../../card-filter/card-filter';",
      "import { SquareDashedIcon } from '@acronis-platform/icons-react/stroke-mono';",
    ],
    sample: [
      '',
      '      <CardFilter label="Total assets" value="125" icon={<SquareDashedIcon />} />',
      '      <CardFilter label="Active filters" value="3" icon={<SquareDashedIcon />} />',
      '      <CardFilter label="Pending" variant="static-empty" />',
      '    ',
    ].join('\n'),
  },
  'filter-chips': {
    extraImports: [
      "import { FilterChipsList, FilterChipsReset } from '../filter-chips';",
      "import { Chip } from '../../chip/chip';",
      "import { SquareDashedIcon } from '@acronis-platform/icons-react/stroke-mono';",
    ],
    sample: [
      '',
      '      <FilterChipsList>',
      '        <Chip icon={<SquareDashedIcon size={16} />}>Label</Chip>',
      '        <Chip icon={<SquareDashedIcon size={16} />}>Label</Chip>',
      '        <Chip icon={<SquareDashedIcon size={16} />}>Label</Chip>',
      '        <FilterChipsReset />',
      '      </FilterChipsList>',
      '    ',
    ].join('\n'),
  },
  sheet: {
    props: 'defaultOpen',
    extraImports: [
      "import { SheetContent, SheetHeader, SheetTitle, SheetCloseButton, SheetBody, SheetDescription, SheetFooter } from '../sheet';",
      "import { Button } from '../../button';",
    ],
    sample: [
      '',
      '      <SheetContent>',
      '        <SheetHeader>',
      '          <SheetTitle>Workload details</SheetTitle>',
      '          <SheetCloseButton />',
      '        </SheetHeader>',
      '        <SheetBody>',
      '          <SheetDescription>Inspect the selected workload.</SheetDescription>',
      '        </SheetBody>',
      '        <SheetFooter>',
      '          <Button>Edit</Button>',
      '        </SheetFooter>',
      '      </SheetContent>',
      '    ',
    ].join('\n'),
  },
  'dialog-root': {
    // DialogRoot is the composable primitive spec (`sourceDir`-mapped to
    // `dialog/` — it has no `dialog-root/` folder of its own in ui-react) and
    // is internal-only: not exported from the package root, no Figma node.
    // Explicit here (rather than relying on `generate()`'s folder-existence
    // check to skip it) so this doesn't silently start emitting a generated
    // story if the generator is ever taught to resolve `sourceDir`.
    skip: true,
  },
  popover: {
    props: 'defaultOpen',
    extraImports: [
      "import { PopoverTrigger, PopoverContent, PopoverBody } from '../popover';",
    ],
    sample: [
      '',
      '      <PopoverTrigger>Open</PopoverTrigger>',
      '      <PopoverContent>',
      '        <PopoverBody>',
      '          <h4 className="font-medium leading-none">Dimensions</h4>',
      '          <p className="text-sm text-muted-foreground">Set the dimensions for the layer.</p>',
      '        </PopoverBody>',
      '      </PopoverContent>',
      '    ',
    ].join('\n'),
  },
  tabs: {
    partDisabled: true,
    props: 'defaultValue="account"',
    extraImports: [
      "import { TabsList, TabsTrigger, TabsContent } from '../tabs';",
    ],
    sample: [
      '',
      '      <TabsList className="grid w-[400px] grid-cols-2">',
      '        <TabsTrigger value="account">Account</TabsTrigger>',
      '        <TabsTrigger value="password">Password</TabsTrigger>',
      '      </TabsList>',
      '      <TabsContent value="account">Account settings</TabsContent>',
      '      <TabsContent value="password">Password settings</TabsContent>',
      '    ',
    ].join('\n'),
  },
  table: {
    extraImports: [
      "import { TableHeader, TableBody, TableRow, TableHead, TableCell, TableCaption } from '../table';",
    ],
    sample: [
      '',
      '      <TableCaption>Recent invoices</TableCaption>',
      '      <TableHeader>',
      '        <TableRow>',
      '          <TableHead sortable sortDirection="asc">Invoice</TableHead>',
      '          <TableHead>Status</TableHead>',
      '          <TableHead className="text-right">Amount</TableHead>',
      '        </TableRow>',
      '      </TableHeader>',
      '      <TableBody>',
      '        <TableRow>',
      '          <TableCell>INV001</TableCell>',
      '          <TableCell>Paid</TableCell>',
      '          <TableCell className="text-right">$250.00</TableCell>',
      '        </TableRow>',
      '        <TableRow selected>',
      '          <TableCell>INV002</TableCell>',
      '          <TableCell>Pending</TableCell>',
      '          <TableCell className="text-right">$150.00</TableCell>',
      '        </TableRow>',
      '      </TableBody>',
      '    ',
    ].join('\n'),
  },
  'dropdown-menu': {
    props: 'defaultOpen',
    extraImports: [
      "import { ButtonMenu } from '../../button-menu';",
      "import { DropdownMenuTrigger, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem } from '../dropdown-menu';",
    ],
    sample: [
      '',
      '      <DropdownMenuTrigger render={<ButtonMenu variant="secondary">Actions</ButtonMenu>} />',
      '      <DropdownMenuContent>',
      '        <DropdownMenuGroup>',
      '          <DropdownMenuItem>Profile</DropdownMenuItem>',
      '          <DropdownMenuItem>Settings</DropdownMenuItem>',
      '          <DropdownMenuItem>Log out</DropdownMenuItem>',
      '        </DropdownMenuGroup>',
      '      </DropdownMenuContent>',
      '    ',
    ].join('\n'),
  },
  empty: {
    extraImports: [
      "import { EmptyIcon, EmptyHeader, EmptyTitle, EmptyDescription } from '../empty';",
      "import { InboxIcon } from '@acronis-platform/icons-react/stroke-mono';",
    ],
    sample: [
      '',
      '      <EmptyIcon>',
      '        <InboxIcon />',
      '      </EmptyIcon>',
      '      <EmptyHeader>',
      '        <EmptyTitle>No messages</EmptyTitle>',
      '        <EmptyDescription>You have no messages yet.</EmptyDescription>',
      '      </EmptyHeader>',
      '    ',
    ].join('\n'),
  },
  'empty-overlay': {
    extraImports: [
      "import { InboxIcon } from '@acronis-platform/icons-react/stroke-mono';",
    ],
    props:
      'icon={<InboxIcon />} title="No object yet" description="Short description."',
    // `title` is required, so Storybook's types need it satisfiable from
    // `meta.args` even though the story sets it in `render`.
    metaArgs: "title: 'No object yet'",
  },
  card: {
    extraImports: [
      "import { CardHeader, CardContent, CardFooter } from '../card';",
    ],
    sample: [
      '',
      '      <CardHeader title="Backup status" description="Last run 5 minutes ago." hasDescription />',
      '      <CardContent>All workloads protected.</CardContent>',
      '      <CardFooter>Footer</CardFooter>',
      '    ',
    ].join('\n'),
  },
  // The variant axis only changes the *content* layout, so the sample has to
  // supply real body children (and, for `column2-70-30`, the second column)
  // or three of the four snapshots would look identical.
  section: {
    extraImports: [
      "import { SectionHeader, SectionContent } from '../section';",
      "import { Card, CardHeader, CardContent } from '../../card';",
    ],
    sample: [
      '',
      '      <SectionHeader title="Protection" description="3 plans applied to 24 workloads." hasDescription />',
      '      <SectionContent secondaryContent={<Card><CardHeader title="Quota" /><CardContent className="pt-4">1.2 TB of 2 TB used.</CardContent></Card>}>',
      '        <Card><CardHeader title="Backup" /><CardContent className="pt-4">Nightly at 02:00.</CardContent></Card>',
      '        <Card><CardHeader title="Replication" /><CardContent className="pt-4">Every 4 hours.</CardContent></Card>',
      '        <Card><CardHeader title="Archive" /><CardContent className="pt-4">Monthly to cold storage.</CardContent></Card>',
      '      </SectionContent>',
      '    ',
    ].join('\n'),
  },
  'scroll-area': {
    props:
      'className="h-48 w-64 rounded-md border border-border [&_[data-slot=scroll-area-scrollbar]]:opacity-100"',
    sample: [
      '',
      '      <div className="flex flex-col gap-2 p-4">',
      '        {Array.from({ length: 16 }, (_, i) => (',
      '          <div key={i} className="rounded-md bg-[var(--ui-background-surface-secondary)] px-3 py-2 text-sm">',
      '            Item {i + 1}',
      '          </div>',
      '        ))}',
      '      </div>',
      '    ',
    ].join('\n'),
  },
  'widget-placeholder': {
    extraImports: [
      "import { WidgetPlaceholderHeader, WidgetPlaceholderIcon, WidgetPlaceholderTitle, WidgetPlaceholderContent, WidgetPlaceholderImage, WidgetPlaceholderText, WidgetPlaceholderAction } from '../widget-placeholder';",
      "import { ChartBarVerticalIcon } from '@acronis-platform/icons-react/stroke-mono';",
    ],
    sample: [
      '',
      '      <WidgetPlaceholderHeader>',
      '        <WidgetPlaceholderIcon><ChartBarVerticalIcon /></WidgetPlaceholderIcon>',
      '        <WidgetPlaceholderTitle>Backup statistics</WidgetPlaceholderTitle>',
      '      </WidgetPlaceholderHeader>',
      '      <WidgetPlaceholderContent>',
      '        <WidgetPlaceholderImage><ChartBarVerticalIcon /></WidgetPlaceholderImage>',
      '        <WidgetPlaceholderText>No data available yet</WidgetPlaceholderText>',
      '        <WidgetPlaceholderAction>Set up backup plan</WidgetPlaceholderAction>',
      '      </WidgetPlaceholderContent>',
      '    ',
    ].join('\n'),
  },
  'button-icon': {
    sample: '<PlusIcon />',
    extraImports: [
      "import { PlusIcon } from '@acronis-platform/icons-react/stroke-mono';",
    ],
    ariaLabel: 'Action',
  },
  switch: { ariaLabel: 'Toggle' },
  checkbox: { ariaLabel: 'Accept' },
  radio: {
    ariaLabel: 'Plan',
    extraImports: ["import { Radio } from '../radio';"],
    sample: [
      '',
      '      <Radio value="a" aria-label="Option A" />',
      '      <Radio value="b" aria-label="Option B" />',
      '    ',
    ].join('\n'),
  },
  input: { ariaLabel: 'Email' },
  'input-date-picker': { props: 'label="Due" placeholder="Pick a date"' },
  'input-num-picker': { props: 'label="Quantity" defaultValue={1}' },
  'input-search': { props: 'label="Find" placeholder="Search table"' },
  'input-select': {
    extraImports: [
      "import { InputSelectField, InputSelectLabel, InputSelectTrigger, InputSelectValue, InputSelectContent, InputSelectItem } from '../input-select';",
    ],
    sample: [
      '',
      '      <InputSelectField>',
      '        <InputSelectLabel>Fruit</InputSelectLabel>',
      '        <InputSelectTrigger>',
      '          <InputSelectValue placeholder="Select an option" />',
      '        </InputSelectTrigger>',
      '      </InputSelectField>',
      '      <InputSelectContent>',
      '        <InputSelectItem value="apple">Apple</InputSelectItem>',
      '        <InputSelectItem value="banana">Banana</InputSelectItem>',
      '      </InputSelectContent>',
      '    ',
    ].join('\n'),
  },
  'input-text': { props: 'label="Email" placeholder="you@example.com"' },
  'input-text-area': {
    props: 'label="Bio" placeholder="Tell us about yourself"',
  },
  link: { sample: 'Link', props: 'href="#"' },
  search: { ariaLabel: 'Search' },
  tooltip: {
    extraImports: [
      "import { TooltipTrigger, TooltipContent } from '../tooltip';",
    ],
    sample: [
      '',
      '      <TooltipTrigger>Hover me</TooltipTrigger>',
      '      <TooltipContent>Helpful hint</TooltipContent>',
      '    ',
    ].join('\n'),
  },
  tag: { sample: 'Label' },
  select: {
    extraImports: [
      "import { SelectTrigger, SelectValue, SelectContent, SelectItem } from '../select';",
    ],
    sample: [
      '',
      '      <SelectTrigger aria-label="Fruit">',
      '        <SelectValue placeholder="Select an option" />',
      '      </SelectTrigger>',
      '      <SelectContent>',
      '        <SelectItem value="apple">Apple</SelectItem>',
      '        <SelectItem value="banana">Banana</SelectItem>',
      '      </SelectContent>',
      '    ',
    ].join('\n'),
  },
  'sidebar-primary': {
    // A multi-part composition (Header/Content/Footer/Section/Menu/MenuItem)
    // where the auto-generated zero-arg render doesn't reflect real usage —
    // `icon` is required on every MenuItem, and the CollapseTrigger's rotating
    // icon / collapsed-tooltip wiring needs real context to demonstrate. VR is
    // covered by the hand-written `FullDemo` story.
    skip: true,
  },
  'sidebar-secondary': {
    ariaLabel: 'Section navigation',
    extraImports: [
      "import { SidebarSecondaryHeader, SidebarSecondaryContent, SidebarSecondaryFooter, SidebarSecondarySection, SidebarSecondarySectionLabel, SidebarSecondaryMenu, SidebarSecondaryMenuItem, SidebarSecondaryMenuItemExtras } from '../sidebar-secondary';",
      "import { LayoutGridIcon, SquareIcon } from '@acronis-platform/icons-react/stroke-mono';",
    ],
    sample: [
      '',
      '      <SidebarSecondaryHeader label="Protection" />',
      '      <SidebarSecondaryContent>',
      '        <SidebarSecondarySection>',
      '          <SidebarSecondarySectionLabel>Overview</SidebarSecondarySectionLabel>',
      '          <SidebarSecondaryMenu>',
      '            <SidebarSecondaryMenuItem href="#" icon={<LayoutGridIcon />} selected extras={<SidebarSecondaryMenuItemExtras variant="externalLink" />}>',
      '              Dashboard',
      '            </SidebarSecondaryMenuItem>',
      '            <SidebarSecondaryMenuItem href="#" icon={<SquareIcon />}>',
      '              Policies',
      '            </SidebarSecondaryMenuItem>',
      '          </SidebarSecondaryMenu>',
      '        </SidebarSecondarySection>',
      '      </SidebarSecondaryContent>',
      '      <SidebarSecondaryFooter>',
      '        <SidebarSecondaryMenu>',
      '          <SidebarSecondaryMenuItem href="#">Settings</SidebarSecondaryMenuItem>',
      '        </SidebarSecondaryMenu>',
      '      </SidebarSecondaryFooter>',
      '    ',
    ].join('\n'),
  },
  toast: {
    // Imperative: the region is empty until `toast()` is called, so a generated
    // "All States" story would be a blank snapshot. VR is covered by the
    // hand-written stories (Default / Variants / WithActions / TitleOnly /
    // Loading / Localized).
    skip: true,
  },
  'data-table': {
    // Generic with required `columns`/`data` (TanStack column defs) — there's no
    // meaningful zero-arg render. VR is covered by the hand-written stories.
    skip: true,
  },
  chart: {
    // A recharts composition: ChartContainer needs a sized box and a plot built
    // from recharts primitives — no meaningful zero-arg render. VR is covered by
    // the hand-written stories (Bars / Lines / Areas / Pies / StackedBars).
    skip: true,
  },
  'area-chart': {
    // Data-driven: requires data / config / dataKeys / xKey + a sized box, so a
    // zero-arg render is meaningless. VR is covered by the hand-written stories
    // (Single / Stacked / SolidFill / NoChrome + TooltipOpen, plus long
    // rotated categories at -45° and +45°).
    skip: true,
  },
  'bar-chart': {
    // Data-driven: requires data / config / dataKeys / xKey + a sized box, so a
    // zero-arg render is meaningless. VR is covered by the hand-written stories
    // (Vertical/Horizontal × Grouped/Stacked + TooltipOpen, plus long
    // rotated categories at -45° and +45°).
    skip: true,
  },
  'pie-chart': {
    // Data-driven: requires data / config / dataKey / nameKey + a sized box, so
    // a zero-arg render is meaningless. VR is covered by the hand-written
    // stories (Pie / Donut / NoChrome + TooltipOpen).
    skip: true,
  },
  'line-chart': {
    // Data-driven: requires data / config / dataKeys / xKey + a sized box, so a
    // zero-arg render is meaningless. VR is covered by the hand-written stories
    // (SingleLine / MultiLine / Linear / Stepped / Dashed + TooltipOpen, plus
    // long rotated categories at -45° and +45°).
    skip: true,
  },
  'scatter-chart': {
    // Data-driven: requires series / config / xKey / yKey + a sized box, so a
    // zero-arg render is meaningless. VR is covered by the hand-written stories
    // (Grouped / Bubble / TriangleMarkers / NoChrome + TooltipOpen, plus long
    // rotated categories at -45° and +45°).
    skip: true,
  },
  'composed-chart': {
    // Data-driven: requires data / config / series / xKey + a sized box, so a
    // zero-arg render is meaningless. VR is covered by the hand-written stories
    // (BarPlusLine / BarAreaLine / NoChrome + TooltipOpen, plus long rotated
    // categories at -45° and +45°).
    skip: true,
  },
  'funnel-chart': {
    // Data-driven: requires data / config / dataKey / nameKey + a sized box, so
    // a zero-arg render is meaningless. VR is covered by the hand-written
    // stories (Triangle / Rectangle / NoChrome + TooltipOpen).
    skip: true,
  },
  histogram: {
    // Data-driven: requires values / config + a sized box, so a zero-arg render
    // is meaningless. VR is covered by the hand-written stories (Default /
    // FewBins / ManyBins / NoChrome + TooltipOpen, plus long rotated categories
    // at -45° and +45°).
    skip: true,
  },
  'confidence-cone': {
    // Data-driven: requires data / config / field keys + a sized box, so a
    // zero-arg render is meaningless. VR is covered by the hand-written stories
    // (Default / NoChrome + TooltipOpen, plus long rotated categories at -45°
    // and +45°).
    skip: true,
  },
  'radar-chart': {
    // Data-driven: requires data / config / dataKeys / angleKey + a sized box, so
    // a zero-arg render is meaningless. VR is covered by the hand-written stories
    // (Polygon / Circle / NoChrome + TooltipOpen).
    skip: true,
  },
  'radial-bar-chart': {
    // Data-driven: requires data / config / dataKey / nameKey + a sized box, so a
    // zero-arg render is meaningless. VR is covered by the hand-written stories
    // (FullCircle / Gauge / NoChrome + TooltipOpen).
    skip: true,
  },
  treemap: {
    // Data-driven: requires data / config / dataKey / nameKey + a sized box, so a
    // zero-arg render is meaningless. VR is covered by the hand-written stories
    // (Default / WideAspect / NoChrome). No open-tooltip story: recharts' Treemap
    // tooltip is hover-only and can't be opened statically via defaultIndex.
    skip: true,
  },
  'chart-state': {
    // `state` is a required prop with no meaningful zero-arg render. VR is
    // covered by the hand-written stories (Loading / Empty / Error /
    // ErrorWithRetry / CustomMessage).
    skip: true,
  },
  field: {
    // A multi-part composition: Field needs a label + control + description as
    // children to render meaningfully. VR is covered by the hand-written stories
    // (Default / WithError / Disabled / Horizontal / CheckboxGroup / Grouped).
    skip: true,
  },
  form: {
    // A <form> that needs Field children + a submit control to render anything
    // meaningful. VR is covered by the hand-written stories (Default /
    // WithServerErrors).
    skip: true,
  },
  alert: {
    // A composition needing AlertIcon/AlertContent/AlertText/AlertTitle children
    // to render meaningfully, and the banner has a 384px min-width — the
    // generator's flex-row variant grid would lay five of them side by side.
    // VR is covered by the hand-written stories (Default / AllVariants /
    // TitleOnly / WithActions / NotDismissable / Localized).
    skip: true,
  },
  skeleton: {
    // A bare sized box — meaningful only with a caller-supplied size className.
    // VR is covered by the hand-written stories (Default / Card).
    skip: true,
  },
  combobox: {
    // A multi-part composition needing items + input + list children to render
    // meaningfully. VR is covered by the hand-written stories (Default / Open).
    skip: true,
  },
  collapsible: {
    // A disclosure needing a trigger + panel children. VR is covered by the
    // hand-written story (Default).
    skip: true,
  },
  'accordion-container': {
    // A disclosure primitive needing a trigger + panel composition to render
    // meaningfully. VR is covered by the hand-written stories (the three
    // isCollapsable states: false / true-expanded / true-collapsed).
    skip: true,
  },
  slider: {
    // Needs a bounded-width wrapper to render meaningfully. VR is covered by the
    // hand-written stories (Default / Range / Disabled).
    skip: true,
  },
  'number-field': {
    // A composition needing Group/Input/stepper children. VR is covered by the
    // hand-written stories (Default / Disabled).
    skip: true,
  },
  'toggle-group': {
    // A composition needing ToggleGroupItem children. VR is covered by the
    // hand-written stories (Default / StandaloneToggle / Disabled).
    skip: true,
  },
  pagination: {
    // A composition needing content/item/link children. VR is covered by the
    // hand-written story (Default).
    skip: true,
  },
  stack: {
    // A layout primitive — needs child boxes to render meaningfully. VR is covered
    // by the hand-written stories (Vertical / Horizontal).
    skip: true,
  },
  grid: {
    // A layout primitive — needs child cells to render meaningfully. VR is covered
    // by the hand-written story (Default).
    skip: true,
  },
  'app-shell': {
    // A full-page layout scaffold needing slotted children. VR is covered by the
    // hand-written story (Default).
    skip: true,
  },
  'page-header': {
    // A composition needing title/actions/etc. children. VR is covered by the
    // hand-written stories (Default / WithBreadcrumbAndDescription).
    skip: true,
  },
  'page-content': {
    // A padded content region — needs children to render meaningfully. VR is
    // covered by the hand-written story (Default).
    skip: true,
  },
  wizard: {
    // A page-template scaffold, like `page-header` / `app-shell` /
    // `auth-layout` above: no props, no `cva` variants, and `states: []`, so the
    // generated "All States" story has literally no axis to enumerate — it would
    // emit the hand-written `Default` story a second time, inside a centered
    // `display: flex` row that squashes a full-height sticky-header template.
    // That is a duplicate VR baseline, not extra coverage. VR is covered by the
    // hand-written stories (Default / WithoutSubtitle / WithoutStepper /
    // LastStep).
    skip: true,
  },
  'auth-layout': {
    // A centered-card layout needing a card + form children. VR is covered by the
    // hand-written story (SignIn).
    skip: true,
  },
  accordion: {
    // A composition needing item/trigger/panel children. VR is covered by the
    // hand-written stories (Default / Multiple).
    skip: true,
  },
  toolbar: {
    // A layout wrapper needing Button/ButtonMenu action children. VR is
    // covered by the hand-written stories (Default / MoreActions / Disabled).
    skip: true,
  },
  'dialog-footer-default': {
    // A layout wrapper needing Button action children, with no `variant`/`size`
    // prop of its own (the Figma variant is structural, not a prop — see
    // anatomy.yaml). VR is covered by the hand-written stories (Default /
    // WithDescription / WithLink).
    skip: true,
  },
  'progress-circle': {
    // Driven by `value`; render a representative filled ring (per size grid).
    props: 'value={75} showValue',
  },
  'description-list': {
    extraImports: [
      "import { DescriptionListItem, DescriptionListLabel, DescriptionListValue, DescriptionListValueDescription } from '../description-list';",
    ],
    sample: [
      '',
      '      <DescriptionListItem>',
      '        <DescriptionListLabel>Backup</DescriptionListLabel>',
      '        <DescriptionListValue>',
      '          <div>',
      '            Success',
      '            <DescriptionListValueDescription>150GB backed up</DescriptionListValueDescription>',
      '          </div>',
      '        </DescriptionListValue>',
      '      </DescriptionListItem>',
      '    ',
    ].join('\n'),
  },
  resizable: {
    root: 'ResizablePanelGroup',
    ariaLabel: 'Resizable example',
    extraImports: [
      "import { ResizablePanel, ResizableHandle } from '../resizable';",
    ],
    sample: [
      '',
      '      <ResizablePanel defaultSize={50}>One</ResizablePanel>',
      '      <ResizableHandle />',
      '      <ResizablePanel defaultSize={50}>Two</ResizablePanel>',
      '    ',
    ].join('\n'),
  },
  timeline: {
    extraImports: [
      "import { CircleInfoIcon } from '@acronis-platform/icons-react/stroke-mono';",
      // Relative to the generated file's `__stories__/` directory.
      "import { Tag } from '../../tag';",
    ],
    // The shared `Variants` wrapper is a flex row, and Timeline fills its container:
    // without a fixed width the two variants would squeeze each other until the
    // cards collapse. `shrink-0` keeps each at a readable width and lets them wrap.
    props: 'className="w-[520px] shrink-0"',
    // The disclosure control only exists under `variant="tree"`, so the
    // pseudo-state stories have to render that variant or they paint nothing.
    baseProps: 'variant="tree"',
    // Timeline is driven by children, and an empty `<Timeline />` snapshots as a
    // blank box. The generator can only drive *root* props, and Timeline's real
    // axes (`level`, `branchStart`, `connector`) all live on `Timeline.Item` — so
    // the only way a generated snapshot covers the anatomy is for this sample to
    // exercise it directly. It descends L1 → L2 → L3 and back to L1, which paints
    // every part in one shot: both marker shapes, a tag, a timestamp, a
    // description, the elbow at two depths, a derived connector that stops at the
    // end of each branch, the divider, and the card body.
    //
    // Nothing here opts into collapsing: under `tree` the rows that have
    // descendants derive their own control, which is exactly what the hover /
    // focus-visible stories need to paint.
    sample: [
      '',
      '      <Timeline.Item',
      '        icon={<CircleInfoIcon />}',
      '        title="Title"',
      '        tag={<Tag variant="warning">Tag</Tag>}',
      '        timestamp="Dec 22, 08:30 AM"',
      '        description="Description"',
      '      >',
      "        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 24, padding: '8px 16px' }}>",
      '          <span>Section title</span>',
      '          <span style={{ fontWeight: 500 }}>Section description</span>',
      '        </div>',
      '      </Timeline.Item>',
      '      <Timeline.Item',
      '        level={2}',
      '        branchStart',
      '        icon={<CircleInfoIcon />}',
      '        title="Title"',
      '        tag={<Tag variant="warning">Tag</Tag>}',
      '        timestamp="Dec 22, 08:31 AM"',
      '        description="Description"',
      '      />',
      '      <Timeline.Item',
      '        level={3}',
      '        branchStart',
      '        icon={<CircleInfoIcon />}',
      '        title="Title"',
      '        timestamp="Dec 22, 08:32 AM"',
      '        description="Description"',
      '      />',
      '      <Timeline.Item',
      '        level={3}',
      '        icon={<CircleInfoIcon />}',
      '        title="Title"',
      '        timestamp="Dec 22, 08:33 AM"',
      '        description="Description"',
      '      />',
      '      <Timeline.Item',
      '        icon={<CircleInfoIcon />}',
      '        title="Title"',
      '        timestamp="Dec 22, 09:00 AM"',
      '        description="Description"',
      '      />',
      '    ',
    ].join('\n'),
  },
  // Icon-only items carry the whole visual: with no children the group renders
  // as an empty 4px-tall box, so the sample composes three real actions. The
  // container needs an accessible name of its own (the component ships no
  // default `aria-label` — see its accessibility.md).
  'button-group': {
    ariaLabel: 'View mode',
    extraImports: [
      "import { ButtonGroupItem } from '../button-group';",
      "import { LayoutGridIcon, LayoutTableIcon, ListIcon } from '@acronis-platform/icons-react/stroke-mono';",
    ],
    sample: [
      '',
      '      <ButtonGroupItem aria-label="List view">',
      '        <ListIcon size={16} />',
      '      </ButtonGroupItem>',
      '      <ButtonGroupItem aria-label="Grid view">',
      '        <LayoutGridIcon size={16} />',
      '      </ButtonGroupItem>',
      '      <ButtonGroupItem aria-label="Table view">',
      '        <LayoutTableIcon size={16} />',
      '      </ButtonGroupItem>',
      '    ',
    ].join('\n'),
  },
  breadcrumb: {
    ariaLabel: 'breadcrumb',
    extraImports: [
      "import { BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator } from '../breadcrumb';",
    ],
    sample: [
      '',
      '      <BreadcrumbList>',
      '        <BreadcrumbItem>',
      '          <BreadcrumbLink href="#">Home</BreadcrumbLink>',
      '        </BreadcrumbItem>',
      '        <BreadcrumbSeparator />',
      '        <BreadcrumbItem>',
      '          <BreadcrumbLink href="#">Products</BreadcrumbLink>',
      '        </BreadcrumbItem>',
      '        <BreadcrumbSeparator />',
      '        <BreadcrumbItem>',
      '          <BreadcrumbPage>Settings</BreadcrumbPage>',
      '        </BreadcrumbItem>',
      '      </BreadcrumbList>',
      '    ',
    ].join('\n'),
  },
  // `TreeItem` has no `variant`/`size` axis, so the generator falls through to a
  // single `States` instance — and an undriven row is a bare chevron plus the
  // default title. Turn the optional slots on so the snapshot actually covers
  // the anatomy, and give the extras slot real content (an empty slot is a 16px
  // void). `selected` is the only prop-driven look, and it is not an axis the
  // generator enumerates, so the hand-written stories carry it. `tabIndex={0}`
  // makes the row itself the first tab stop: the row sets no `tabIndex` of its
  // own (see tree-item.tsx), so without this the generated `FocusVisible`
  // story's single `userEvent.tab()` lands on the nested `Checkbox` instead —
  // the only other focusable element — and paints the checkbox's ring, not the
  // row's.
  'tree-item': {
    dynamicSource: true,
    pointerSnapshotSelector: '[data-slot="tree-item"]',
    extraImports: [
      "import { Tag } from '../../tag';",
      "import { FolderIcon } from '@acronis-platform/icons-react/stroke-mono';",
    ],
    props:
      'title="All workloads" hasIcon icon={<FolderIcon size={16} />} hasCheckbox tabIndex={0} className="w-72"',
    sample: ['', '      <Tag variant="info">24</Tag>', '    '].join('\n'),
  },
  tree: {
    dynamicSource: true,
    props: 'nodes={nodes} defaultExpandedIds={["cloud"]} className="w-72"',
    ariaLabel: 'Workloads',
    metaArgs: 'nodes',
    extraImports: ["import { nodes } from './tree-fixtures';"],
  },
  'stepper-item': {
    // `avatar` is a required element slot, and `label` is a prop rather than
    // children — the generator can only drive root props, so both are fixed here
    // or every generated instance renders an empty, unlabelled box.
    extraImports: ["import { Avatar, AvatarFallback } from '../../avatar';"],
    props:
      'label="Step name" avatar={<Avatar color="blue" className="[box-shadow:none] text-[var(--ui-stepper-item-current-label-color)]"><AvatarFallback>1</AvatarFallback></Avatar>}',
    // The avatar is a filled container inside the step, so its own ring is
    // suppressed; `current`/`future` additionally inherit the step's label color
    // so the fallback initial matches the variant. Built per variant so the
    // token name lands in the output as a literal Tailwind can scan.
    variantProps: (v) =>
      `label="Step name" avatar={<Avatar color="blue" className="[box-shadow:none]${v === 'completed' ? '' : ` text-[var(--ui-stepper-item-${v}-label-color)]`}"><AvatarFallback>1</AvatarFallback></Avatar>}`,
    // `avatar` is required, so the meta has to carry it for the type to check.
    metaArgs:
      'avatar: <Avatar color="blue" className="[box-shadow:none]"><AvatarFallback>1</AvatarFallback></Avatar>',
  },
  stepper: {
    // Three required content props feed the compact summary, and the wide row is
    // driven by children — the generator can supply neither on its own, so a
    // representative sequence is fixed here. Both layouts are always rendered
    // (the switch is a CSS media query), so this one instance covers both.
    extraImports: [
      "import { Avatar, AvatarFallback } from '../../avatar';",
      "import { StepperItem } from '../../stepper-item';",
    ],
    props:
      'currentStep={2} totalSteps={3} current="Choose a plan" next="Confirm and pay"',
    sample: [
      '',
      '      <StepperItem variant="completed" label="Create an account" avatar={<Avatar color="green" className="[box-shadow:none]"><AvatarFallback>1</AvatarFallback></Avatar>} />',
      '      <StepperItem variant="current" label="Choose a plan" avatar={<Avatar color="blue" className="[box-shadow:none] text-[var(--ui-stepper-item-current-label-color)]"><AvatarFallback>2</AvatarFallback></Avatar>} />',
      '      <StepperItem variant="future" label="Confirm and pay" avatar={<Avatar color="gray" className="[box-shadow:none] text-[var(--ui-stepper-item-future-label-color)]"><AvatarFallback>3</AvatarFallback></Avatar>} />',
      '    ',
    ].join('\n'),
    // `currentStep`/`totalSteps`/`current` are required, so the meta has to carry
    // them for `StoryObj<typeof meta>` to type-check on the render-only stories.
    metaArgs: "currentStep: 2, totalSteps: 3, current: 'Choose a plan'",
  },
  'dialog-welcome': {
    // A portaled, focus-trapping modal, like `Dialog` — an auto "All variants"
    // grid would stack two stacked modals at screen center. VR is covered by
    // the hand-written stories (Carousel / CarouselMiddleSlide /
    // CarouselLastSlide / CarouselWithImages / Single).
    skip: true,
  },
  'dialog-footer-carousel': {
    // `slideCount`/`selectedIndex` default to 1/0 — fix them to a
    // representative 3-slide carousel so the generated `variant` matrix
    // renders a real dot indicator instead of a single dot.
    props: 'slideCount={3} selectedIndex={0}',
  },
  'carousel-dialog': {
    // `slideCount`/`selectedIndex` default to 1/0 — fix them to a
    // representative 3-slide carousel so the generated `variant` matrix
    // renders a real dot indicator instead of a single dot.
    props: 'slideCount={3} selectedIndex={0}',
  },
  // `value` is required and the actions are children, so an undriven `<Timer />`
  // would snapshot as an empty box. The sample is the design's own composition
  // (pause / rename / add), which also paints the divider — that only exists
  // when the timer has actions.
  timer: {
    extraImports: [
      // Relative to the generated file's `__stories__/` directory.
      "import { ButtonGroupItem } from '../../button-group';",
      "import { CirclePauseIcon, PencilIcon, PlusIcon } from '@acronis-platform/icons-react/stroke-mono';",
    ],
    props: 'value="12:01:45"',
    // `value` is required, so Storybook's types need it satisfiable from
    // `meta.args` even though the story sets it in `render`.
    metaArgs: "value: '12:01:45'",
    sample: [
      '',
      '      <ButtonGroupItem aria-label="Pause">',
      '        <CirclePauseIcon size={16} />',
      '      </ButtonGroupItem>',
      '      <ButtonGroupItem aria-label="Rename">',
      '        <PencilIcon size={16} />',
      '      </ButtonGroupItem>',
      '      <ButtonGroupItem aria-label="Add entry">',
      '        <PlusIcon size={16} />',
      '      </ButtonGroupItem>',
      '    ',
    ].join('\n'),
  },
};

const HEADER =
  '// AUTO-GENERATED from @acronis-platform/ui-spec — DO NOT EDIT.\n' +
  '// Regenerate: pnpm --filter @acronis-platform/ui-spec generate:stories\n' +
  '// `:hover` / `:active` stories require a Storybook pseudo-states addon to paint.\n';

const PSEUDO_KEY: Record<string, string> = {
  ':hover': 'hover',
  ':active': 'active',
  ':focus': 'focus',
};

function enumMembers(api: ApiSpec, prop: string): string[] {
  const p = api.contract.properties.find((x) => x.name === prop);
  if (!p) return [];
  return [...p.type.matchAll(/'([^']+)'/g)].map((m) => m[1]);
}

const hasProp = (api: ApiSpec, name: string): boolean =>
  api.contract.properties.some((p) => p.name === name);

const arr = (values: string[]): string =>
  `[${values.map((v) => `'${v}'`).join(', ')}] as const`;

const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

export function buildStories(
  comp: string,
  api: ApiSpec,
  anatomy: AnatomySpec,
  hint: RenderHint
): { body: string; needsPlay: boolean } {
  const variants = enumMembers(api, 'variant');
  const sizes = enumMembers(api, 'size');
  const label =
    (hint.ariaLabel ? ` aria-label="${hint.ariaLabel}"` : '') +
    (hint.props ? ` ${hint.props}` : '');
  const children = hint.sample ?? '';
  const inst = (props: string) =>
    children ? `<${comp}${props}>${children}</${comp}>` : `<${comp}${props} />`;
  const base = inst(label + (hint.baseProps ? ` ${hint.baseProps}` : ''));
  const supportsRootDisabled = hasProp(api, 'disabled') && !hint.partDisabled;

  const parts: string[] = [];

  // ── kind=prop: static matrix / variations ──
  if (variants.length && sizes.length) {
    parts.push(`const VARIANTS = ${arr(variants)};
const SIZES = ${arr(sizes)};

export const Matrix: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: \`repeat(\${SIZES.length + 1}, max-content)\`,
        gap: 12,
        alignItems: 'center',
      }}
    >
      <span />
      {SIZES.map((s) => (
        <span key={s} style={{ fontSize: 12, opacity: 0.6 }}>
          {s}
        </span>
      ))}
      {VARIANTS.flatMap((v) => [
        <span key={\`\${v}-label\`} style={{ fontSize: 12, opacity: 0.6 }}>
          {v}
        </span>,
        ...SIZES.map((s) => ${inst(label + ' key={`${v}-${s}`} variant={v} size={s}')}),
      ])}
    </div>
  ),
};`);
    // Only emit the all-variants Disabled grid when `disabled` applies to the
    // root component (e.g. Button does; Tag and Tabs do not).
    if (supportsRootDisabled) {
      parts.push(`export const Disabled: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
      {VARIANTS.map((v) => ${inst(label + ' key={v} variant={v} disabled')})}
    </div>
  ),
};`);
    }
  } else if (variants.length) {
    // Variants but no size axis (e.g. Button has a single size): list each variant.
    // With a `variantProps` hint the loop is unrolled at generation time: each
    // variant's prop string differs, and unrolling is what keeps any Tailwind
    // class it emits a literal in the output file (a runtime `VARIANTS.map`
    // would leave a template literal Tailwind cannot scan).
    const { variantProps } = hint;
    // Per-variant prop string: the aria-label is prepended exactly as the shared
    // `label` does, so a hint carrying both `ariaLabel` and `variantProps` keeps
    // its label instead of silently dropping it.
    const variantLabel = (build: (v: string) => string, v: string) =>
      (hint.ariaLabel ? ` aria-label="${hint.ariaLabel}"` : '') +
      ` ${build(v)}`;
    const variantItems = variantProps
      ? variants
          .map((v) => inst(`${variantLabel(variantProps, v)} variant="${v}"`))
          .join('\n      ')
      : `{VARIANTS.map((v) => ${inst(label + ' key={v} variant={v}')})}`;
    // The const is only referenced by the runtime maps; when every story is
    // unrolled per variant, emitting it unused would fail lint.
    const variantsConst = !variantProps
      ? `const VARIANTS = ${arr(variants)};\n\n`
      : '';
    parts.push(`${variantsConst}export const Variants: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
      ${variantItems}
    </div>
  ),
};`);
    if (supportsRootDisabled) {
      const disabledItems = variantProps
        ? variants
            .map((v) =>
              inst(`${variantLabel(variantProps, v)} variant="${v}" disabled`)
            )
            .join('\n      ')
        : `{VARIANTS.map((v) => ${inst(label + ' key={v} variant={v} disabled')})}`;
      parts.push(`export const Disabled: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
      ${disabledItems}
    </div>
  ),
};`);
    }
  } else if (hasProp(api, 'checked')) {
    parts.push(`export const States: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
      <${comp} aria-label="Off" />
      <${comp} aria-label="On" defaultChecked />
      ${supportsRootDisabled ? `<${comp} aria-label="Disabled off" disabled />
      <${comp} aria-label="Disabled on" disabled defaultChecked />` : ''}
    </div>
  ),
};`);
  } else {
    // Only show a disabled instance when `disabled` applies to the root
    // component — composable components (e.g. breadcrumb and Tabs) do not.
    const disabledInst = supportsRootDisabled
      ? `\n      ${inst(`${label} disabled`)}`
      : '';
    parts.push(`export const States: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
      ${inst(label)}${disabledInst}
    </div>
  ),
};`);
  }

  // ── kind=pseudo: one story per pseudo-state ──
  let needsPlay = false;
  for (const state of anatomy.states ?? []) {
    if (state.kind !== 'pseudo' || !state.pseudo) continue;
    if (state.pseudo === ':focus-visible') {
      needsPlay = true;
      parts.push(`export const FocusVisible: Story = {
  render: () => ${base},
  // Real keyboard focus — paints :focus-visible without a pseudo-states addon.
  play: async () => {
    await userEvent.tab();
  },
};`);
    } else if (PSEUDO_KEY[state.pseudo]) {
      const key = PSEUDO_KEY[state.pseudo];
      const pointerKey = key === 'hover' ? 'hoverSelector' : 'pressSelector';
      const snapshot = hint.pointerSnapshotSelector
        ? `, snapshot: { ${pointerKey}: ${JSON.stringify(hint.pointerSnapshotSelector)} }`
        : '';
      parts.push(`export const ${cap(key)}: Story = {
  parameters: { pseudo: { ${key}: true }${snapshot} },
  render: () => ${base},
};`);
    }
  }

  // ── transitions: drive each interactive transition, land in the new state ──
  const role = anatomy.root.role ?? 'button';
  const rootSelector = `[role="${role}"], ${anatomy.root.element}`;
  for (const t of (anatomy.transitions ?? []).filter((x) => x.interactive)) {
    needsPlay = true;
    const guard = t.guard ? ` [guard: ${t.guard}]` : '';
    parts.push(`// transition "${t.id}": ${t.on} -> ${String(t.to)}${guard}
export const ${cap(t.id)}: Story = {
  render: () => ${base},
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector('${rootSelector}');
    if (el) await userEvent.click(el as HTMLElement);
  },
};`);
  }

  return { body: parts.join('\n\n'), needsPlay };
}

export function getRenderHint(name: string): RenderHint {
  return RENDER[name] ?? {};
}

function generate(name: string): boolean {
  if (!existsSync(join(UI_REACT_UI, name))) {
    console.warn(`skip ${name}: no @acronis-platform/ui-react component`);
    return false;
  }
  const hint = getRenderHint(name);
  if (hint.skip) {
    console.log(`skip ${name}: imperative component (no generated story)`);
    return false;
  }
  const { index, api, anatomy } = loadSpec(name);
  const comp = hint.root ?? index.component;
  const { body, needsPlay } = buildStories(comp, api, anatomy, hint);

  const imports = [
    "import type { Meta, StoryObj } from '@storybook/react-vite';",
    ...(needsPlay ? ["import { userEvent } from 'storybook/test';"] : []),
    ...(hint.extraImports ?? []),
    `import { ${comp} } from '../${name}';`,
  ].join('\n');

  const file = `${HEADER}
${imports}

const meta = {
  title: 'UI/${index.component}/All States (generated)',
  component: ${comp},${hint.metaArgs ? `\n  args: { ${hint.metaArgs} },` : ''}${hint.dynamicSource ? "\n  parameters: { docs: { source: { type: 'dynamic', excludeDecorators: true } } }," : ''}
} satisfies Meta<typeof ${comp}>;

export default meta;
type Story = StoryObj<typeof meta>;

${body}
`;

  const dir = join(UI_REACT_UI, name, '__stories__');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${name}.generated.stories.tsx`), file);
  console.log(`generated ${name}.generated.stories.tsx`);
  return true;
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  let count = 0;
  for (const name of listComponentNames()) if (generate(name)) count += 1;
  console.log(`\n${count} story file(s) generated.`);
}
