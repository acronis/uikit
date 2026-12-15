# Sheet — behavior

Sheet is a modal side panel built on the Base UI Dialog primitive. It owns
`open` state and, when opted in, a resized width; `side` chooses the edge.

```gherkin
Scenario: Open from a trigger
  Given a Sheet with a SheetTrigger
  When the user activates the trigger
  Then the panel slides in from its side and the overlay covers the page
  And open-change(true) is emitted
```

```gherkin
Scenario: Side
  Given a SheetContent with side="left"
  Then the panel anchors to the left edge and slides in from the left
  (right is the default; top/bottom are full-width, left/right full-height)
```

```gherkin
Scenario: Dismiss
  Given an open Sheet
  When the user clicks the close button, presses Esc, or clicks the overlay
  Then the panel slides out and open-change(false) is emitted
```

```gherkin
Scenario: Controlled
  Given a Sheet with a controlled `open` prop
  When a dismiss interaction occurs
  Then open-change is emitted but the panel stays until the consumer updates `open`
```

```gherkin
Scenario: Focus + scroll
  Given an open modal Sheet
  Then focus is trapped within the panel and background scroll is locked
  And focus returns to the trigger on close
```

```gherkin
Scenario: Context header
  Given a sheet that opts into the context header
  Then the first row shows the breadcrumb trail and supplied controls
  And the second row shows the subject heading and optional badges
  And the badges wrap when there is not enough space on the heading row
  And the subject heading names a SheetContent dialog without manual ID wiring
  And a standalone host is responsible for naming its own container
  And navigation and control behavior is supplied by the caller
```

```gherkin
Scenario: Resizable right sheet
  Given a right sheet that opts into resizing
  When the user drags its left edge or uses the separator's arrow keys
  Then its width stays between the smaller of 384px and the viewport width and the viewport width
  And the sheet content remains mounted
  And other sheet sides remain unchanged
```

```gherkin
Scenario: Details alias
  Given the Vue kit's `Details` component
  Then `Details*` (Details / DetailsContent / …) are aliases of `Sheet*` for a
  1:1 drop-in migration
```
