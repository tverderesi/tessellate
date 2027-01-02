export const sidebarExample = `import { useState } from "react";
import { Home, Inbox } from "lucide-react";
import { Sidebar, SidebarProvider, SidebarTrigger, SidebarInset,
  SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarMenu,
  SidebarMenuItem, SidebarMenuButton } from "@tverderesi/tessellate/sidebar";
import "@tverderesi/tessellate/styles/sidebar.css";

const items = [{ label: "Home", href: "#home", icon: Home }, { label: "Inbox", href: "#inbox", icon: Inbox }];
export function Example() {
  const [open, setOpen] = useState(true);
  return <SidebarProvider open={open} onOpenChange={setOpen}>
    <Sidebar collapsible="icon"><SidebarContent>
      <SidebarGroup><SidebarGroupLabel>Workspace</SidebarGroupLabel>
        <nav aria-label="Workspace"><SidebarMenu>{items.map(({ label, href, icon: Icon }) =>
          <SidebarMenuItem key={href}><SidebarMenuButton render={<a href={href} />} tooltip={label}>
            <Icon aria-hidden /><span>{label}</span>
          </SidebarMenuButton></SidebarMenuItem>)}</SidebarMenu></nav>
      </SidebarGroup>
    </SidebarContent></Sidebar>
    <SidebarInset><SidebarTrigger /><h1>Workspace</h1></SidebarInset>
  </SidebarProvider>;
}`;
