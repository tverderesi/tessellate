import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { builtStories, checkAccessibility, rerunStory } from './built-stories.mjs';
import { codeBlockCode, codeBlockOutput } from '../../docs/code-block-example.mjs';

const variants = ['default', 'plain-output', 'diff', 'small-error'];
const recipes = [['shadcn', 'light', 'default'], ['daisyui', 'light', 'default'],
  ['daisyui', 'dark', 'default'], ['custom', 'light', 'default']];
const withStory = builtStories('components-code-block', variants);
const surface = '[data-storybook-preview-surface]';

async function verifyCopy(frame, page, expected) {
  await page.context().grantPermissions(['clipboard-read','clipboard-write'], {origin: new URL(page.url()).origin});
  const copy = frame.getByRole('button', {name: 'Copy', exact: true});
  await copy.focus();
  await copy.press('Enter');
  await frame.getByRole('button', {name: 'Copied', exact: true}).waitFor();
  assert.equal(await frame.evaluate(() => navigator.clipboard.readText()), expected);
}

for (const recipe of recipes) {
  for (const variant of variants) {
    test([...recipe, 'code block', variant].join(' / '), {timeout: 60_000}, () =>
      withStory(variant, recipe, async (frame, page) => {
        const code = frame.getByRole('region', {name: 'Code'});
        assert.equal(await code.getAttribute('dir'), 'ltr');
        await code.focus();
        assert.ok(await code.evaluate(e => e === document.activeElement && getComputedStyle(e).outlineStyle !== 'none'));
        await checkAccessibility(frame, surface);
        if (variant === 'default') {
          await frame.locator('.ds-code-block-token').first().waitFor();
          assert.equal(await code.locator('[data-slot=code-block-line]').count(), codeBlockCode.split('\n').length);
          const colors = await frame.locator('.ds-code-block-token').evaluateAll(els => [...new Set(els.map(el => getComputedStyle(el).color))]);
          assert.ok(colors.length > 2, 'Syntax tokens must actually paint distinct colors, not only have classes');
          await verifyCopy(frame, page, codeBlockCode);
        } else if (variant === 'plain-output') {
          assert.equal(await code.locator('code').textContent(), codeBlockOutput);
          await verifyCopy(frame, page, codeBlockOutput);
        } else if (variant === 'diff') {
          assert.ok(await code.locator('[data-variant=added] [data-slot=code-block-line-content]').count() === 1);
          assert.ok(await code.locator('[data-variant=removed]').getByText('Removed line:', {exact: false}).count() >= 1);
          await verifyCopy(frame, page, 'function greet() {\n  return "Hi"\n  return "Hello!"\n}');
        } else {
          assert.equal(await frame.locator('[data-slot=code-block]').getAttribute('data-size'), 'sm');
          assert.equal(await frame.locator('[data-slot=code-block]').getAttribute('data-variant'), 'destructive');
        }
      })
    );
  }
}

test('Code Block clipboard failure is announced without false success', { timeout: 60_000 }, () =>
  withStory('plain-output', recipes[0], async (frame) => {
    await frame.evaluate(() => Object.defineProperty(navigator, 'clipboard', {configurable: true, value: {
      writeText: () => Promise.reject(new DOMException('Denied', 'NotAllowedError')),
    }}));
    await frame.getByRole('button', {name: 'Copy', exact: true}).click();
    await frame.getByRole('button', {name: 'Copy failed', exact: true}).waitFor();
    assert.equal(await frame.locator('[aria-live="polite"]').filter({hasText: 'Copy failed'}).count(), 1);
    assert.equal(await frame.locator('[data-copied="true"]').count(), 0);
    await checkAccessibility(frame, surface);
  })
);

test('Code Block actual Controls, obsolete copy and narrow scroll/wrap behavior', {timeout: 60_000}, () =>
  withStory('default', recipes[0], async (frame, page, id) => {
    await frame.evaluate(() => Object.defineProperty(navigator, 'clipboard', {configurable: true, value: {
      writeText: () => new Promise(resolve => { window.finishOldCopy = resolve; }),
    }}));
    await frame.getByRole('button', {name: 'Copy', exact: true}).click();
    assert.equal(await frame.locator('[data-slot="code-block-copy-button"]').getAttribute('data-copy-state'), 'pending');
    await page.getByRole('tab', {name: /^Controls/}).click();
    const controls = page.getByRole('tabpanel');
    const changedCode = 'const newer = "' + 'a'.repeat(250) + '";';
    await controls.locator('#control-code').fill(changedCode);
    await controls.locator('#control-code').blur();
    const code = frame.getByRole('region', {name: 'Code'});
    await frame.waitForFunction(value => document.querySelector('[data-slot="code-block-line-content"]')?.textContent === value, changedCode);
    await frame.evaluate(() => window.finishOldCopy?.());
    assert.equal(await frame.locator('[data-slot="code-block-copy-button"]').getAttribute('data-copy-state'), 'idle');
    assert.equal(await frame.locator('[data-copied="true"]').count(), 0);
    await page.setViewportSize({width: 390,height: 844});
    assert.ok(await code.evaluate(e => e.scrollWidth > e.clientWidth));
    const toggle = frame.getByRole('button', {name: 'Wrap lines'});
    await toggle.focus();
    await toggle.press('Enter');
    assert.equal(await toggle.getAttribute('aria-pressed'), 'true');
    await frame.waitForFunction(() => {const e=document.querySelector('[data-slot="code-block-content"]'); return e.scrollWidth<=e.clientWidth+1;});
    await toggle.press('Enter');
    await page.setViewportSize({width: 1363,height: 1100});
    await rerunStory(page, id);
  })
);

test('Code Block downloadable sample matches displayed source', {timeout: 60_000}, () =>
  withStory('default', recipes[0], async (frame, page) => {
    const pending = page.waitForEvent('download');
    await frame.getByRole('button', {name:'Download'}).click();
    const download = await pending;
    assert.equal(download.suggestedFilename(), 'route.ts');
    assert.equal(await readFile(await download.path(), 'utf8'), codeBlockCode);
  })
);

test('Code Block native selection omits the numbered gutter and diff annotations', {timeout: 60_000}, () =>
  withStory('diff', recipes[0], async (frame, page) => {
    await page.context().grantPermissions(['clipboard-read','clipboard-write'], {origin: new URL(page.url()).origin});
    const region = frame.getByRole('region', {name:'Code'});
    await region.focus();
    await region.locator('code').evaluate(el => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    });
    await page.keyboard.press('Control+c');
    const selected = await frame.evaluate(() => navigator.clipboard.readText());
    assert.equal(selected.trim(), 'function greet() {\n  return "Hi"\n  return "Hello!"\n}');
    assert.doesNotMatch(selected, /Added line|Removed line|^\d+\s/m);
  })
);
