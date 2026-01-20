"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { useSidebar } from "@/components/layout/sidebar-context";
import { cn } from "@/lib/utils";
import {
  Cloud,
  LayoutDashboard,
  FolderKanban,
  ListTodo,
  Users,
  BarChart3,
  Search,
  Settings,
  User,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Tag,
  Calendar,
  Layers,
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
    hideForPersonalUse: true, // Hide for personal use - they use their own projects
  },
  {
    href: "/my-tasks",
    label: "My Tasks",
    icon: ListTodo,
    description: "Your task list",
    hideForManager: true,
    hideForPersonalUse: true, // Hide for personal use - they use Quick Tasks
  },
  {
    href: "/search",
    label: "Search",
    icon: Search,
    description: "Find anything",
    hideForPersonalUse: true, // Hide for personal use
  },
];

const managerItems = [
  {
    href: "/project-categories",
    label: "Categories",
    icon: Layers,
    description: "Project categories"
  },
  {
    href: "/users",
    label: "Users",
    icon: Users,
    description: "Team management"
  },
  {
    href: "/reports",
    label: "Reports",
    icon: BarChart3,
    description: "Analytics & insights"
  },
];

// Personal Use specific navigation items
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
  const { isCollapsed, toggleCollapse } = useSidebar();

  const isManager = user?.role === "Manager";
  const isPersonalUse = user?.role === "PersonalUse";

  // Filter nav items based on role
  const filteredNavItems = navItems.filter(item => {
    if (item.hideForManager && isManager) return false;
    if (item.hideForPersonalUse && isPersonalUse) return false;
    return true;
  });

  // Build navigation based on role
  let allNavItems;
  if (isPersonalUse) {
    // Personal Use: show all nav items + personal use items
    allNavItems = [...filteredNavItems, ...personalUseItems];
  } else if (isManager) {
    allNavItems = [...filteredNavItems, ...managerItems];
  } else {
    allNavItems = filteredNavItems;
  }

  const NavLink = ({ item }: { item: typeof navItems[0] }) => {
    const Icon = item.icon;
    const isActive = pathname === item.href || pathname.startsWith(item.href + "/");

    const linkContent = (
      <Link
        href={item.href}
        className={cn(
          "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative",
          isActive
            ? "bg-primary text-primary-foreground shadow-pastel"
            : "text-sidebar-foreground hover:bg-sidebar-muted hover:text-primary"
        )}
      >
        <Icon
          className={cn(
            "h-5 w-5 flex-shrink-0 transition-transform duration-200",
            !isActive && "group-hover:scale-110"
          )}
        />
        {!isCollapsed && (
          <div className="flex flex-col min-w-0">
            <span className="font-medium text-sm truncate">{item.label}</span>
            {!isActive && (
              <span className="text-xs text-muted-foreground truncate opacity-0 group-hover:opacity-100 transition-opacity">
                {item.description}
              </span>
            )}
          </div>
        )}
        {isActive && !isCollapsed && (
          <Sparkles className="h-4 w-4 ml-auto opacity-75" />
        )}
      </Link>
    );

    if (isCollapsed) {
      return (
        <Tooltip delayDuration={0}>
          <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
          <TooltipContent side="right" className="flex flex-col">
            <span className="font-medium">{item.label}</span>
            <span className="text-xs text-muted-foreground">{item.description}</span>
          </TooltipContent>
        </Tooltip>
      );
    }

    return linkContent;
  };

  return (
    <TooltipProvider>
      <aside
        className={cn(
          "fixed left-0 top-0 z-40 h-screen bg-sidebar border-r border-sidebar-border transition-all duration-300 ease-in-out flex flex-col",
          isCollapsed ? "w-[72px]" : "w-64",
          className
        )}
      >
        {/* Logo Section */}
        <div className="flex items-center h-16 px-4 border-b border-sidebar-border">
          <Link
            href="/dashboard"
            className={cn(
              "flex items-center gap-3 group",
              isCollapsed && "justify-center"
            )}
          >
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 rounded-xl blur-lg group-hover:blur-xl transition-all" />
              <div className="relative bg-gradient-to-br from-primary to-primary/80 p-2 rounded-xl shadow-pastel">
                <Cloud className="h-5 w-5 text-primary-foreground" />
              </div>
            </div>
            {!isCollapsed && (
              <div className="flex flex-col">
                <span className="font-bold text-lg text-sidebar-foreground">
                  TaskCloud
                </span>
                <span className="text-xs text-muted-foreground -mt-0.5">
                  Project Manager
                </span>
              </div>
            )}
          </Link>
        </div>

        {/* Navigation Section */}
        <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
          <div className="space-y-1">
            {!isCollapsed && (
              <p className="px-3 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Menu
              </p>
            )}
            {allNavItems.map((item) => (
              <NavLink key={item.href} item={item} />
            ))}
          </div>
        </nav>

        {/* Bottom Section */}
        <div className="px-3 py-4 border-t border-sidebar-border space-y-1.5">
          {!isCollapsed && (
            <p className="px-3 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Account
            </p>
          )}
          {bottomItems.map((item) => (
            <NavLink key={item.href} item={item} />
          ))}
        </div>

        {/* Collapse Button */}
        <div className="px-3 py-3 border-t border-sidebar-border">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleCollapse}
            className={cn(
              "w-full justify-center text-muted-foreground hover:text-primary hover:bg-sidebar-muted",
              !isCollapsed && "justify-start gap-2"
            )}
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <>
                <ChevronLeft className="h-4 w-4" />
                <span className="text-sm">Collapse</span>
              </>
            )}
          </Button>
        </div>

        {/* User Card */}
        {!isCollapsed && user && (
          <div className="px-3 pb-4">
            <div className="bg-gradient-to-br from-primary/10 to-secondary/10 rounded-xl p-3 border border-sidebar-border">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-semibold shadow-pastel">
                  {user.userName?.charAt(0).toUpperCase() || "U"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-sidebar-foreground truncate">
                    {user.userName}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {user.role}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </aside>
    </TooltipProvider>
  );
}
