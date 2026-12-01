import type { TestRunnerConfig } from '@storybook/test-runner';
import { getStoryContext } from '@storybook/test-runner';
import * as process from 'node:process';
import { toMatchImageSnapshot } from 'jest-image-snapshot';
import {
  getSnapshotIdentifier,
  resolveVisualColorMode,
} from './visual-regression';

type StoryPage = Parameters<NonNullable<TestRunnerConfig['postVisit']>>[0];

async function captureStory(
  page: StoryPage,
  fullPage: boolean
): Promise<Buffer> {
  if (fullPage) {
    // Tall stories need the full page so nothing is clipped.
    return page.screenshot({ animations: 'disabled', fullPage: true });
  }
  // Floating UI (dialogs, menus, listboxes) renders in a portal outside
  // #storybook-root. When such an overlay is open, capture the union of the
  // story root (the trigger) and the overlay so the control AND its popup
  // are both in frame — framing the overlay alone clips the trigger above it.
  const overlay = page
    .locator(
      '[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]'
    )
    .first();
  const hasOverlay = (await overlay.count()) > 0;
  const targets = hasOverlay
    ? [page.locator('#storybook-root'), overlay]
    : [page.locator('#storybook-root')];
  const boxes = (await Promise.all(targets.map((t) => t.boundingBox()))).filter(
    (b): b is NonNullable<typeof b> => b !== null
  );
  const padding = 24;
  const viewport = page.viewportSize();
  const clip =
    boxes.length && viewport
      ? (() => {
          const minX = Math.min(...boxes.map((b) => b.x));
          const minY = Math.min(...boxes.map((b) => b.y));
          const maxX = Math.max(...boxes.map((b) => b.x + b.width));
          const maxY = Math.max(...boxes.map((b) => b.y + b.height));
          const x = Math.max(0, minX - padding);
          const y = Math.max(0, minY - padding);
          return {
            x,
            y,
            width: Math.min(maxX - minX + padding * 2, viewport.width - x),
            height: Math.min(maxY - minY + padding * 2, viewport.height - y),
          };
        })()
      : undefined;
  return page.screenshot({ animations: 'disabled', clip });
}

const config: TestRunnerConfig = {
  setup() {
    expect.extend({ toMatchImageSnapshot });
  },
  async preVisit(page) {
    // Reset the pointer to an off-canvas position before every story renders.
    // preVisit runs unconditionally, before the story is in the DOM, regardless
    // of whether the PREVIOUS story's postVisit assertion passed or threw — so
    // a lingering :hover from a hoverSelector-driven story (see postVisit below)
    // never leaks into the next story's screenshot. (-1, -1) is used rather than
    // (0, 0) because layout: 'fullscreen' stories can render real, hoverable
    // content starting at pixel (0,0).
    await page.mouse.move(-1, -1);
  },
  async postVisit(page, context) {
    // Wait for fonts and images to load before snapshotting.
    await page.waitForLoadState('networkidle');
    const colorMode = resolveVisualColorMode(process.env.STORYBOOK_COLOR_MODE);

    const storyContext = await getStoryContext(page, context);

    // Diagnostic/QA-only stories (e.g. Foundations/Breakpoints) opt out via
    // parameters.snapshot.skip — they render deliberately at non-standard
    // viewport widths and aren't part of the visual regression contract.
    if (storyContext.parameters?.snapshot?.skip === true) {
      return;
    }

    const snapshotFullPage =
      storyContext.parameters?.snapshot?.fullPage === true;

    // Only wait for animations when a story opts in via
    // parameters.snapshot.animationDelay — avoids a blanket wait on every story.
    const animationDelay = storyContext.parameters?.snapshot?.animationDelay;
    if (animationDelay) {
      await page.waitForTimeout(
        typeof animationDelay === 'number' ? animationDelay : 400
      );
    }

    await page.evaluate((mode: 'light' | 'dark') => {
      const html = document.documentElement;
      html.dataset.theme = mode;
      html.style.colorScheme = mode;

      // Theme selectors cannot cross a Shadow DOM boundary. ShadowRoot stories
      // opt in with `data-shadow-host`; mirror the visual-run mode onto that
      // host so its adopted token styles resolve the same color scheme as the
      // surrounding Storybook document.
      for (const host of document.querySelectorAll<HTMLElement>(
        '[data-shadow-host]'
      )) {
        host.dataset.theme = mode;
      }
    }, colorMode);
    await page.waitForTimeout(50);

    // Use real pointer input so the browser applies CSS :hover and :active.
    const { hoverSelector, pressSelector } =
      storyContext.parameters?.snapshot ?? {};
    const press = typeof pressSelector === 'string';
    const pointerSelector = press ? pressSelector : hoverSelector;
    if (typeof pointerSelector === 'string') await page.hover(pointerSelector);
    if (press) await page.mouse.down();

    let image: Buffer;
    try {
      // Let the pointer-state color transition finish before capture.
      if (typeof pointerSelector === 'string') await page.waitForTimeout(200);
      image = await captureStory(page, snapshotFullPage);
    } finally {
      if (press) {
        // Release away from the target so capturing a press does not click it.
        await page.mouse.move(-1, -1).finally(() => page.mouse.up());
        // The reused page must start subsequent focus stories in keyboard mode.
        await page.keyboard.press('Tab');
      }
    }
    expect(image).toMatchImageSnapshot({
      customSnapshotsDir: `${process.cwd()}/test/__snapshots__`,
      customSnapshotIdentifier: getSnapshotIdentifier(context.id, colorMode),
      // Too coarse to catch a glyph-area change (a ~40-60px ink delta on a 1280x75 story is well under 0.5%) — this is how the Checkbox icon-geometry regression from the design-assets resync shipped undetected until manual review; known gap, not fixed here.
      failureThreshold: 0.005,
      failureThresholdType: 'percent',
    });
  },
};

export default config;
