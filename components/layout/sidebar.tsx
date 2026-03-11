"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { useSidebar } from "@/components/layout/sidebar-context";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  FolderKanban,
  ListTodo,
  Users,
  BarChart3,
  Settings,
  User,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Tag,
  Calendar,
  Network,
  X,
  Crown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const navItems = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    description: "Overview & stats"
  },
  {
    href: "/projects",
    label: "Projects",
    icon: FolderKanban,
    description: "Manage projects",
    hideForPersonalUse: true,
  },
  {
    href: "/my-tasks",
    label: "My Tasks",
    icon: ListTodo,
    description: "Your task list",
    hideForManager: true,
    hideForPersonalUse: true,
  },
];

const managerItems = [
  {
    href: "/project-groups",
    label: "Groups",
    icon: Network,
    description: "Team groups"
  },
  {
    href: "/users",
    label: "Users",
    icon: Users,
    description: "Manage & add employees"
  },
  {
    href: "/reports",
    label: "Reports",
    icon: BarChart3,
    description: "Analytics & insights"
  },
];

const personalUseItems = [
  {
    href: "/personal-tasks",
    label: "Quick Tasks",
    icon: ListTodo,
    description: "Personal to-do list"
  },
  {
    href: "/categories",
    label: "Categories",
    icon: Tag,
    description: "Organize tasks"
  },
  {
    href: "/calendar",
    label: "Calendar",
    icon: Calendar,
    description: "Schedule & reminders"
  },
];

const bottomItems = [
  {
    href: "/profile",
    label: "Profile",
    icon: User,
    description: "Your profile"
  },
  {
    href: "/settings",
    label: "Settings",
    icon: Settings,
    description: "Preferences"
  },
];

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();
  const { isCollapsed, toggleCollapse, isMobileOpen, setIsMobileOpen } = useSidebar();

  const isManager = user?.role === "Manager";
  const isPersonalUse = user?.role === "PersonalUse";

  const filteredNavItems = navItems.filter(item => {
    if (item.hideForManager && isManager) return false;
    if (item.hideForPersonalUse && isPersonalUse) return false;
    return true;
  });

  const NavLink = ({ item }: { item: typeof navItems[0] }) => {
    const Icon = item.icon;
    const isActive = pathname === item.href || pathname.startsWith(item.href + "/");

    const linkContent = (
      <Link
        href={item.href}
        onClick={() => setIsMobileOpen(false)}
        className={cn(
          "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 group relative overflow-hidden",
          isActive
            ? "bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-cute"
            : "text-sidebar-foreground hover:bg-gradient-to-r hover:from-sidebar-muted hover:to-sidebar-muted/80 hover:text-primary hover:shadow-sm"
        )}
      >
        <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        <Icon
          className={cn(
            "h-5 w-5 flex-shrink-0 transition-all duration-300 relative z-10",
            !isActive && "group-hover:scale-110 group-hover:rotate-3",
            isActive && "animate-bounce-cute"
          )}
        />
        {!isCollapsed && (
          <div className="flex flex-col min-w-0 relative z-10">
            <span className="font-semibold text-sm truncate">{item.label}</span>
            {!isActive && (
              <span className="text-xs text-muted-foreground truncate opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-1 group-hover:translate-y-0">
                {item.description}
              </span>
            )}
          </div>
        )}
        {isActive && !isCollapsed && (
          <Sparkles className="h-4 w-4 ml-auto opacity-75 animate-pulse relative z-10" />
        )}
      </Link>
    );

    if (isCollapsed) {
      return (
        <Tooltip delayDuration={0}>
          <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
          <TooltipContent side="right" className="flex flex-col rounded-xl shadow-cute border-2 border-primary/10">
            <span className="font-semibold">{item.label}</span>
            <span className="text-xs text-muted-foreground">{item.description}</span>
          </TooltipContent>
        </Tooltip>
      );
    }

    return linkContent;
  };

  const sidebarContent = (
    <aside
      className={cn(
        "h-full bg-gradient-to-b from-sidebar via-sidebar to-pastel-lavender/20 border-r-2 border-sidebar-border/50 flex flex-col shadow-cute",
        isCollapsed ? "w-[72px]" : "w-64",
        className
      )}
    >
      {/* Logo Section */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-sidebar-border/50">
        <Link
          href="/dashboard"
          onClick={() => setIsMobileOpen(false)}
          className={cn(
            "flex items-center gap-3 group",
            isCollapsed && "justify-center"
          )}
        >
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/30 to-pastel-pink/30 rounded-xl blur-lg group-hover:blur-xl group-hover:scale-110 transition-all duration-300" />
            <div className="relative rounded-xl shadow-cute group-hover:shadow-cute-lg transition-all duration-300 group-hover:scale-105 overflow-hidden">
              <Image
                src="/logo.png"
                alt="TaskCloud Logo"
                width={40}
                height={40}
                className="group-hover:animate-bounce-cute"
              />
            </div>
          </div>
          {!isCollapsed && (
            <div className="flex flex-col">
              <span className="font-bold text-lg bg-gradient-to-r from-primary to-pastel-purple bg-clip-text text-transparent">
                TaskCloud
              </span>
              <span className="text-xs text-muted-foreground -mt-0.5">
                Project Manager
              </span>
            </div>
          )}
        </Link>
        {/* Close button — mobile only */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsMobileOpen(false)}
          className="lg:hidden rounded-xl hover:bg-primary/10 text-muted-foreground"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-4 overflow-y-auto">
        <div className="space-y-1">
          {!isCollapsed && (
            <p className="px-3 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              General
            </p>
          )}
          {filteredNavItems.map((item) => (
            <NavLink key={item.href} item={item} />
          ))}
        </div>

        {isManager && (
          <div className="space-y-1">
            {!isCollapsed && (
              <div className="px-3 mb-2 flex items-center gap-2">
                <div className="h-px flex-1 bg-gradient-to-r from-primary/30 to-transparent" />
                <p className="text-xs font-bold text-primary uppercase tracking-wider flex items-center gap-1.5">
                  <Crown className="h-3 w-3" />
                  Manager
                </p>
                <div className="h-px flex-1 bg-gradient-to-l from-primary/30 to-transparent" />
              </div>
            )}
            {isCollapsed && (
              <div className="mx-2 border-t border-primary/20 pt-2" />
            )}
            {managerItems.map((item) => (
              <NavLink key={item.href + item.label} item={item} />
            ))}
          </div>
        )}

        {isPersonalUse && (
          <div className="space-y-1">
            {!isCollapsed && (
              <p className="px-3 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Personal
              </p>
            )}
            {personalUseItems.map((item) => (
              <NavLink key={item.href} item={item} />
            ))}
          </div>
        )}

        {!isManager && !isPersonalUse && (
          <div className="space-y-1">
            {!isCollapsed && (
              <p className="px-3 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Workspace
              </p>
            )}
          </div>
        )}
      </nav>

      {/* Bottom Section */}
      <div className="px-3 py-4 border-t border-sidebar-border/50 space-y-1.5">
        {!isCollapsed && (
          <p className="px-3 mb-2 text-xs font-bold text-primary/60 uppercase tracking-wider flex items-center gap-1">
            <User className="h-3 w-3" />
            Account
          </p>
        )}
        {bottomItems.map((item) => (
          <NavLink key={item.href} item={item} />
        ))}
      </div>

      {/* Collapse Button — desktop only */}
      <div className="hidden lg:block px-3 py-3 border-t border-sidebar-border/50">
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleCollapse}
          className={cn(
            "w-full justify-center text-muted-foreground hover:text-primary hover:bg-gradient-to-r hover:from-sidebar-muted hover:to-pastel-lavender/30 transition-all duration-300 rounded-xl",
            !isCollapsed && "justify-start gap-2"
          )}
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          ) : (
            <>
              <ChevronLeft className="h-4 w-4" />
              <span className="text-sm font-medium">Collapse</span>
            </>
          )}
        </Button>
      </div>

      {/* User Card */}
      {!isCollapsed && user && (
        <div className="px-3 pb-4">
          <div className="bg-gradient-to-br from-primary/10 via-pastel-pink/10 to-pastel-purple/10 rounded-2xl p-3 border-2 border-primary/10 shadow-sm hover:shadow-cute transition-all duration-300 group">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-pastel-purple flex items-center justify-center text-primary-foreground font-bold shadow-cute group-hover:scale-105 transition-transform duration-300">
                {user.userName?.charAt(0).toUpperCase() || "U"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-sidebar-foreground truncate">
                  {user.userName}
                </p>
                <p className="text-xs text-muted-foreground truncate flex items-center gap-1">
                  <Sparkles className="h-3 w-3 text-pastel-purple" />
                  {user.role}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );

  return (
    <TooltipProvider>
      {/* Desktop sidebar — fixed, always visible */}
      <div
        className={cn(
          "hidden lg:flex fixed left-0 top-0 z-40 h-screen transition-all duration-500 ease-out",
          isCollapsed ? "w-[72px]" : "w-64"
        )}
      >
        {sidebarContent}
      </div>

      {/* Mobile sidebar — slide-in drawer */}
      <>
        {/* Backdrop */}
        {isMobileOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-md lg:hidden transition-opacity duration-300"
            onClick={() => setIsMobileOpen(false)}
          />
        )}
        {/* Drawer */}
        <div
          className={cn(
            "fixed left-0 top-0 z-50 h-screen w-[280px] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] lg:hidden shadow-2xl",
            isMobileOpen ? "translate-x-0 opacity-100" : "-translate-x-full opacity-0"
          )}
        >
          {sidebarContent}
        </div>
      </>
    </TooltipProvider>
  );
}
