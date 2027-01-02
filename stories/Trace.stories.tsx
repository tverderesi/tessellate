import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { FileText, Search, Check } from 'lucide-react';
import { Trace, TraceLine, TraceIcon, TraceTitle, TraceDescription, TraceCollapsible, TraceCollapsibleTrigger, TraceCollapsibleContent, TraceLog, type TraceStatus, type TraceEntry } from '../src/shadcn/trace.js';
import { Button } from '../src/shadcn/button.js';
import { ShadcnPreview } from './ShadcnPreview';
import '../styles/trace.css';
type Args={status:'complete'|TraceStatus; controlled:boolean; empty:boolean; maxWidth:number; onOpenChange:(open:boolean)=>void};
const meta={title: 'Components/Trace',id: 'components-trace',decorators:[(Story,{globals})=><ShadcnPreview recipe={globals.recipe}><Story/></ShadcnPreview>],tags:['autodocs'],
 args:{status:'running',controlled:false,empty:false,maxWidth:480,onOpenChange:fn().mockName('onOpenChange')},
 argTypes:{status:{control:'select',options:['complete','running','error','pending']},controlled:{control:'boolean'},empty:{control:'boolean'},maxWidth:{control:{type:'number',min:240,max:720}},onOpenChange:{control:false}},
 render:args=><Example {...args}/>} satisfies Meta<Args>;

function Example(args:Args){
 const [open,setOpen]=useState(false);
 const [completed,setCompleted]=useState(false);
 const state=completed?'complete':args.status;
 const rows:TraceEntry[]=[
  {id:'prepare',title:'Read build report',description:'180 ms',icon:<FileText/>,details:<p>Report received. 12 tasks listed.</p>},
  {id:'test',title:'Run component checks',status:state==='complete'?undefined:state,description:'3 checks',details:<p>Keyboard, layout, and theme fixtures. {state==='error'?'One check failed.':'No external commands executed by this component.'}</p>},
  {id:'summary',title:'Prepare summary',status:'pending',details:<p>Waiting for the application to supply a result.</p>},
 ];
 if(args.empty)return <TraceLog label="Build activity" entries={[]} emptyText="No recorded activity."/>;
 return <div style={{maxWidth:args.maxWidth,width:'100%'}}>
  <TraceLog label="Build activity" entries={rows}/>
  <Trace className="mt-3"><TraceCollapsible open={args.controlled?open:undefined} onOpenChange={value=>{setOpen(value);args.onOpenChange(value)}}>
   <TraceCollapsibleTrigger><TraceLine><TraceIcon><Search/></TraceIcon><TraceTitle>Inspect artifact</TraceTitle><TraceDescription>Complete · 42 KB</TraceDescription></TraceLine></TraceCollapsibleTrigger>
   <TraceCollapsibleContent><p>Artifact checksum verified.</p><a href="#artifact">Artifact details</a></TraceCollapsibleContent>
  </TraceCollapsible>
  <TraceLine><TraceIcon><Check/></TraceIcon><TraceTitle>Review completed</TraceTitle><TraceDescription>Complete</TraceDescription></TraceLine></Trace>
  <Button style={{marginTop:12}} intent="outline" size="sm" onClick={()=>setCompleted(value=>!value)}>{completed?'Restore fixture':'Mark checks complete'}</Button>
 </div>
}
export default meta;
type Story=StoryObj<typeof meta>;
const ready:Story['play']=async({canvasElement,args})=>{
 const canvas=within(canvasElement);
 if(args.empty){await expect(canvas.getByRole('status')).toHaveTextContent('No recorded activity.');return}
 await expect(canvas.getByRole('list',{name:'Build activity'})).toBeInTheDocument();
 const trigger=canvas.getByRole('button',{name:/Read build report/});
 await userEvent.click(trigger);await expect(trigger).toHaveAttribute('aria-expanded','true');
 await expect(canvas.getByText('Report received. 12 tasks listed.')).toBeVisible();
 await userEvent.click(trigger);await expect(trigger).toHaveAttribute('aria-expanded','false');
};
export const Default:Story={play:ready};
export const Error:Story={args:{status:'error'},play:ready};
export const Pending:Story={args:{status:'pending'},play:ready};
export const Controlled:Story={args:{controlled:true},play:ready};
export const Empty:Story={args:{empty:true},play:ready};
export const Responsive:Story={args:{maxWidth:320},play:async({canvasElement})=>{await expect(within(canvasElement).getByRole('list',{name:'Build activity'})).toBeInTheDocument()}};
