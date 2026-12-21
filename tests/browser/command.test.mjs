import assert from 'node:assert/strict';
import { test } from 'node:test';

import { builtStories, checkAccessibility, rerunStory } from './built-stories.mjs';

const menu = '[data-slot="command"]';
const portal = '[role="dialog"]';
const variants = ['default', 'keyboard-and-search', 'flat-actions', 'action-callback', 'shortcut-palette'];
const presentations = [
  ['shadcn', 'light', 'default'],
  ['daisyui', 'dark', 'default'],
  ['custom', 'light', 'default'],
  ['shadcn', 'light', 'forestask'],
];
const withStory = builtStories('components-command', variants);

async function openPalette(frame) {
  await frame.getByRole('button', { name: 'Search actions' }).click();
  await frame.getByRole('dialog', { name: 'Actions' }).waitFor();
  assert.equal(await frame.locator('#storybook-root').locator(portal).count(), 0, 'Scan the actual open portal.');
}

for (const presentation of presentations) {
  for (const variant of variants) {
    test([...presentation, 'command', variant].join(' / '), { timeout: 60_000 }, () =>
      withStory(variant, presentation, async (frame) => {
        if (variant === 'shortcut-palette') {
          await checkAccessibility(frame, '[data-storybook-preview-surface]');
          await openPalette(frame);
          await checkAccessibility(frame, portal);
        } else {
          await checkAccessibility(frame, menu);
          if (variant === 'keyboard-and-search') {
            const input = frame.getByRole('combobox', { name: 'Search commands' });
            await input.fill('nothing-in-this-fixture');
            await frame.getByText('No results found.', { exact: true }).waitFor();
            await checkAccessibility(frame, menu);
          }
        }
      }),
    );
  }
}

test('Command replay uses edited empty text in the built manager', { timeout: 60_000 }, () =>
  withStory('keyboard-and-search', presentations[0], async (frame, page, id) => {
    await page.getByRole('tab', { name: /^Controls/ }).click();
    const controls = page.getByRole('tabpanel');
    const placeholder = 'Find a calendar command';
    const empty = 'Try another search.';
    await controls.locator('#control-placeholder').fill(placeholder);
    await controls.locator('#control-emptyText').fill(empty);
    const input = frame.getByPlaceholder(placeholder);
    await input.fill('not-in-the-list');
    await frame.getByText(empty, { exact: true }).waitFor();
    await input.clear();
    await rerunStory(page, id);
    await input.waitFor();
    await checkAccessibility(frame, menu);
  }),
);

test('Command replay finds Profile by the edited keyword', { timeout: 60_000 }, () =>
  withStory('action-callback', presentations[0], async (frame, page, id) => {
    await page.getByRole('tab', { name: /^Controls/ }).click();
    const keywordControl = page.getByRole('tabpanel').locator('#control-profileKeyword');
    const input = frame.getByRole('combobox', { name: 'Find an action' });
    const profile = frame.getByRole('option', { name: /^Profile/ });
    const calendar = frame.getByRole('option', { name: 'Calendar' });
    await input.fill('preferences');
    await frame.getByText('No actions found.', { exact: true }).waitFor();
    assert.equal(await profile.count(), 0, 'The new keyword must not match before editing Controls.');
    await input.clear();

    // The toolbar update crosses the Storybook channel. The preview keys this
    // example on its keyword; don't type into the outgoing instance.
    const previousInput = await input.elementHandle();
    try {
      await keywordControl.selectOption({ label: 'preferences' });
      await frame.waitForFunction((element) => !element.isConnected, previousInput, { timeout: 5_000 });
    } finally {
      await previousInput.dispose();
    }
    await input.fill('preferences');
    await calendar.waitFor({ state: 'detached', timeout: 5_000 });
    await profile.waitFor();
    assert.equal(await input.inputValue(), 'preferences');
    assert.equal(await calendar.count(), 0);
    assert.equal(await frame.getByRole('option').count(), 1, 'Only Profile matches the edited keyword.');
    await input.clear();
    await rerunStory(page, id);
    await checkAccessibility(frame, menu);
  }),
);

test('Command axe scan detects an unnamed control inside the open palette portal', { timeout: 60_000 }, () =>
  withStory('shortcut-palette', presentations[0], async (frame) => {
    await openPalette(frame);
    await frame.locator(portal).evaluate((dialog) => dialog.append(document.createElement('button')));
    await assert.rejects(checkAccessibility(frame, portal), (error) =>
      error.code === 'ERR_ASSERTION' && error.actual.some(({ id }) => id === 'button-name'),
    );
  }),
);
