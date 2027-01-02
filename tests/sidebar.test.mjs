import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import * as sidebar from '@tverderesi/tessellate/sidebar';
import * as compat from '@tverderesi/tessellate/shadcn/sidebar';
import {componentDocumentation} from '../docs/component-documentation.mjs';
test('Sidebar compound exports, SSR desktop state, and native links',()=>{
  for(const name of ['Sidebar','SidebarProvider','SidebarTrigger','SidebarInset','SidebarHeader','SidebarContent','SidebarFooter','SidebarGroup','SidebarGroupLabel','SidebarGroupAction','SidebarGroupContent','SidebarMenu','SidebarMenuItem','SidebarMenuButton','SidebarMenuBadge','SidebarMenuAction','SidebarMenuSub','SidebarMenuSubItem','SidebarMenuSubButton','SidebarInput','SidebarSeparator','SidebarRail','SidebarMenuSkeleton','useSidebar']){
    assert.equal(typeof sidebar[name],'function');assert.equal(sidebar[name],compat[name]);
  }
  const {Sidebar,SidebarProvider,SidebarTrigger,SidebarInset,SidebarMenuButton}=sidebar;
  const content=h(SidebarMenuButton,{render:h('a',{href:'#home'}),isActive:true,'aria-current':'page'},'Home');
  const html=renderToStaticMarkup(h(SidebarProvider,{defaultOpen:false},h(Sidebar,{collapsible:'offcanvas'},content),h(SidebarInset,null,h(SidebarTrigger))));
  assert.match(html,/data-collapsible="offcanvas"/);assert.match(html,/inert=""/);assert.match(html,/aria-expanded="false"/);assert.match(html,/href="#home"/);assert.match(html,/aria-current="page"/);
  assert.equal(componentDocumentation['shadcn/sidebar'].importPath,'@tverderesi/tessellate/sidebar');
});
