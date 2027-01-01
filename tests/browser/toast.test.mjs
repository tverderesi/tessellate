import assert from 'node:assert/strict';
import { test } from 'node:test';
import { builtStories, checkAccessibility, rerunStory } from './built-stories.mjs';

const variants = ['default', 'success', 'info', 'warning', 'error', 'loading', 'action'];
const recipes = [
  ['shadcn', 'light', 'default'],
  ['daisyui', 'light', 'default'],
  ['daisyui', 'dark', 'default'],
  ['custom', 'light', 'default'],
];
const titles = ['Event has been created', 'Changes saved', 'New information', 'Check your input', 'Something went wrong', 'Uploading', 'Event deleted'];
const withStory = builtStories('components-toast', variants);
const viewport = '.ds-toast-viewport';

async function checkToastAccessibility(frame) {
  await checkAccessibility(frame, viewport, async incomplete => {
    // Base UI's hidden, transient focus guards intentionally redirect focus.
    // Accept only those exact guards and explicitly exercise their keyboard path below.
    for (const issue of incomplete) {
      assert.equal(issue.id, 'aria-hidden-focus');
      for (const node of issue.nodes) {
        const selector = node.target.join(' ');
        assert.ok(await frame.locator(selector).evaluate(element =>
          element.hasAttribute('data-base-ui-focus-guard') && element.getAttribute('aria-hidden') === 'true'), JSON.stringify({node, html: await frame.locator(selector).evaluate(el => el.outerHTML)}));
      }
    }
  });
}

async function open(frame, title) {
  const launcher = frame.getByRole('button', { name: 'Show toast' });
  await frame.locator('.ds-toast').waitFor({ state: 'hidden' });
  await launcher.focus();
  await launcher.press('Enter');
  const dialog = frame.getByRole('dialog', { name: title });
  await dialog.waitFor();
  await frame.waitForFunction(() => { const toast = document.querySelector('.ds-toast'); return toast && !toast.hasAttribute('data-starting-style') && parseFloat(toast.style.getPropertyValue('--toast-height')) > 0; });
  assert.ok(await launcher.evaluate(element => element === document.activeElement));
  return {dialog, launcher};
}

for (const variant of variants) {
  test('Toast manager play: ' + variant, { timeout: 60_000 }, () =>
    withStory(variant, recipes[0], async (frame) => {
      await frame.locator('.ds-toast').waitFor({state: 'hidden'});
    }));
}

for (const recipe of recipes) {
  for (const [index, variant] of variants.entries()) {
    test([...recipe, 'toast', variant].join(' / '), { timeout: 60_000 }, () =>
      withStory(variant, recipe, async (frame, page) => {
        const {dialog, launcher} = await open(frame, titles[index]);
        assert.equal(await dialog.getAttribute('data-type'), variant === 'action' ? 'default' : variant);
        assert.equal(await frame.locator(viewport).getAttribute('aria-live'), 'polite');
        await page.keyboard.press('F6');
        await frame.waitForFunction(selector => document.activeElement === document.querySelector(selector), viewport);
        await checkToastAccessibility(frame);
        await launcher.focus();
        await launcher.press('F6');
        await frame.waitForFunction(selector => document.activeElement === document.querySelector(selector), viewport);
        await frame.locator(viewport).press('Tab');
        assert.ok(await dialog.evaluate(element => element === document.activeElement), 'Viewport guard must redirect focus to the toast');
        if (variant === 'action') {
          await page.keyboard.press('Tab');
          const action = dialog.getByRole('button', {name: 'Undo'});
          assert.ok(await action.evaluate(element => element === document.activeElement));
          await page.keyboard.press('Enter');
        } else {
          await page.keyboard.press('Escape');
        }
        await dialog.waitFor({state: 'hidden'});
        await launcher.waitFor();
      }, { standaloneReady: '[data-storybook-preview-surface]' }),
    );
  }
}

test('Toast Controls update title and play through the real manager', { timeout: 60_000 }, () =>
  withStory('default', recipes[0], async (frame, page, id) => {
    await page.getByRole('tab', { name: /^Controls/ }).click();
    const editor = page.getByRole('tabpanel').locator('#control-title');
    await editor.fill('Updated notification');
    await editor.blur();
    const {dialog} = await open(frame, 'Updated notification');
    await frame.locator('.ds-toast [aria-label="Dismiss toast"]').click();
    await dialog.waitFor({ state: 'hidden' });
    await rerunStory(page, id);
  }),
);
