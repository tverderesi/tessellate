import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { DownloadIcon, FileCodeIcon } from 'lucide-react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../src/shadcn/button';
import { CodeSnippet, type CodeBlockLineVariant } from '../src/shadcn/code-block';
import { useHighlightedCode } from '../src/shadcn/code-block-highlight';
import { codeBlockArgs, codeBlockCode, codeBlockOutput } from '../docs/code-block-example.mjs';
import { ShadcnPreview } from './ShadcnPreview';
import '../styles/code-block.css';

type Args = {
  title: string; code: string; mode: 'highlighted' | 'plain' | 'diff';
  lineNumbers: boolean; startLine: number; wrap: boolean; size: 'default' | 'sm';
  variant: 'default' | 'destructive'; onWrapChange: (wrap: boolean) => void;
  onCopySuccess: (value: string) => void; onCopyError: () => void; onDownload: () => void;
};

function download(code: string) {
  const url = URL.createObjectURL(new Blob([code], { type: 'text/plain' }));
  const anchor = document.createElement('a');
  anchor.href = url; anchor.download = 'route.ts';
  anchor.click();
  URL.revokeObjectURL(url);
}

function Demo({ wrap: initialWrap, mode, title, code, onWrapChange, onDownload, ...args }: Args) {
  const [wrap, setWrap] = useState(initialWrap);
  const highlighted = useHighlightedCode(code, mode === 'highlighted' ? 'ts' : 'text');
  const lines = mode === 'plain' ? undefined : highlighted.map((content, index) => ({
    content, variant: (mode === 'diff' ? index === 1 ? 'removed' : index === 2 ? 'added' : 'default'
      : index >= 5 && index <= 9 ? 'highlighted' : 'default') as CodeBlockLineVariant,
  }));
  return <CodeSnippet {...args} code={code} lines={lines}
    title={title ? <><FileCodeIcon aria-hidden="true"/>{title}</> : undefined}
    wrap={wrap} onWrapChange={next => { setWrap(next); onWrapChange(next); }}
    actions={mode === 'highlighted' ? <Button type="button" intent="ghost" size="icon-xs"
      aria-label="Download" onClick={() => { onDownload(); download(code); }}><DownloadIcon aria-hidden="true"/></Button> : undefined} />;
}

const meta = {
  title: 'Components/Code Block',
  id: 'components-code-block',
  decorators: [(Story, { globals }) => <ShadcnPreview recipe={globals.recipe}><Story /></ShadcnPreview>],
  args: { ...codeBlockArgs, code: codeBlockCode, mode: 'highlighted', size: 'default', variant: 'default',
    onWrapChange: fn().mockName('onWrapChange'), onCopySuccess: fn().mockName('onCopySuccess'),
    onCopyError: fn().mockName('onCopyError'), onDownload: fn().mockName('onDownload') },
  argTypes: { title: { control: 'text' }, code: { control: 'text' },
    mode: { control: false }, lineNumbers: { control: 'boolean' }, startLine: { control: 'number' },
    wrap: { control: 'boolean' }, size: { control: 'radio', options: ['default','sm'] },
    variant: { control: 'radio', options: ['default','destructive'] },
    onWrapChange: { control: false }, onCopySuccess: { control: false },
    onCopyError: { control: false }, onDownload: { control: false } },
  render: args => <Demo key={String(args.wrap)} {...args} />,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<typeof meta>;

const play: Story['play'] = async ({ args, canvasElement }) => {
  const canvas = within(canvasElement);
  const code = canvas.getByRole('region', { name: 'Code' });
  const toggle = canvas.getByRole('button', { name: 'Wrap lines' });
  await expect(code).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-pressed', String(args.wrap));
  await userEvent.click(toggle);
  await expect(args.onWrapChange).toHaveBeenCalledWith(!args.wrap);
  await expect(toggle).toHaveAttribute('aria-pressed', String(!args.wrap));
  await userEvent.click(toggle);
  await expect(toggle).toHaveAttribute('aria-pressed', String(args.wrap));
  if (args.mode === 'highlighted') await waitFor(() => expect(code.querySelector('.ds-code-block-token')).not.toBeNull());
  if (args.mode === 'diff') {
    await expect(code.querySelector('[data-variant="added"]')).not.toBeNull();
    await expect(code.querySelector('[data-variant="removed"]')).not.toBeNull();
  }
  if (args.mode === 'plain' && !args.lineNumbers) await expect(code.querySelector('code')?.textContent).toBe(args.code);
};

export const Default: Story = { play };
export const PlainOutput: Story = { args: { title: '', mode: 'plain', code: codeBlockOutput, lineNumbers: false }, play };
export const Diff: Story = { args: { title: 'greeting.tsx', mode: 'diff', code: 'function greet() {\n  return "Hi"\n  return "Hello!"\n}', startLine: 8 }, play };
export const SmallError: Story = { args: { title: 'Build failed', mode: 'plain', code: 'Error: invalid configuration\nRun the validation command before retrying.', variant: 'destructive', size: 'sm', wrap: true, lineNumbers: false }, play };
