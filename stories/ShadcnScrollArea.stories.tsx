import type { Meta, StoryObj } from '@storybook/react-vite';
import { useMemo, useRef } from 'react';
import { expect, fn, userEvent, within, waitFor } from 'storybook/test';
import { Button } from '../src/shadcn/button.js';
import { ScrollArea } from '../src/shadcn/scroll-area.js';
import { VirtualizedScrollArea, type VirtualizedScrollAreaHandle } from '../src/shadcn/virtualized-scroll-area.js';
import { virtualScrollArgs } from '../docs/virtualized-scroll-area-example.mjs';
import { ShadcnPreview } from './ShadcnPreview';
import '../styles/virtualized-scroll-area.css';

type Args = typeof virtualScrollArgs & {
  variableHeight: boolean;
  onJump: (index: number) => void;
  onRowAction: (id: number) => void;
};
const getItemKey = (item: {id:number}) => item.id;

function VirtualExample({ count, viewportHeight, overscan, estimateSize, virtualize, variableHeight, onJump, onRowAction }: Args) {
  const items = useMemo(() => Array.from({ length: Math.max(0, Math.floor(count)) },
    (_, index) => ({id: index + 1, label: 'Document ' + (index + 1)})), [count]);
  const list = useRef<VirtualizedScrollAreaHandle>(null);
  function jump(index: number) { list.current?.scrollToIndex(index, index ? 'end' : 'start'); onJump(index); }
  return <div style={{ maxWidth: 440 }}>
    <div className="flex gap-2 mb-2">
      <Button type="button" size="sm" intent="outline" disabled={!items.length} onClick={() => jump(0)}>Jump to first</Button>
      <Button type="button" size="sm" intent="outline" disabled={!items.length} onClick={() => jump(items.length - 1)}>Jump to last</Button>
    </div>
    <VirtualizedScrollArea ref={list} label="Documents" items={items} getItemKey={getItemKey}
      height={viewportHeight} overscan={overscan} estimateSize={estimateSize} virtualize={virtualize}
      className="rounded-md border" renderItem={(item, index) => <div style={{ minHeight: variableHeight && index % 2 ? 64 : 40,
        padding: '4px 8px', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderBottom: '1px solid var(--border)' }}>
        <span>{item.label}</span>
        <Button type="button" size="xs" intent="ghost" aria-label={'Open ' + item.label} onClick={() => onRowAction(item.id)}>Open</Button>
      </div>} />
  </div>;
}

const meta = { title: 'Components/Scroll Area', id: 'components-scroll-area',
  decorators: [(Story, { globals }) => <ShadcnPreview recipe={globals.recipe}><Story /></ShadcnPreview>],
  tags: ['autodocs'],
  args: { ...virtualScrollArgs, variableHeight: false, onJump: fn().mockName('onJump'), onRowAction: fn().mockName('onRowAction') },
  argTypes: {
    count: { control: { type: 'number', min: 0, max: 100000 } }, viewportHeight: { control: { type: 'number', min: 80, max: 600 } },
    overscan: { control: { type: 'number', min: 0, max: 30 } }, estimateSize: { control: { type: 'number', min: 16 } },
    virtualize: { control: 'boolean' }, variableHeight: { control: 'boolean' },
    onJump: { control: false }, onRowAction: { control: false },
  },
  render: args => <VirtualExample {...args} />,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (<ScrollArea className="h-24 w-48 rounded-md border" viewportProps={{role:"region", "aria-label":"Documents", tabIndex:0}}><div className="p-3">{Array.from({length: 12}, (_, i) => <p key={i}><span className="bg-background text-foreground">Document {i + 1}</span></p>)}</div></ScrollArea>),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Document 1', {exact:true})).toBeInTheDocument();
    await expect(within(canvasElement).getByText('Document 12', {exact:true})).toBeInTheDocument();
  },
};

const playVirtual: Story['play'] = async ({args, canvasElement}) => {
  const canvas = within(canvasElement);
  const area = canvas.getByRole('region', {name: 'Documents'});
  const first = canvas.getByRole('button', {name: 'Jump to first'});
  const last = canvas.getByRole('button', {name: 'Jump to last'});
  if (!args.count) {
    await expect(canvas.getByRole('status')).toHaveTextContent('No items.');
    await expect(last).toBeDisabled();
    return;
  }
  await waitFor(() => expect(within(area).getByText('Document 1', {exact:true})).toBeInTheDocument());
  if (args.virtualize && args.count > 50) await expect(within(area).getAllByRole('listitem').length).toBeLessThan(50);
  await userEvent.click(last);
  await expect(args.onJump).toHaveBeenCalledWith(args.count - 1);
  await waitFor(() => expect(within(area).getByText('Document ' + args.count, {exact:true})).toBeInTheDocument());
  await userEvent.click(first);
  await waitFor(() => expect(within(area).getByText('Document 1', {exact:true})).toBeInTheDocument());
};

export const Virtualized: Story = {play: playVirtual};
export const VariableHeight: Story = {args: {count: 5000, variableHeight: true}, play: playVirtual};
export const RenderAll: Story = {args: {count: 30, virtualize: false}, play: playVirtual};
export const Empty: Story = {args: {count: 0}, play: playVirtual};
