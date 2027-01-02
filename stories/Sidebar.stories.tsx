import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, useEffect } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Home, Inbox, Calendar, Search, Settings, Plus, Building2 } from 'lucide-react';
import { Sidebar, SidebarProvider, SidebarTrigger, SidebarInset, SidebarHeader, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarGroupAction, SidebarGroupContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarMenuBadge, SidebarMenuAction, SidebarMenuSub, SidebarMenuSubItem, SidebarMenuSubButton, SidebarInput, SidebarSeparator, SidebarRail, useSidebar } from '../src/shadcn/sidebar.js';
import { ShadcnPreview } from './ShadcnPreview';
import '../styles/sidebar.css';

type Args={side:'left'|'right';variant:'sidebar'|'floating'|'inset';collapsible:'offcanvas'|'icon'|'none'; controlled:boolean;expanded:boolean;onOpenChange:(open:boolean)=>void;onNavigate:(destination:string)=>void;onAction:()=>void};
const entries=[{label:'Home',icon:Home},{label:'Inbox',icon:Inbox},{label:'Calendar',icon:Calendar},{label:'Search',icon:Search},{label:'Settings',icon:Settings}];
function Navigation({args,active,onNavigate}:{args:Args;active:string;onNavigate:(name:string)=>void}){
 const {isMobile,setOpenMobile}=useSidebar();
 return <Sidebar side={args.side} variant={args.variant} collapsible={args.collapsible}>
  <SidebarHeader><SidebarMenu><SidebarMenuItem><SidebarMenuButton size="lg" tooltip="Workspace"><Building2 aria-hidden/><span>Workspace</span></SidebarMenuButton></SidebarMenuItem></SidebarMenu><SidebarInput aria-label="Search navigation" placeholder="Search…" /></SidebarHeader>
  <SidebarSeparator/>
  <SidebarContent><SidebarGroup><SidebarGroupLabel>Application</SidebarGroupLabel><SidebarGroupAction aria-label="Add project" onClick={args.onAction}><Plus aria-hidden/></SidebarGroupAction>
   <SidebarGroupContent><nav aria-label="Application"><SidebarMenu>{entries.map(({label:title,icon:Icon})=><SidebarMenuItem key={title}>
    <SidebarMenuButton render={<a href={'#'+title.toLowerCase()} />} isActive={active===title} aria-current={active===title?'page':undefined} tooltip={title}
      onClick={event=>{event.preventDefault();onNavigate(title);if(isMobile)setOpenMobile(false)}}><Icon aria-hidden/><span>{title}</span></SidebarMenuButton>
    {title==='Inbox'&&<SidebarMenuBadge>3</SidebarMenuBadge>}
    {title==='Calendar'&&<SidebarMenuAction aria-label="Add event" onClick={args.onAction}><Plus aria-hidden/></SidebarMenuAction>}
    {title==='Settings'&&<SidebarMenuSub><SidebarMenuSubItem><SidebarMenuSubButton href="#profile" isActive={active==='Profile'} aria-current={active==='Profile'?'page':undefined} onClick={event=>{event.preventDefault();onNavigate('Profile');if(isMobile)setOpenMobile(false)}}>Profile</SidebarMenuSubButton></SidebarMenuSubItem></SidebarMenuSub>}
   </SidebarMenuItem>)}</SidebarMenu></nav></SidebarGroupContent>
  </SidebarGroup></SidebarContent>
  <SidebarFooter><div style={{padding:'0.5rem',fontSize:12}}>Personal workspace</div></SidebarFooter><SidebarRail/>
 </Sidebar>
}
function Example(args:Args){
 const [open,setOpen]=useState(args.expanded);
 const [active,setActive]=useState('Home');
 useEffect(()=>setOpen(args.expanded),[args.expanded]);
 const navigate=(name:string)=>{setActive(name);args.onNavigate(name)};
 return <SidebarProvider key={args.controlled?'controlled':'uncontrolled'} defaultOpen={args.expanded} open={args.controlled?open:undefined}
  onOpenChange={value=>{setOpen(value);args.onOpenChange(value)}} style={{minHeight:500}}>
  <Navigation args={args} active={active} onNavigate={navigate}/>
  <SidebarInset><header style={{display:'flex',alignItems:'center',gap:12,padding:16,borderBottom:'1px solid var(--border)'}}>
   {args.collapsible!=='none'&&<SidebarTrigger/>}<span>Workspace / {active}</span></header>
   <section style={{padding:24}}><h1 style={{fontSize:22,fontWeight:600}}>{active}</h1><p style={{marginTop:8}}>Your workspace overview.</p>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(160px,100%),1fr))',gap:12,marginTop:24}}>
    {['Upcoming events','Documents','Notifications'].map(title=><div key={title} style={{border:'1px solid var(--border)',borderRadius:10,padding:16,minHeight:100}}>{title}</div>)}</div></section>
  </SidebarInset>
 </SidebarProvider>
}
const meta={title: 'Components/Sidebar', id: 'components-sidebar',decorators:[(Story,{globals})=><ShadcnPreview recipe={globals.recipe} layout="benchmark"><Story/></ShadcnPreview>],tags:['autodocs'],parameters:{layout:'fullscreen'},
 args:{side:'left',variant:'sidebar',collapsible:'icon',controlled:true,expanded:true,onOpenChange:fn().mockName('onOpenChange'),onNavigate:fn().mockName('onNavigate'),onAction:fn().mockName('onAction')},argTypes:{
 side:{control:'select',options:['left','right']},variant:{control:'select',options:['sidebar','floating','inset']},collapsible:{control:'select',options:['offcanvas','icon','none']},controlled:{control:'boolean'},expanded:{control:'boolean'},onOpenChange:{control:false},onNavigate:{control:false},onAction:{control:false}},render:args=><Example {...args}/>
} satisfies Meta<Args>;
export default meta;
type Story=StoryObj<typeof meta>;
export const Default:Story={play:async({canvasElement,args})=>{
 const canvas=within(canvasElement);
 await expect(canvas.getByRole('heading',{name:'Home'})).toBeInTheDocument();
 if(window.innerWidth<768)return;
 const trigger=canvasElement.querySelector<HTMLButtonElement>('[data-slot=sidebar-trigger]')!;
 await userEvent.click(trigger);await expect(trigger).toHaveAttribute('aria-expanded','false');
 await expect(args.onOpenChange).toHaveBeenCalledWith(false);
 await userEvent.click(trigger);await expect(trigger).toHaveAttribute('aria-expanded','true');
}};
const ready:Story['play']=async({canvasElement})=>{await expect(within(canvasElement).getByRole('heading',{name:'Home'})).toBeInTheDocument()};
export const Offcanvas:Story={args:{collapsible:'offcanvas',controlled:false},play:ready};
export const Floating:Story={args:{variant:'floating',side:'right'},play:ready};
export const Inset:Story={args:{variant:'inset'},play:ready};
export const Static:Story={args:{collapsible:'none'},play:ready};
export const Responsive:Story={args:{collapsible:'offcanvas'},play:ready};
