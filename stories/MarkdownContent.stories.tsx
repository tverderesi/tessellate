import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { MarkdownContent } from '../src/MarkdownContent';
import { ShadcnPreview } from './ShadcnPreview';
import '../styles/markdown-content.css';

const sample = [
  '# Project notes', '', 'A **bold** claim and *emphasis*.', '',
  '## Signals', '', '- Observed evidence', '- [x] Review complete', '',
  '> A hypothesis is not a fact.', '', '| State | Action |', '| --- | --- |', '| Stalled | Wait |', '',
  '```ts', 'const state = "stalled";', '```', '',
  '[Read reference](https://example.com/docs)', '',
  '![Remote screenshot](https://example.com/example.png)',
].join('\n');
const meta = {
  title: 'Components/Markdown Content', id: 'components-markdown-content',
  component: MarkdownContent,
  decorators: [(Story, { globals }) => <ShadcnPreview recipe={globals.recipe}><Story /></ShadcnPreview>],
  args: { markdown: sample, density: 'comfortable', preserveLineBreaks: false, allowImages: false, externalLinksInNewTab: true, 'aria-label': 'Example Markdown' },
  argTypes: { markdown: { control: 'text' }, density: { control: 'radio', options: ['comfortable', 'compact'] } },
  render: args => <MarkdownContent {...args} style={{ maxInlineSize: '62ch' }} />,
} satisfies Meta<typeof MarkdownContent>;
export default meta;
type Story = StoryObj<typeof meta>;
const verify: NonNullable<Story['play']> = async ({ canvas }) => {
  await expect(canvas.getByRole('heading', { name: 'Project notes', level: 1 })).toBeVisible();
  await expect(canvas.getByRole('table')).toBeVisible();
  await expect(canvas.getByRole('checkbox', { name: 'Completed task' })).toBeDisabled();
  await expect(canvas.getByRole('columnheader', { name: 'State' })).toBeVisible();
  await expect(canvas.getByText('const state = "stalled";')).toBeVisible();
  await expect(canvas.getByRole('link', { name: 'Read reference' })).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(canvas.getByText('Remote screenshot')).toBeVisible();
  await expect(canvas.queryByRole('img')).not.toBeInTheDocument();
};
export const Default: Story = { play: verify };
export const Compact: Story = { args: { density: 'compact' }, play: verify };
export const UntrustedContent: Story = {
  args: { markdown: '# Untrusted input\n\n<script>alert(1)</script>\n\n[Unsafe](javascript:alert%281%29)\n\n![Private screenshot](https://example.com/tracker.png)' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'Untrusted input' })).toBeVisible();
    await expect(canvas.queryByRole('link', { name: 'Unsafe' })).not.toBeInTheDocument();
    await expect(canvas.queryByRole('img')).not.toBeInTheDocument();
    await expect(canvas.getByText('Private screenshot')).toBeVisible();
  },
};
