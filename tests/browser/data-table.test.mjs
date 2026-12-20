import assert from 'node:assert/strict';
import { test } from 'node:test';
import { builtStories, checkAccessibility, rerunStory } from './built-stories.mjs';

const variants = ['default', 'paginated', 'empty'];
const recipes = [
  ['shadcn', 'light', 'default'],
  ['daisyui', 'light', 'default'],
  ['daisyui', 'dark', 'default'],
  ['custom', 'light', 'default'],
];
const withStory = builtStories('components-data-table', variants);
const surface = '[data-storybook-preview-surface]';

for (const recipe of recipes) {
  for (const variant of variants) {
    test([...recipe, 'data table', variant].join(' / '), { timeout: 60_000 }, () =>
      withStory(variant, recipe, async (frame, page) => {
        const table = frame.getByRole('table', { name: 'Payments' });
        const sort = table.getByRole('button', { name: 'Email' });
        const previous = frame.getByRole('button', { name: 'Previous' });
        const next = frame.getByRole('button', { name: 'Next' });
        await checkAccessibility(frame, surface);
        if (variant === 'empty') {
          assert.equal(await frame.getByRole('status').textContent(), 'No results.');
          assert.ok(await previous.isDisabled() && await next.isDisabled());
          return;
        }
        await sort.focus();
        await page.keyboard.press('Enter');
        assert.equal(await table.getByRole('columnheader', { name: 'Email' }).getAttribute('aria-sort'), 'ascending');
        assert.match(await table.getByRole('row').nth(1).textContent(), /Abe45/);
        assert.ok(await sort.evaluate(node => node === document.activeElement));
        if (variant === 'paginated') {
          const first = await table.getByRole('row').allTextContents();
          await next.click();
          const second = await table.getByRole('row').allTextContents();
          assert.equal(second.length, 3);
          assert.ok(second.slice(1).every(row => !first.includes(row)));
          assert.ok(await previous.isEnabled());
        }
        const filter = frame.getByRole('textbox', { name: 'Filter emails' });
        await filter.fill('CARMELLA');
        await table.getByRole('cell', { name: 'carmella@example.com' }).waitFor();
        assert.ok(await previous.isDisabled() && await next.isDisabled());
        await filter.fill('no matches');
        await frame.getByRole('status').waitFor();
        await checkAccessibility(frame, surface);
      }),
    );
  }
}

test('Data Table Controls update the placeholder and support replay', { timeout: 60_000 }, () =>
  withStory('default', recipes[0], async (frame, page, id) => {
    await page.getByRole('tab', { name: /^Controls/ }).click();
    const editor = page.getByRole('tabpanel').locator('#control-placeholder');
    await editor.fill('Filter payment emails');
    await editor.blur();
    await frame.getByPlaceholder('Filter payment emails').waitFor();
    await rerunStory(page, id);
    await checkAccessibility(frame, surface);
  }),
);
