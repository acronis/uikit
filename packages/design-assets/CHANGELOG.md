# @acronis-platform/design-assets

## 2.1.0

### Minor Changes

- [#817](https://github.com/acronis/uikit/pull/817) [`15e4dda`](https://github.com/acronis/uikit/commit/15e4ddacdff12f152156c66bf5c87ff0ac9e3813) Thanks [@ivangarbev](https://github.com/ivangarbev)! - Added 15 icons to the `icons` pack, synced from Figma (pack version `3.0.0` → `3.1.0`):
  - `solid-mono`: `ComplianceCan`, `ComplianceDora`, `ComplianceIso`, `ComplianceNcsc`,
    `ComplianceNzism`, `ComplianceSgCsa`, `ComplianceSoc2`, `Egnyte`, `Morpheus`
  - `stroke-mono`: `Circle`, `CircleDashed`, `ListCollapse`, `ListExpand`
  - `stroke-multi`: `CircleClockYellow`, `CircleSmallInfoGray`

  Updated metadata: `tooltip--16` and `info-tooltip--16` legacy names move from `CircleInfo`
  to the new `CircleSmallInfoGray`; new tags on `NodeTreeRight` and `SquarePlay`; new legacy
  name on `ShapesMulti`. Re-exported existing icons with sub-pixel path cleanup from Figma —
  same visual result, no id changes.

## 2.0.0

### Major Changes

- [#751](https://github.com/acronis/uikit/pull/751) [`9cc0199`](https://github.com/acronis/uikit/commit/9cc0199c9033cb033fe02af97c73edbf9bd71ad4) Thanks [@ivangarbev](https://github.com/ivangarbev)! - Sync the `icons` pack from Figma (pack version `2.0.0` → `3.0.0`).

  Breaking: renamed `CirclesMulti` → `ShapesMulti` in `assetsGroups.stroke-multi`
  (same category/tags, same glyph) — update any reference from
  `icons.stroke-multi.CirclesMulti` to `icons.stroke-multi.ShapesMulti`.
  Downstream, `@acronis-platform/icons-react` generates `CirclesMultiIcon` from
  this exact asset (see its `legacy-icon-map.json`), so that export becomes
  `ShapesMultiIcon` next time `icons-react` regenerates from this pack.

  Adds 10 new icons: `ChartArea`, `ChartBarRadial`, `ChartDonut`, `ChartLine`,
  `ChartRadar`, `ChartScatter`, `ComplianceNis2`, `ComplianceNist`, `RectangleStat`,
  `RectangleTreemap`.

  Re-exports a handful of existing icons with upstream Figma changes:
  - `ChevronFirst`/`ChevronLast` — an actual geometry fix: the two icons' arrow
    directions were swapped, correcting a prior mislabeling. Visual result
    changes for both; ids are unchanged.
  - `MicrosoftAzure`, `Minus`, `Plus`, `ShapesMulti` — sub-pixel path
    re-parameterization only (coordinate precision / anchor shifts under 1px),
    visually equivalent at rendered sizes; ids are unchanged.

## 1.0.0

### Major Changes

- [#552](https://github.com/acronis/uikit/pull/552) [`ea4cd0d`](https://github.com/acronis/uikit/commit/ea4cd0d705ea9958303483defb3b7b0e27e8e992) Thanks [@ivangarbev](https://github.com/ivangarbev)! - Resync the `icons` pack from Figma into a single `packs/icons.json` organized by `assetsGroups` (stroke-mono, stroke-multi, solid-mono, solid-multi), 487 assets total.

  Breaking: renames asset ids (`BoxLogo`→`BoxCom`, `BulbCrossed`→`BulbOff`, `EyeCrossed`→`EyeOff`, `PinDisabled`→`PinOff`) and removes stale assets (`CircleLock`, `Circles`, `EllipsisMoving`, `InboxFull`, `Progress`), so the pack version goes to `2.0.0`.

  Adds 15 new icons (e.g. `CheckSmall`, `MinusSmall`, `PlusSmall`, `TimesSmall`, `CirclePauseGray`, `CirclePlayGreen`, `CircleStopRed`, `MicrosoftIntune`, `CircleArrowsCircle`, `CircleReply`, `CircleSmallSolid`, `Commvault`, `Veeam`). Refreshes SVGO output for the rest and sets the pack `name` to `icons`.

## 0.4.1

### Patch Changes

- [#597](https://github.com/acronis/uikit/pull/597) [`43c6085`](https://github.com/acronis/uikit/commit/43c608573c6d008ef380363ef673f914ce4a28de) Thanks [@marta-sampedro](https://github.com/marta-sampedro)! - Fix the `stroke-mono` group's `16` dimension: add the missing `scale-16` rule
  (`$values["16"]` is now `["current-color", "scale-16", "stroke-1-6"]`). Without
  `scale-16`, `stroke-1-6` resolved to 1.6 user units in the 24 viewBox, rendering
  a ~1.067px stroke at 16px instead of the design's 1.6px — thinner than the
  prior set and inconsistent with `stroke-multi` (which already carried
  `scale-16`). It now resolves to 2.4 user units (= 1.6px visual), matching the
  Figma `components/Icon/_global/sm/stroke` = 1.6 variable. Consumers generating
  from this pack (e.g. `@acronis-platform/icons-react`) get the corrected 16px
  stroke.

## 0.4.0

### Minor Changes

- [#242](https://github.com/acronis/uikit/pull/242) [`a85d629`](https://github.com/acronis/uikit/commit/a85d6291933854a99af8825b985c325bfb80725c) Thanks [@leonid](https://github.com/leonid)! - Add the `search` (magnifier) icon to the `icons-solid-mono` pack. The asset
  already existed upstream in `icons-svg` but wasn't promoted into `design-assets`,
  so no React component was generated. It now generates `SearchIcon`, exported from
  `@acronis-platform/icons-react/solid-mono`.

## 0.3.0

### Minor Changes

- [#79](https://github.com/acronis/uikit/pull/79) [`40d3d53`](https://github.com/acronis/uikit/commit/40d3d535ed21da9b5c80142e7f496bc22e19dde9) Thanks [@heygabecom](https://github.com/heygabecom)! - Rename the design-data packages to disambiguate them as design-only data: `@acronis-platform/tokens` → `@acronis-platform/design-tokens` and `@acronis-platform/assets` → `@acronis-platform/design-assets`. Update your dependencies and imports to the new package names.

## 0.2.0

### Minor Changes

- [#74](https://github.com/acronis/uikit/pull/74) [`bbeafee`](https://github.com/acronis/uikit/commit/bbeafeef7a7e417cfdf454e259d3055b813de4c2) Thanks [@heygabecom](https://github.com/heygabecom)! - Add the `@acronis-platform/design-assets` design-data package — DTCG-divergent JSON manifests for icons and illustrations, plus the bundled SVG binaries they reference. Validated with ajv against `schemas/pack.schema.json` and `schemas/rule.schema.json`. Data-only (no build, no runtime API), consumed via its `exports` map.
