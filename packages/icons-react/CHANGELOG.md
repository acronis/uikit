# @acronis-platform/icons-react

## 2.2.0

### Minor Changes

- [#817](https://github.com/acronis/uikit/pull/817) [`15e4dda`](https://github.com/acronis/uikit/commit/15e4ddacdff12f152156c66bf5c87ff0ac9e3813) Thanks [@ivangarbev](https://github.com/ivangarbev)! - Added icon components for the 15 icons newly synced into `@acronis-platform/design-assets`:
  `ComplianceCanIcon`, `ComplianceDoraIcon`, `ComplianceIsoIcon`, `ComplianceNcscIcon`,
  `ComplianceNzismIcon`, `ComplianceSgCsaIcon`, `ComplianceSoc2Icon`, `EgnyteIcon`,
  `MorpheusIcon` (`solid-mono`); `CircleIcon`, `CircleDashedIcon`, `ListCollapseIcon`,
  `ListExpandIcon` (`stroke-mono`); `CircleClockYellowIcon`, `CircleSmallInfoGrayIcon`
  (`stroke-multi`). The legacy map now resolves `tooltip--16` and `info-tooltip--16` to
  `CircleSmallInfoGrayIcon`.

## 2.1.1

### Patch Changes

- [#779](https://github.com/acronis/uikit/pull/779) [`9da63ef`](https://github.com/acronis/uikit/commit/9da63ef6eeac668e13123ded167a6f8100dbf2ca) Thanks [@madjorr](https://github.com/madjorr)! - Bump dev and build dependencies (storybook, vite, vitest, sharp, svgo and others) to resolve npm security alerts. No change to the published API.

## 2.1.0

### Minor Changes

- [#768](https://github.com/acronis/uikit/pull/768) [`6693bb5`](https://github.com/acronis/uikit/commit/6693bb56cb97c8a1101b7ee287bf66bd3e89ac2d) Thanks [@RomiC](https://github.com/RomiC)! - Every icon now renders its kebab-case name as `data-icon` on the `<svg>` (for example `data-icon="chevron-down"`), so tests can tell icons apart. A `data-icon` passed by the consumer still wins.

## 2.0.0

### Major Changes

- [#751](https://github.com/acronis/uikit/pull/751) [`3556c9f`](https://github.com/acronis/uikit/commit/3556c9fdff37c2c502d1b6e94c2a342d2660b9c4) Thanks [@ivangarbev](https://github.com/ivangarbev)! - Regenerate against the resynced `icons` pack (`@acronis-platform/design-assets` 3.0.0).

  Breaking: `CirclesMultiIcon` (`stroke-multi`) is removed — the underlying
  `CirclesMulti` asset was renamed to `ShapesMulti` upstream. Replace it with
  the new `ShapesMultiIcon` export; the glyph is the same.

  New exports: `ChartAreaIcon`, `ChartBarRadialIcon`, `ChartDonutIcon`,
  `ChartLineIcon`, `ChartRadarIcon`, `ChartScatterIcon`, `ComplianceNis2Icon`,
  `ComplianceNistIcon`, `RectangleStatIcon`, `RectangleTreemapIcon`.

  `ChevronFirstIcon`/`ChevronLastIcon` change visually — their arrow directions
  were swapped upstream, correcting a prior mislabeling. No id changes.

  The `./legacy-map` export also updates to track these changes: `AreaChartIcon`,
  `LastRangeIcon`, `NextRangeIcon`, `MultipleIcon`, and `MultipleMixIcon` now
  point at the renamed/corrected underlying assets.

## 1.0.1

### Patch Changes

- [#701](https://github.com/acronis/uikit/pull/701) [`668d2b9`](https://github.com/acronis/uikit/commit/668d2b9bb85b2230673a13dbe6ad6c19f76f1132) Thanks [@madjorr](https://github.com/madjorr)! - chore(deps): bump dependencies

  Bumps `vite` (6→8), `vitest` (4.1.7→4.1.10), and `@vitejs/plugin-react`
  (5→6), plus `js-yaml`, `ajv`, `style-dictionary`, `svgo`, and `next`
  (apps/docs). Pins remaining vulnerable transitive deps (`form-data`,
  `postcss`, `brace-expansion`, `fast-uri`, `nanoid`, `undici`, `axios`,
  `immutable`, `joi`, `react-router`, `sharp`, `esbuild`, `fast-json-patch`,
  `uuid`) via `pnpm-workspace.yaml` overrides. No published-surface behavior
  change — build output is unaffected (verified with `pnpm -r
{build,typecheck,test}` and VR baselines).

## 1.0.0

### Major Changes

- [#552](https://github.com/acronis/uikit/pull/552) [`0a8647b`](https://github.com/acronis/uikit/commit/0a8647b589ac19a0b2d5c45ad49df481c2d008e5) Thanks [@ivangarbev](https://github.com/ivangarbev)! - feat(icons-react)!: regenerate against the resynced `icons` pack (2.0.0)

  The pack this package generates from removed 9 asset ids and added 15, so the
  public export list changes. Four removals are renames — update the import and
  the JSX tag together:

  | removed export    | replacement   |
  | ----------------- | ------------- |
  | `BoxLogoIcon`     | `BoxComIcon`  |
  | `BulbCrossedIcon` | `BulbOffIcon` |
  | `EyeCrossedIcon`  | `EyeOffIcon`  |
  | `PinDisabledIcon` | `PinOffIcon`  |

  Five have no replacement and must be swapped for a different glyph:
  `CircleLockIcon`, `CirclesIcon`, `EllipsisMovingIcon`, `InboxFullIcon`,
  `ProgressIcon`.

  New exports: `CheckSmallIcon`, `MinusSmallIcon`, `PlusSmallIcon`,
  `TimesSmallIcon`, `CircleArrowsCircleIcon`, `CircleArrowsCircleBlueIcon`,
  `CirclePauseGrayIcon`, `CirclePlayGreenIcon`, `CircleReplyIcon`,
  `CircleReplyBlueIcon`, `CircleSmallSolidIcon`, `CircleStopRedIcon`,
  `CommvaultIcon`, `MicrosoftIntuneIcon`, `VeeamIcon`.

  `legacy-icon-map.json` is regenerated with the same rename chain. Two legacy
  Acronis names lost their target and now report
  `unresolved: NO_LEGACY_NAME_MATCH` instead of pointing at a deleted asset —
  `LoadingIcon` (`loading`) and `TypingIcon` (`typing`); `/migrate-icons` will
  flag them for a manual pick rather than emitting a dead import.

  Artwork is refreshed across the pack: many glyphs are redrawn on the full
  24-unit box (`Check`, `Plus`, `Minus`, `Ellipsis`, the arrows, …), so icons
  render slightly larger and optically heavier at the same nominal size.

## 0.6.0

### Minor Changes

- [#597](https://github.com/acronis/uikit/pull/597) [`43c6085`](https://github.com/acronis/uikit/commit/43c608573c6d008ef380363ef673f914ce4a28de) Thanks [@marta-sampedro](https://github.com/marta-sampedro)! - **Strict, design-driven `size` axis.** The `size` prop now accepts only the dimensions `@acronis-platform/design-assets` defines for a pack — today `16 | 24` (default `24`). Arbitrary sizes and `size={32}` are removed; there is no scaling of one master to any pixel size. The allowed union is **generated per pack from the design data** (not hardcoded), so when design overrides the dimensions for a pack/group/asset the types follow with no code change. Size a different box with CSS.

  This comes from making design-assets the single source of truth for icons: the generator now reuses the canonical resolver + executor from `@acronis-platform/style-dictionary` (build-time only — the published output imports nothing from it) instead of a bespoke generator over `@acronis-platform/icons-svg-next`.
  - **Per-dimension, rule-faithful artwork.** Each component carries a per-dimension artwork map resolved from design-assets (`values.<dimension>` + its `scale`/`stroke`/`color` rules, applied by the shared executor). A dimension with distinct artwork renders its own geometry rather than the canonical scaled.
  - **Stroke widths are derived from the design rules, not a hardcoded constant.** Each stroke pack's per-size stroke is now the executor's output of the design `scale`/`stroke` rules. The resolved values match the design (and the prior release): `2` user units at `24`, and `2.4` at `16` (`stroke-1-6` compensated by `scale-16` for the 24→16 downscale, i.e. the 1.6px design stroke — see Figma `components/Icon/_global/sm/stroke` = 1.6).
  - **Icon set follows design-assets.** Pack membership and a few names differ from the old icons-svg-next set (e.g. `box-com` → `box-logo`); audit imports that pin specific icons to specific packs.

  Unchanged: named exports (`ChevronDownIcon`), the four per-pack subpaths, the `icons` registry, `IconName`, and the `SvgIcon` base. Each pack now exports its own `IconProps` (with the pack's generated `IconSize`).

## 0.5.0

### Minor Changes

- [#437](https://github.com/acronis/uikit/pull/437) [`981200c`](https://github.com/acronis/uikit/commit/981200c12a00ffea797446b2c716aef58db93123) Thanks [@leonid](https://github.com/leonid)! - feat(icons-react): ship the authoritative legacy→icons-react name map

  Add `legacy-icon-map.json`, generated from the design-assets `legacyNames` bridge
  (ui-legacy auto-generated names → canonical asset → per-variant pack name), and
  expose it via the `@acronis-platform/icons-react/legacy-map` subpath export. This
  lets any consumer (every MFE migrating off `@acronis-platform/shadcn-uikit`)
  resolve legacy icon names authoritatively — no guessing, no monorepo checkout.

  The map classifies each of the ~1144 legacy names as **mapped** (1:1 per variant),
  **colored** (exists only in a multicolor pack — needs a human decision, never
  silently flattened), or **unresolved** (logos/illustrations). It's generated by
  `generate:legacy-map` (chained into `generate`/`build`) and is deterministic.

## 0.4.0

### Minor Changes

- [#270](https://github.com/acronis/uikit/pull/270) [`9ce1b45`](https://github.com/acronis/uikit/commit/9ce1b4585571aa96c136d200489d0939749b2ece) Thanks [@leonid](https://github.com/leonid)! - Generate icon components from `@acronis-platform/icons-svg-next` instead of
  `@acronis-platform/design-assets`. This swaps in the redesigned next-gen icon
  set, so the packs grow substantially — `stroke-mono` (395), `solid-mono` (59),
  `stroke-multi` (12), `solid-multi` (1) — and the size/stroke rule (sm/md/lg =
  16/24/32 with 1.6/2/2.5px stroke) is now a generator constant rather than read
  from design-assets manifests. The `size` prop, `currentColor` theming, per-icon
  gradient-id namespacing, and per-pack subpath exports are unchanged.

  Note: the icon set changed wholesale, so some previously exported names are gone
  (e.g. `BanIcon`, `ArrowSquareUpRightIcon`, `AcronisAIcon`) and many new ones are
  added. A few names still reflect work-in-progress Figma source (`*-duplicate`,
  `agent-qnap--32`) until that source is cleaned up.

## 0.3.0

### Minor Changes

- [#242](https://github.com/acronis/uikit/pull/242) [`a85d629`](https://github.com/acronis/uikit/commit/a85d6291933854a99af8825b985c325bfb80725c) Thanks [@leonid](https://github.com/leonid)! - Add the `search` (magnifier) icon to the `icons-solid-mono` pack. The asset
  already existed upstream in `icons-svg` but wasn't promoted into `design-assets`,
  so no React component was generated. It now generates `SearchIcon`, exported from
  `@acronis-platform/icons-react/solid-mono`.

## 0.2.0

### Minor Changes

- [#84](https://github.com/acronis/uikit/pull/84) [`3b3fe78`](https://github.com/acronis/uikit/commit/3b3fe7852bbff8c50009648fe49fccbda9526bf2) Thanks [@leonid](https://github.com/leonid)! - Add `@acronis-platform/icons-react` — React icon components generated from
  `@acronis-platform/design-assets`. Ships all four packs via subpath exports
  (`./stroke-mono`, `./solid-mono`, `./stroke-multi`, `./solid-multi`) as
  tree-shakeable per-icon named exports plus an `icons` registry + `IconName`
  type per pack.
  - **mono** packs collapse to `currentColor` (inherit text color); **multi**
    packs keep their authored colors (gradient/clip ids are namespaced per icon
    to avoid collisions).
  - The design-assets scale + stroke rules are baked into a `size` prop, so a
    single 24px master renders at any size with the designed stroke weight
    (1.6px @16, 2px @24, 2.5px @32).

  `@acronis-platform/ui-react` now depends on it so components and stories can
  compose icons (e.g. `<Button><PlusIcon /> Add</Button>`).
