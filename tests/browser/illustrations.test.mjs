import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { builtStories, checkAccessibility } from './built-stories.mjs';

const withStory = builtStories('foundations-illustrations', ['gallery']);
const prompt = await readFile(new URL('../../docs/illustrations/generation-prompt.txt', import.meta.url), 'utf8');

for (const presentation of [['shadcn', 'light', 'default'], ['daisyui', 'dark', 'default']]) {
  test(presentation.join(' / ') + ' illustration gallery', { timeout: 60_000 },
    () => withStory('gallery', presentation, async (frame, page) => {
      const imageResults = await frame.getByRole('img').evaluateAll(async images => {
        await Promise.all(images.map(image => image.decode()));
        return images.map(image => ({
          width: image.naturalWidth,
          height: image.naturalHeight,
          alt: image.alt,
        }));
      });
      assert.equal(imageResults.length, 12);
      for (const image of imageResults) {
        assert.equal(image.width, 1536);
        assert.equal(image.height, 1024);
        assert.ok(image.alt);
      }

      const field = frame.getByLabel('Generation prompt');
      assert.equal(await field.isVisible(), false);
      assert.equal(await field.inputValue(), prompt);
      assert.equal(await field.getAttribute('readonly'), '');

      await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
      await frame.getByRole('button', { name: 'Copy prompt' }).click();
      await frame.getByText('Prompt copied.', { exact: true }).waitFor();
      assert.equal(await frame.evaluate(() => navigator.clipboard.readText()), prompt);

      await frame.evaluate(() => {
        Object.defineProperty(navigator, 'clipboard', {
          configurable: true,
          value: { writeText: async () => { throw new Error('Clipboard blocked'); } },
        });
      });
      await frame.getByRole('button', { name: 'Copy prompt' }).click();
      await frame.getByText('Prompt selected. Copy it with your keyboard.', { exact: true }).waitFor();
      assert.equal(await field.isVisible(), true);
      assert.equal(await field.evaluate(el => el.selectionEnd - el.selectionStart), prompt.length);
      await checkAccessibility(frame, '[data-storybook-preview-surface]');
    }),
  );
}
