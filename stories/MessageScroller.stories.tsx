import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { MessageScrollerProvider, MessageTranscript, useMessageScroller,
  useMessageScrollerScrollable, useMessageScrollerVisibility } from '../src/shadcn/message-scroller.js';
import { Message, MessageContent, MessageHeader } from '../src/shadcn/message.js';
import { Bubble, BubbleContent } from '../src/shadcn/bubble.js';
import { Button } from '../src/shadcn/button.js';
import { ShadcnPreview } from './ShadcnPreview';
import '../styles/message-scroller.css';

type ChatEntry = {id:string; role:'user'|'assistant'; text:string};
const initialEntries: ChatEntry[] = Array.from({length:14},(_,index)=>({
  id:String(index+1),role:index%2===0?'user':'assistant',
  text:index%2===0?'Question '+(index+1)+': what should we build next?'
    :'Reply '+(index+1)+': keep the transcript and its controls separate. The reader should be able to revisit older context without jumping away. Add the next feature deliberately.',
}));
type Args = {
  height:number; autoScroll:boolean; openingPosition:'start'|'end'|'last-anchor'; busy:boolean;
  onNavigate: (target:string, accepted:boolean)=>void; onHistory: (count:number)=>void;
  onAppend: (id:string)=>void; onGrow: (id:string)=>void;
};
const getMessageId=(message:ChatEntry)=>message.id;
const isAnchor=(message:ChatEntry)=>message.role==='user';
function TranscriptDemo({height,busy,onNavigate,onHistory,onAppend,onGrow}: Args) {
  const [messages,setMessages]=useState(initialEntries);
  const [historyCount,setHistoryCount]=useState(0);
  const scroller=useMessageScroller();
  const scrollable=useMessageScrollerScrollable();
  const visibility=useMessageScrollerVisibility();
  function jump(target:string) {
    const options={behavior:'auto' as const};
    const accepted=target==='start'?scroller.scrollToStart(options):target==='end'?scroller.scrollToEnd(options)
      :scroller.scrollToMessage(target,{...options,align:'start'});
    onNavigate(target,accepted);
  }
  function prepend(){
    const next=historyCount+1;
    const older:ChatEntry[]=[{id:'history-'+next+'-a',role:'user',text:'Earlier question '+next},
      {id:'history-'+next+'-b',role:'assistant',text:'Earlier reply '+next+': a little more context from a previous turn.'}];
    setMessages(current=>[...older,...current]);setHistoryCount(next);onHistory(older.length);
  }
  function append(){
    const id='reply-'+(messages.length+1)+'-'+historyCount;
    setMessages(current=>[...current,{id,role:'assistant',text:'New reply: a new message arrived at the end of the transcript.'}]);onAppend(id);
  }
  function grow(){
    const last=messages.at(-1)!;
    setMessages(current=>current.map(m=>m.id===last.id?{...m,text:m.text+' '+('More streamed context. '.repeat(20)).trim()}:m));onGrow(last.id);
  }
  return <div style={{maxWidth:560}}>
    <div className="flex flex-wrap gap-2 mb-3">
      <Button size="sm" intent="outline" onClick={()=>jump('start')}>First message</Button>
      <Button size="sm" intent="outline" onClick={()=>jump('6')}>Jump to message 6</Button>
      <Button size="sm" intent="outline" onClick={()=>jump('end')}>Latest message</Button>
      <Button size="sm" intent="outline" onClick={prepend}>Load earlier</Button>
      <Button size="sm" intent="outline" onClick={append}>Append reply</Button>
      <Button size="sm" intent="outline" onClick={grow}>Grow reply</Button>
    </div>
    <div style={{height}} className="rounded-lg border bg-background">
      <MessageTranscript label="Conversation" messages={messages} getMessageId={getMessageId}
        isAnchor={isAnchor} busy={busy} jumpToLatestLabel="Jump to latest reply"
        renderMessage={message=><Message align={message.role==='user'?'end':'start'}>
          <MessageContent><MessageHeader>{message.role==='user'?'You':'Assistant'}</MessageHeader>
            <Bubble intent={message.role==='user'?'outline':'muted'}><BubbleContent>{message.text}</BubbleContent></Bubble>
          </MessageContent>
        </Message>} />
    </div>
    <p className="text-sm mt-2">Visible messages: <span data-visible-count>{visibility.visibleMessageIds.length}</span>
      <span data-scroll-start={scrollable.start} data-scroll-end={scrollable.end}> · {scrollable.end?'More below':'At latest'}</span></p>
  </div>;
}
function Demo(args:Args) {
  return <MessageScrollerProvider key={args.openingPosition} autoScroll={args.autoScroll} defaultScrollPosition={args.openingPosition}>
    <TranscriptDemo {...args}/>
  </MessageScrollerProvider>;
}
const meta={
  title: 'Components/Message Scroller', id: 'components-message-scroller',
  decorators:[(Story,{globals})=><ShadcnPreview recipe={globals.recipe}><Story/></ShadcnPreview>],tags:['autodocs'],
  args:{height:320, autoScroll:false, openingPosition:'end', busy:false,onNavigate:fn().mockName('onNavigate'),
    onHistory:fn().mockName('onHistory'),onAppend:fn().mockName('onAppend'),onGrow:fn().mockName('onGrow')},
  argTypes:{height:{control:{type:'number',min:160,max:600}},autoScroll:{control:'boolean'},
    openingPosition:{control:'select',options:['start','end','last-anchor']},busy:{control:'boolean'},
    onNavigate:{control:false},onHistory:{control:false},onAppend:{control:false},onGrow:{control:false}},
  render:args=><Demo {...args}/>,
} satisfies Meta<Args>;
export default meta;
type Story=StoryObj<typeof meta>;
const play:Story['play']=async({canvasElement,args})=>{
  const canvas=within(canvasElement),region=await canvas.findByRole('region',{name:'Conversation'});
  await expect(region).toBeInTheDocument();
  await expect(within(region).getByRole('log')).toHaveAttribute('aria-busy',String(args.busy));
  await waitFor(()=>expect(region.scrollHeight).toBeGreaterThan(region.clientHeight));
  if (args.openingPosition==='start') await waitFor(()=>expect(region.scrollTop).toBeLessThan(10));
  else await waitFor(()=>{const row=region.querySelector('[data-message-id="13"]')!; expect(row.getBoundingClientRect().bottom).toBeGreaterThan(region.getBoundingClientRect().top); expect(row.getBoundingClientRect().top).toBeLessThan(region.getBoundingClientRect().bottom);});
  await userEvent.click(canvas.getByRole('button',{name:'First message'}));
  await expect(args.onNavigate).toHaveBeenCalledWith('start',true);
  await waitFor(()=>expect(region.scrollTop).toBeLessThan(10));
  await userEvent.click(canvas.getByRole('button',{name:'Latest message'}));
  await expect(args.onNavigate).toHaveBeenCalledWith('end',true);
};
export const Default:Story={play};
export const Streaming:Story={args:{autoScroll:true,busy:true},play};
export const SavedThread:Story={args:{openingPosition:'last-anchor'},play};
export const Start:Story={args:{openingPosition:'start'},play};
