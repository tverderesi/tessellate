import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor, within } from 'storybook/test';
import { DiagramCanvas, applyNodeChanges, type DiagramNode, type DiagramNodeChange, type DiagramConnection } from '../src/DiagramCanvas';
import { diagramNodes, diagramEdges } from '../docs/diagram-canvas-example.mjs';
import '../styles/diagram-canvas.css';

type Args = { label: string; emptyText: string; readOnly: boolean; empty: boolean; onMove: (changes: DiagramNodeChange[]) => void; onLink: (connection: DiagramConnection) => void };
function Example({ empty, onMove, onLink, ...args }: Args) {
  const [nodes, setNodes] = useState<DiagramNode[]>(diagramNodes as DiagramNode[]);
  const [edges, setEdges] = useState(diagramEdges);
  return <DiagramCanvas {...args} nodes={empty ? [] : nodes} edges={empty ? [] : edges}
    onNodesChange={(changes) => {
      setNodes((current) => applyNodeChanges(changes, current));
      if (changes.some((change) => change.type === 'position')) onMove(changes);
    }}
    onConnect={(connection) => {
      const { source, target } = connection;
      onLink(connection);
      setEdges(current => source === target || current.some(edge => edge.source === source && edge.target === target)
        ? current : [...current, { id: source + ':' + target, source, target }]);
    }} />;
}

const meta = {
  title: 'Components/Diagram Canvas', id: 'components-diagram-canvas',
  args: { label: 'Review workflow', emptyText: 'No nodes yet.', readOnly: false, empty: false, onMove: fn().mockName('onNodesChange'), onLink: fn().mockName('onConnect') },
  argTypes: { label: { control: 'text' }, emptyText: { control: 'text' }, readOnly: { control: 'boolean' }, empty: { control: false }, onMove: { control: false }, onLink: { control: false } },
  render: (args) => <Example {...args} />,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('region', { name: args.label })).toBeVisible();
    await waitFor(() => expect(canvas.getByText('Draft')).toBeVisible());
    await expect(canvas.getByText('Review')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Fit diagram' })).toBeEnabled();
  },
};
export const ReadOnly: Story = { args: { readOnly: true }, play: async ({ canvasElement }) => {
  await waitFor(() => expect(within(canvasElement).getByText('Draft').closest('.react-flow__node')).not.toHaveClass('draggable'));
} };
export const Empty: Story = { args: { empty: true }, play: async ({ canvasElement, args }) => {
  await expect(within(canvasElement).getByRole('status')).toHaveTextContent(args.emptyText);
} };
