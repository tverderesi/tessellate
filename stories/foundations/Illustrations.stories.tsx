import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { useRef, useState } from 'react';
import { Button } from '../../src/Button';
import { ShadcnPreview } from '../ShadcnPreview';
import prompt from '../../docs/illustrations/generation-prompt.txt?raw';
import bridge from '../../docs/illustrations/reference/bridge-building.webp';
import blueprint from '../../docs/illustrations/reference/blueprint.webp';
import puzzling from '../../docs/illustrations/reference/puzzling.webp';
import correspondence from '../../docs/illustrations/reference/correspondence.webp';
import magicCafe from '../../docs/illustrations/reference/magic-cafe.webp';
import hospitality from '../../docs/illustrations/reference/hospitality.webp';
import digitalChoices from '../../docs/illustrations/reference/digital-choices.webp';
import gardenRide from '../../docs/illustrations/reference/garden-ride.webp';
import crossroads from '../../docs/illustrations/reference/crossroads.webp';
import quietAfternoon from '../../docs/illustrations/reference/quiet-afternoon.webp';
import timeAndPlanning from '../../docs/illustrations/reference/time-and-planning.webp';
import celebration from '../../docs/illustrations/reference/celebration.webp';
import '../../styles/button.css';
import './illustrations.css';

const references = [
  { title: 'Bridge building', src: bridge, alt: 'Two men holding complementary spans of an ornate bridge above a green valley.' },
  { title: 'Blueprint', src: blueprint, alt: 'An architect works on a bridge blueprint beside a miniature bridge.' },
  { title: 'Digital choices', src: digitalChoices, alt: 'A relaxed character with a laptop, a basket containing a heart, candles and roses.' },
  { title: 'Puzzling', src: puzzling, alt: 'A thoughtful character surrounded by colorful puzzles and question marks.' },
  { title: 'Correspondence', src: correspondence, alt: 'A smiling letter writer surrounded by a tower of envelopes.' },
  { title: 'Magic café', src: magicCafe, alt: 'A magician’s hat releases lilac smoke beside an empty café chair.' },
  { title: 'Hospitality', src: hospitality, alt: 'A cheerful guest arrives with flowers and dessert beside a decorated table.' },
  { title: 'Garden ride', src: gardenRide, alt: 'A skateboarder rides through a flowering ornamental garden.' },
  { title: 'Crossroads', src: crossroads, alt: 'A scooter rider takes a sunny road beside a rough winding route.' },
  { title: 'Quiet afternoon', src: quietAfternoon, alt: 'A character relaxes with a smartphone and coffee on a coral chair.' },
  { title: 'Time and planning', src: timeAndPlanning, alt: 'A character leans on a giant golden clock amid floating calendar sheets.' },
  { title: 'Celebration', src: celebration, alt: 'A jubilant character gestures toward fireworks and a calendar.' },
];

function IllustrationGallery() {
  const promptDetails = useRef<HTMLDetailsElement>(null);
  const promptField = useRef<HTMLTextAreaElement>(null);
  const [status, setStatus] = useState('');

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      setStatus('Prompt copied.');
    } catch {
      if (promptDetails.current) promptDetails.current.open = true;
      promptField.current?.focus();
      promptField.current?.select();
      setStatus('Prompt selected. Copy it with your keyboard.');
    }
  }

  return (
    <section className="illustration-guide" aria-label="Editorial Comic illustration guide">
      <header>
        <p className="illustration-kicker">Art direction / 01</p>
        <h1>Editorial Comic</h1>
        <p>Bold ink, saturated color and character-driven visual metaphors. Use the references as a style family, not a fixed app palette.</p>
      </header>
      <section className="illustration-prompt" aria-labelledby="illustration-prompt-heading">
        <div className="illustration-prompt-heading">
          <h2 id="illustration-prompt-heading">Generate more illustrations</h2>
          <Button intent="outline" onClick={copyPrompt}>Copy prompt</Button>
        </div>
        <p>Replace the concept, scene, mood and palette. Attach a relevant reference image, then generate and inspect a new composition.</p>
        <details ref={promptDetails}>
          <summary>Read the full prompt</summary>
          <label htmlFor="illustration-prompt">Generation prompt</label>
          <textarea id="illustration-prompt" ref={promptField} value={prompt} readOnly rows={8} spellCheck={false} />
        </details>
        <p role="status">{status}</p>
      </section>
      <h2>Reference artwork</h2>
      <div className="illustration-grid">
        {references.map(({ title, src, alt }) => (
          <figure key={title}>
            <a href={src} aria-label={'Open full-size reference: ' + title} target="_blank" rel="noreferrer">
              <img src={src} width={1536} height={1024} alt={alt} />
            </a>
            <figcaption>{title}</figcaption>
          </figure>
        ))}
      </div>
      <aside>
        <h2>Theme guidance</h2>
        <p>Map the app’s resolved primary, secondary, accent, surface and ink colors into the prompt. These raster references have fixed colors; use separately generated variants or authored SVGs for dynamic recoloring. Keep original art in the consuming app.</p>
      </aside>
    </section>
  );
}

const meta = {
  title: 'Foundations/Illustrations',
  id: 'foundations-illustrations',
  decorators: [(Story, { globals }) => <ShadcnPreview recipe={globals.recipe} layout="benchmark"><Story /></ShadcnPreview>],
  parameters: { layout: 'fullscreen' },
  render: () => <IllustrationGallery />,
} satisfies Meta;

export default meta;

export const Gallery: StoryObj<typeof meta> = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'Editorial Comic' })).toBeVisible();
    await expect(canvas.getByText('Read the full prompt')).toBeVisible();
    await expect(canvas.getByLabelText('Generation prompt')).toHaveValue(prompt);
    await expect(canvas.getAllByRole('img')).toHaveLength(12);
  },
};
