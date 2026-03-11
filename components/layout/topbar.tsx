"use client";

import { useTheme } from "next-themes";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sun,
  Moon,
  LogOut,
  User,
  Settings,
  Menu,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NotificationCenter } from "@/components/notification-center";
import { useSidebar } from "@/components/layout/sidebar-context";

export function TopBar() {
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();
  const { toggleMobile } = useSidebar();
  const pathname = usePathname();

  const handleThemeToggle = () => {
    document.documentElement.classList.add("theme-switching");
    setTheme(theme === "dark" ? "light" : "dark");
    setTimeout(() => {
      document.documentElement.classList.remove("theme-switching");
    }, 400);
  };

  // Get page title from pathname
  const getPageTitle = () => {
    const path = pathname.split("/").filter(Boolean)[0] || "dashboard";
    return path.charAt(0).toUpperCase() + path.slice(1).replace(/-/g, " ");
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-background/90 backdrop-blur-lg border-b-2 border-primary/10 shadow-sm">
      <div className="flex h-full items-center justify-between px-3 sm:px-6 lg:px-8">

        {/* Left side - Page title */}
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={toggleMobile} className="lg:hidden rounded-xl hover:bg-primary/10 h-10 w-10">
            <Menu className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-base sm:text-xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              {getPageTitle()}
            </h1>
            <p className="text-sm text-muted-foreground hidden sm:block">
              Welcome back, <span className="font-medium text-primary">{user?.userName || "User"}</span>
            </p>
          </div>
        </div>

        {/* Right side - Actions */}
        <div className="flex items-center gap-2">
          {/* Notifications */}
          <NotificationCenter />

          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleThemeToggle}
            className="text-muted-foreground hover:text-primary rounded-xl hover:bg-gradient-to-r hover:from-pastel-yellow/30 hover:to-pastel-orange/20 transition-all duration-300"
          >
            <Sun className="h-5 w-5 rotate-0 scale-100 transition-all duration-500 dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all duration-500 dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="relative h-9 w-9 rounded-xl hover:bg-gradient-to-r hover:from-primary/10 hover:to-pastel-purple/10 transition-all duration-300 hover:scale-105 p-0"
              >
                <Avatar className="h-8 w-8 rounded-xl shadow-cute">
                  <AvatarFallback className="rounded-xl bg-gradient-to-br from-primary via-primary to-pastel-purple text-primary-foreground font-bold text-sm">
                    {user?.userName?.charAt(0).toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="w-64 p-2 rounded-2xl border-2 border-primary/10 shadow-cute-lg"
              align="end"
              forceMount
            >
              <DropdownMenuLabel className="font-normal p-3 bg-gradient-to-r from-primary/5 via-pastel-pink/5 to-pastel-purple/5 rounded-xl mb-2">
                <div className="flex items-center gap-3">
                  <Avatar className="h-11 w-11 rounded-xl shadow-cute">
                    <AvatarFallback className="rounded-xl bg-gradient-to-br from-primary via-primary to-pastel-purple text-primary-foreground font-bold text-lg">
                      {user?.userName?.charAt(0).toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col space-y-0.5">
                    <p className="text-sm font-semibold">{user?.userName}</p>
                    <p className="text-xs text-muted-foreground">{user?.email}</p>
                    <span className="text-xs font-semibold text-primary flex items-center gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                      {user?.role}
                    </span>
                  </div>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuItem asChild className="cursor-pointer rounded-xl transition-all duration-200 hover:bg-gradient-to-r hover:from-primary/10 hover:to-pastel-purple/10">
                <Link href="/profile" className="flex items-center gap-2 p-2.5">
                  <User className="h-4 w-4 text-primary" />
                  Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="cursor-pointer rounded-xl transition-all duration-200 hover:bg-gradient-to-r hover:from-primary/10 hover:to-pastel-purple/10">
                <Link href="/settings" className="flex items-center gap-2 p-2.5">
                  <Settings className="h-4 w-4 text-primary" />
                  Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator className="my-2 bg-primary/10" />
              <DropdownMenuItem
                onClick={logout}
                className="cursor-pointer rounded-xl text-destructive focus:text-destructive focus:bg-gradient-to-r focus:from-destructive/10 focus:to-pastel-coral/10 transition-all duration-200"
              >
                <div className="flex items-center gap-2 p-2.5">
                  <LogOut className="h-4 w-4" />
                  Log out
                </div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
