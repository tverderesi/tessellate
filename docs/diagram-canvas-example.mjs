export const diagramNodes = [
  { id: 'draft', type: 'diagram', position: { x: 0, y: 0 }, data: { label: 'Draft', description: 'Prepare the outline' } },
  { id: 'review', type: 'diagram', position: { x: 255, y: 0 }, data: { label: 'Review', description: 'Check the details' } },
];
export const diagramEdges = [{ id: 'draft-review', source: 'draft', target: 'review' }];
export const diagramExample = `import { useState } from 'react';
import { DiagramCanvas, applyNodeChanges, type DiagramNode, type DiagramEdge } from '@tverderesi/tessellate/diagram-canvas';
import '@tverderesi/tessellate/styles/diagram-canvas.css';

export function ReviewDiagram() {
  const [nodes, setNodes] = useState<DiagramNode[]>(${JSON.stringify(diagramNodes, null, 2)});
  const [edges, setEdges] = useState<DiagramEdge[]>(${JSON.stringify(diagramEdges, null, 2)});
  return <DiagramCanvas label="Review workflow" nodes={nodes} edges={edges}
    onNodesChange={(changes) => setNodes((current) => applyNodeChanges(changes, current))}
    onConnect={(connection) => setEdges((current) => [...current, { ...connection, id: crypto.randomUUID() }])} />;
}`;
