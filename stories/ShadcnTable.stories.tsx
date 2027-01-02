import type { Meta, StoryObj } from '@storybook/react-vite';
import { useMemo, useRef } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell, TableCaption } from '../src/shadcn/table.js';
import { VirtualizedTable, type VirtualizedTableColumn, type VirtualizedTableHandle } from '../src/shadcn/virtualized-table.js';
import { Button } from '../src/shadcn/button.js';
import { virtualTableArgs } from '../docs/virtualized-table-example.mjs';
import { ShadcnPreview } from './ShadcnPreview';
import '../styles/virtualized-table.css';

type Args = typeof virtualTableArgs & {onJump: (index:number) => void; onOpen: (id:number) => void};
type Document = {id:number; name:string; status:string};
const getRowKey = (row:Document) => row.id;
function TableExample({count, viewportHeight, estimateSize, overscan, virtualize, stickyHeader, variableHeight, onJump, onOpen}:Args) {
  const rows = useMemo(() => Array.from({length: Math.max(0, Math.floor(count))}, (_, i):Document => ({
    id: i + 1, name: 'Document ' + (i + 1), status: i % 2 ? 'Ready' : 'Draft',
  })), [count]);
  const columns = useMemo<VirtualizedTableColumn<Document>[]>(() => [
    { id:'number', header:'ID', width:100, cell:row => <span className="bg-background text-foreground">DOC-{row.id}</span> },
    { id:'title', header:'Title', rowHeader:true, cell:(row,index) => <div style={{minHeight: variableHeight && index % 2 ? 64 : 24}}><span className="bg-background text-foreground">{row.name}</span></div> },
    { id:'status', header:'Status', width:100, cell:row => <span className="bg-background text-foreground">{row.status}</span> },
    { id:'open', header:'Action', width:84, cell:row => <Button type="button" size="xs" intent="outline" aria-label={'Open ' + row.name} onClick={() => onOpen(row.id)}>Open</Button> },
  ], [variableHeight,onOpen]);
  const table = useRef<VirtualizedTableHandle>(null);
  function jump(index:number) { table.current?.scrollToIndex(index,index ? 'end' : 'start'); onJump(index); }
  return <div style={{maxWidth:560}}>
    <div className="flex gap-2 mb-2">
      <Button type="button" size="sm" intent="outline" disabled={!count} onClick={()=>jump(0)}>Jump to first</Button>
      <Button type="button" size="sm" intent="outline" disabled={!count} onClick={()=>jump(rows.length-1)}>Jump to last</Button>
    </div>
    <VirtualizedTable ref={table} label="Documents" rows={rows} columns={columns} getRowKey={getRowKey}
      minWidth={420} height={viewportHeight} estimateSize={estimateSize} overscan={overscan}
      virtualize={virtualize} stickyHeader={stickyHeader} className="rounded-md border" />
  </div>;
}

const meta = {title: 'Components/Table', id: 'components-table',
  decorators:[(Story,{globals})=><ShadcnPreview recipe={globals.recipe}><Story/></ShadcnPreview>], tags:['autodocs'],
  args:{...virtualTableArgs,onJump:fn().mockName('onJump'),onOpen:fn().mockName('onOpen')},
  argTypes:{
    count:{control:{type:'number',min:0,max:100000}}, viewportHeight:{control:{type:'number',min:100,max:600}},
    estimateSize:{control:{type:'number',min:16}}, overscan:{control:{type:'number',min:0,max:30}},
    virtualize:{control:'boolean'}, stickyHeader:{control:'boolean'}, variableHeight:{control:'boolean'},
    onJump:{control:false},onOpen:{control:false},
  },
  render:args=><TableExample {...args}/>,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default:Story = {render:()=><Table><TableCaption>Documents</TableCaption><TableHeader><TableRow><TableHead scope="col">Title</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell>Plan</TableCell></TableRow></TableBody></Table>,play:async({canvasElement})=>{await expect(within(canvasElement).getByText('Plan')).toBeInTheDocument();}};
const playVirtual:Story['play'] = async({args,canvasElement})=>{
  const canvas=within(canvasElement);
  if (!args.count) {
    await expect(canvas.getByRole('status')).toHaveTextContent('No rows.');
    await expect(canvas.getByRole('button',{name:'Jump to last'})).toBeDisabled();
    return;
  }
  const table=canvas.getByRole('table',{name:'Documents'});
  await waitFor(()=>expect(within(table).getByRole('rowheader',{name:'Document 1',exact:true})).toBeInTheDocument());
  if(args.virtualize && args.count>50) await expect(within(table).getAllByRole('row').length).toBeLessThan(50);
  await userEvent.click(canvas.getByRole('button',{name:'Jump to last'}));
  await expect(args.onJump).toHaveBeenCalledWith(args.count-1);
  await waitFor(()=>expect(within(table).getByRole('rowheader',{name:'Document '+args.count,exact:true})).toBeInTheDocument());
  await userEvent.click(canvas.getByRole('button',{name:'Jump to first'}));
  await waitFor(()=>expect(within(table).getByRole('rowheader',{name:'Document 1',exact:true})).toBeInTheDocument());
};
export const Virtualized:Story={play:playVirtual};
export const VariableHeight:Story={args:{count:5000,variableHeight:true},play:playVirtual};
export const RenderAll:Story={args:{count:30,virtualize:false},play:playVirtual};
export const Empty:Story={args:{count:0},play:playVirtual};
