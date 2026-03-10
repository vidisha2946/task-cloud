"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { ArrowRight, Github, Linkedin } from "lucide-react";

export function Navbar() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <nav
      className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 transition-all duration-700 ${
        mounted ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-full"
      }`}
    >
      <div className="bg-background/60 backdrop-blur-md border border-border/40 shadow-lg rounded-full px-6 py-3 flex items-center gap-6 md:gap-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <div className="relative">
            <div className="absolute inset-0 bg-primary/20 rounded-full blur-sm" />
            <Image
              src="/logo.png"
              alt="TaskCloud Logo"
              width={32}
              height={32}
              className="relative rounded-full"
            />
          </div>
          <span className="text-lg font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent hidden sm:inline-block">
            TaskCloud
          </span>
        </Link>

        {/* Links & Actions */}
        <div className="flex items-center gap-2 sm:gap-4">
          <div className="flex items-center gap-1 sm:gap-2 border-r border-border/50 pr-2 sm:pr-4 mr-1 sm:mr-2">
            <Link
              href="https://github.com/vidisha2946"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 hover:bg-primary/10 rounded-full transition-colors group"
              aria-label="GitHub"
            >
              <Github className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </Link>
            <Link
              href="https://www.linkedin.com/in/vidisha-bhagiya-6144522a5/"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 hover:bg-primary/10 rounded-full transition-colors group"
              aria-label="LinkedIn"
            >
              <Linkedin className="h-5 w-5 text-muted-foreground group-hover:text-[#0A66C2] transition-colors" />
            </Link>
          </div>

          <ThemeToggle />
          
          <div className="hidden sm:flex items-center gap-2">
             <Link href="/login">
                <Button variant="ghost" size="sm" className="rounded-full">
                  Sign In
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm" className="rounded-full shadow-pastel">
                  Get Started
                  <ArrowRight className="ml-2 h-3 w-3" />
                </Button>
              </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
