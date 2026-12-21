"use client";

import {
  Background, Handle, Panel, Position, ReactFlow, useReactFlow,
  type Connection, type Edge, type Node, type NodeChange, type NodeProps,
  type ReactFlowProps,
} from '@xyflow/react';
import { useMemo } from 'react';
import { Maximize, Minus, Plus } from 'lucide-react';
import { Button } from './Button.js';

export type DiagramNode = Node<{ label: string; description?: string }>;
export type DiagramEdge = Edge;
export type DiagramConnection = Connection;
export type DiagramNodeChange = NodeChange<DiagramNode>;
export { applyNodeChanges } from '@xyflow/react';

const nodeTypes = { diagram: DiagramCard };
function DiagramCard({ data }: NodeProps<DiagramNode>) {
  return (
    <div className="ds-diagram-card">
      <Handle type="target" position={Position.Left} />
      <span className="ds-diagram-title">{data.label}</span>
      {data.description && <span className="ds-diagram-description">{data.description}</span>}
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

export type DiagramCanvasProps = {
  label: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  onNodesChange?: (changes: DiagramNodeChange[]) => void;
  onConnect?: (connection: DiagramConnection) => void;
  onSelectNode?: (id: string) => void;
  readOnly?: boolean;
  emptyText?: string;
  height?: number;
  labels?: Partial<Record<'zoomIn' | 'zoomOut' | 'fit', string>>;
  nodeTypes?: ReactFlowProps<DiagramNode, DiagramEdge>['nodeTypes'];
  edgeTypes?: ReactFlowProps<DiagramNode, DiagramEdge>['edgeTypes'];
};
function CanvasControls({ labels }: Pick<DiagramCanvasProps, 'labels'>) {
  const flow = useReactFlow();
  return (
    <Panel position="bottom-left" className="ds-diagram-controls">
      <Button intent="outline" size="icon" aria-label={labels?.zoomIn ?? 'Zoom in'} onClick={() => void flow.zoomIn()}><Plus aria-hidden="true" /></Button>
      <Button intent="outline" size="icon" aria-label={labels?.zoomOut ?? 'Zoom out'} onClick={() => void flow.zoomOut()}><Minus aria-hidden="true" /></Button>
      <Button intent="outline" size="icon" aria-label={labels?.fit ?? 'Fit diagram'} onClick={() => void flow.fitView({ padding: 0.2 })}><Maximize aria-hidden="true" /></Button>
    </Panel>
  );
}

export function DiagramCanvas({
  label, nodes, edges, onNodesChange, onConnect, onSelectNode, readOnly = false,
  emptyText = 'No nodes yet.', height = 380, labels, nodeTypes: customNodes, edgeTypes,
}: DiagramCanvasProps) {
  const canMove = !readOnly && !!onNodesChange;
  const canConnect = !readOnly && !!onConnect;
  const canvasNodes = useMemo(() => nodes.map((node) => ({
    ...node, type: node.type ?? 'diagram', ariaLabel: node.ariaLabel ?? node.data.label,
    draggable: canMove && node.draggable !== false,
    connectable: canConnect && node.connectable !== false,
    selectable: !readOnly && node.selectable !== false,
  })), [nodes, canMove, canConnect, readOnly]);
  const renderers = useMemo(() => ({ ...nodeTypes, ...customNodes }), [customNodes]);
  return (
    <section aria-label={label} className="ds-diagram" style={{ height }}>
      <ReactFlow<DiagramNode, DiagramEdge>
        nodes={canvasNodes} edges={edges} onNodesChange={canMove ? onNodesChange : undefined}
        onConnect={canConnect ? onConnect : undefined}
        onNodeClick={onSelectNode ? (_, node) => onSelectNode(node.id) : undefined}
        nodeTypes={renderers} edgeTypes={edgeTypes}
        nodesDraggable={canMove} nodesConnectable={canConnect} elementsSelectable={!readOnly}
        edgesFocusable={false} deleteKeyCode={null} fitView fitViewOptions={{ padding: .2, maxZoom: 1 }}
      >
        <Background className="ds-diagram-dots" gap={20} />
        <CanvasControls labels={labels} />
      </ReactFlow>
      {!nodes.length && <p className="ds-diagram-empty" role="status">{emptyText}</p>}
    </section>
  );
}
