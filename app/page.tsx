"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { Navbar } from "@/components/Navbar";
import {
  CheckCircle2,
  Users,
  User,
  FolderKanban,
  BarChart3,
  Search,
  Bell,
  Shield,
  Sparkles,
  ArrowRight,
  Star,
  Heart,
  Zap,
  ChevronDown,
  ListTodo,
  MessageSquare,
  Calendar,
  Clock,
  Target,
  TrendingUp,
  Award,
  Rocket,
  Globe,
  Lock,
  Smartphone,
  Palette,
  Github,
  Linkedin,
  Mail,
} from "lucide-react";

export default function LandingPage() {
  const [mounted, setMounted] = useState(false);
  const [activeFeature, setActiveFeature] = useState(0);
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Auto-rotate features
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveFeature((prev) => (prev + 1) % features.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Auto-rotate testimonials
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const features = [
    {
      icon: FolderKanban,
      title: "Project Management",
      description: "Create and organize projects with ease. Group related tasks and track progress effortlessly.",
      color: "from-purple-500 to-pink-500",
    },
    {
      icon: ListTodo,
      title: "Task Tracking",
      description: "Create, assign, and track tasks with priorities and due dates. Never miss a deadline again.",
      color: "from-blue-500 to-cyan-500",
    },
    {
      icon: Users,
      title: "Team Collaboration",
      description: "Assign tasks to team members, leave comments, and track who's working on what.",
      color: "from-green-500 to-emerald-500",
    },
    {
      icon: BarChart3,
      title: "Analytics & Reports",
      description: "Get insights into team productivity, task completion rates, and project progress.",
      color: "from-orange-500 to-yellow-500",
    },
    {
      icon: Bell,
      title: "Smart Notifications",
      description: "Stay updated with real-time notifications for task assignments, comments, and updates.",
      color: "from-red-500 to-pink-500",
    },
    {
      icon: Search,
      title: "Powerful Search",
      description: "Find any task instantly with advanced search and filtering capabilities.",
      color: "from-indigo-500 to-purple-500",
    },
  ];

  const howItWorks = [
    {
      step: 1,
      title: "Create an Account",
      description: "Sign up as a Manager, Employee, or Personal Use",
      icon: Users,
    },
    {
      step: 2,
      title: "Create Projects",
      description: "Managers create projects and organize work into task lists",
      icon: FolderKanban,
    },
    {
      step: 3,
      title: "Assign Tasks",
      description: "Create tasks and assign them to team members with priorities",
      icon: ListTodo,
    },
    {
      step: 4,
      title: "Track Progress",
      description: "Monitor task status, leave comments, and complete work",
      icon: CheckCircle2,
    },
  ];

  const stats = [
    { value: "100%", label: "Free to Use", icon: Sparkles },
    { value: "24/7", label: "Available", icon: Clock },
    { value: "Fast", label: "Performance", icon: Zap },
    { value: "Secure", label: "Data Safety", icon: Lock },
  ];

  const testimonials = [
    {
      name: "Priya Sharma",
      role: "Project Manager",
      content: "TaskCloud has transformed how our team manages projects. The intuitive interface makes task tracking a breeze!",
      avatar: "PS",
    },
    {
      name: "Rahul Patel",
      role: "Team Lead",
      content: "The collaboration features are amazing. We can easily assign tasks and track progress in real-time.",
      avatar: "RP",
    },
    {
      name: "Ananya Gupta",
      role: "Developer",
      content: "I love how simple yet powerful TaskCloud is. It helps me stay organized and meet all my deadlines.",
      avatar: "AG",
    },
  ];

  const additionalFeatures = [
    {
      icon: Smartphone,
      title: "Responsive Design",
      description: "Access your tasks from any device - desktop, tablet, or mobile.",
    },
    {
      icon: Palette,
      title: "Beautiful Themes",
      description: "Switch between light and dark mode for comfortable viewing.",
    },
    {
      icon: Globe,
      title: "Cloud-Based",
      description: "Your data is always synced and accessible from anywhere.",
    },
    {
      icon: Target,
      title: "Goal Tracking",
      description: "Set milestones and track your progress towards project goals.",
    },
    {
      icon: TrendingUp,
      title: "Performance Insights",
      description: "Analyze team performance with detailed analytics and reports.",
    },
    {
      icon: Award,
      title: "Recognition System",
      description: "Celebrate achievements and keep your team motivated.",
    },
  ];

  const techStack = [
    "Next.js 16",
    "React 19",
    "TypeScript",
    "Tailwind CSS",
    "Prisma ORM",
    "PostgreSQL",
  ];

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Navigation */}
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-24 sm:pt-32 pb-12 sm:pb-20 px-4">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden hidden sm:block">
          <div
            className={`absolute top-20 left-10 w-64 sm:w-96 h-64 sm:h-96 bg-gradient-to-br from-pastel-purple/30 to-pastel-pink/20 rounded-full blur-3xl transition-all duration-1000 ${
              mounted ? "opacity-100" : "opacity-0"
            }`}
            style={{ animation: mounted ? "float 10s ease-in-out infinite" : "none" }}
          />
          <div
            className={`absolute top-40 right-10 w-56 sm:w-80 h-56 sm:h-80 bg-gradient-to-bl from-pastel-blue/30 to-pastel-purple/20 rounded-full blur-3xl transition-all duration-1000 delay-200 ${
              mounted ? "opacity-100" : "opacity-0"
            }`}
            style={{ animation: mounted ? "float 12s ease-in-out infinite reverse" : "none" }}
          />
          <div
            className={`absolute bottom-20 left-1/3 w-48 sm:w-72 h-48 sm:h-72 bg-gradient-to-tr from-pastel-pink/30 to-pastel-blue/20 rounded-full blur-3xl transition-all duration-1000 delay-300 ${
              mounted ? "opacity-100" : "opacity-0"
            }`}
            style={{ animation: mounted ? "float 8s ease-in-out infinite" : "none" }}
          />

          {/* Floating Icons */}
          <Star
            className={`absolute top-40 left-1/4 w-6 h-6 text-pastel-pink/40 transition-all duration-700 delay-500 ${
              mounted ? "opacity-100 scale-100" : "opacity-0 scale-0"
            }`}
            style={{ animation: mounted ? "pulse 3s ease-in-out infinite" : "none" }}
          />
          <Heart
            className={`absolute top-60 right-1/4 w-5 h-5 text-pastel-purple/40 transition-all duration-700 delay-600 ${
              mounted ? "opacity-100 scale-100" : "opacity-0 scale-0"
            }`}
            style={{ animation: mounted ? "pulse 4s ease-in-out infinite" : "none" }}
          />
          <Zap
            className={`absolute bottom-40 left-20 w-5 h-5 text-pastel-blue/40 transition-all duration-700 delay-700 ${
              mounted ? "opacity-100 scale-100" : "opacity-0 scale-0"
            }`}
            style={{ animation: mounted ? "pulse 5s ease-in-out infinite" : "none" }}
          />
          <Sparkles
            className={`absolute bottom-60 right-20 w-4 h-4 text-primary/40 transition-all duration-700 delay-800 ${
              mounted ? "opacity-100 scale-100" : "opacity-0 scale-0"
            }`}
            style={{ animation: mounted ? "spin 10s linear infinite" : "none" }}
          />
        </div>

        <div className="max-w-5xl mx-auto text-center relative z-10">
          <div
            className={`transition-all duration-700 delay-200 ${
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
          >
            <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-primary/10 text-primary text-xs sm:text-sm font-medium mb-6 sm:mb-8">
              <Sparkles className="h-4 w-4" />
              Modern Task Management Made Simple
            </div>
          </div>

          <h1
            className={`text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-4 sm:mb-6 transition-all duration-700 delay-300 ${
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
          >
            <span className="bg-gradient-to-r from-primary via-purple-500 to-pink-500 bg-clip-text text-transparent">
              Manage Tasks
            </span>
            <br />
            <span className="text-foreground">Like Never Before</span>
          </h1>

          <p
            className={`text-sm sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 sm:mb-10 px-2 transition-all duration-700 delay-400 ${
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
          >
            TaskCloud helps teams organize projects, track tasks, and collaborate effectively.
            Beautiful, intuitive, and powerful - everything you need in one place.
          </p>

          <div
            className={`flex flex-wrap items-center justify-center gap-4 transition-all duration-700 delay-500 ${
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
          >
            <Link href="/register">
              <Button size="lg" className="h-12 sm:h-14 px-6 sm:px-8 text-base sm:text-lg shadow-pastel-lg hover:scale-105 transition-transform">
                Start Free Today
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="#features">
              <Button variant="outline" size="lg" className="h-12 sm:h-14 px-6 sm:px-8 text-base sm:text-lg hover:scale-105 transition-transform">
                Learn More
                <ChevronDown className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div
            className={`grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-8 mt-10 sm:mt-16 transition-all duration-700 delay-600 ${
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
          >
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="text-center group cursor-pointer">
                  <div className="flex justify-center mb-2">
                    <Icon className="h-6 w-6 text-primary group-hover:scale-110 transition-transform" />
                  </div>
                  <p className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
                    {stat.value}
                  </p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-12 sm:py-20 px-4 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">
              Everything You Need to{" "}
              <span className="bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
                Stay Organized
              </span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Powerful features designed to help your team work smarter, not harder.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card
                  key={index}
                  className={`group cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-[1.02] border-2 ${
                    activeFeature === index ? "border-primary shadow-pastel" : "border-transparent hover:border-primary/30"
                  }`}
                  onClick={() => setActiveFeature(index)}
                >
                  <CardContent className="p-6">
                    <div
                      className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110`}
                    >
                      <Icon className="h-7 w-7 text-white" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Additional Features Section */}
      <section className="py-12 sm:py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">
              More{" "}
              <span className="bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
                Amazing Features
              </span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Discover all the tools that make TaskCloud the perfect choice for your team.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {additionalFeatures.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  className="flex items-start gap-4 p-6 rounded-2xl bg-muted/50 hover:bg-muted transition-all duration-300 group"
                >
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1 group-hover:text-primary transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-12 sm:py-20 px-4 bg-muted/30">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">
              How{" "}
              <span className="bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
                TaskCloud
              </span>{" "}
              Works
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Get started in minutes with our simple and intuitive workflow.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {howItWorks.map((item, index) => {
              const Icon = item.icon;
              return (
                <div key={index} className="relative text-center group">
                  {/* Connector Line */}
                  {index < howItWorks.length - 1 && (
                    <div className="hidden lg:block absolute top-10 left-[60%] w-full h-0.5 bg-gradient-to-r from-primary/50 to-transparent" />
                  )}

                  <div className="relative mb-4 inline-block">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/10 to-purple-500/10 flex items-center justify-center mx-auto transition-transform duration-300 group-hover:scale-110">
                      <Icon className="h-10 w-10 text-primary" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold shadow-pastel">
                      {item.step}
                    </div>
                  </div>

                  <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-12 sm:py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">
              What Our{" "}
              <span className="bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
                Users Say
              </span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Join thousands of satisfied users who trust TaskCloud for their task management needs.
            </p>
          </div>

          <div className="relative">
            <Card className="border-2 border-primary/20 shadow-pastel-lg overflow-hidden">
              <CardContent className="p-8 text-center">
                <div className="flex justify-center mb-6">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-6 w-6 text-yellow-500 fill-yellow-500" />
                  ))}
                </div>
                <p className="text-lg text-muted-foreground mb-6 italic">
                  &quot;{testimonials[activeTestimonial].content}&quot;
                </p>
                <div className="flex items-center justify-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center text-white font-bold">
                    {testimonials[activeTestimonial].avatar}
                  </div>
                  <div className="text-left">
                    <p className="font-semibold">{testimonials[activeTestimonial].name}</p>
                    <p className="text-sm text-muted-foreground">{testimonials[activeTestimonial].role}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Testimonial indicators */}
            <div className="flex justify-center gap-2 mt-6">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setActiveTestimonial(index)}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    activeTestimonial === index ? "w-8 bg-primary" : "bg-primary/30"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Role Section */}
      <section className="py-12 sm:py-20 px-4 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">
              Built for{" "}
              <span className="bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
                Everyone
              </span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Whether you&apos;re managing a team, completing tasks, or organizing your personal life, TaskCloud has you covered.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {/* Manager Card */}
            <Card className="overflow-hidden border-2 hover:border-primary/30 transition-all duration-300 hover:shadow-xl">
              <div className="h-2 bg-gradient-to-r from-purple-500 to-pink-500" />
              <CardContent className="p-5 sm:p-8">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mb-6">
                  <Shield className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-4">For Managers</h3>
                <ul className="space-y-3">
                  {[
                    "Create and manage projects",
                    "Assign tasks to team members",
                    "View analytics and reports",
                    "Manage user accounts",
                    "Track team productivity",
                  ].map((item, index) => (
                    <li key={index} className="flex items-center gap-3">
                      <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                      <span className="text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Employee Card */}
            <Card className="overflow-hidden border-2 hover:border-primary/30 transition-all duration-300 hover:shadow-xl">
              <div className="h-2 bg-gradient-to-r from-blue-500 to-cyan-500" />
              <CardContent className="p-5 sm:p-8">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center mb-6">
                  <Users className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-4">For Employees</h3>
                <ul className="space-y-3">
                  {[
                    "View assigned tasks",
                    "Update task status",
                    "Add comments and feedback",
                    "Track due dates",
                    "Search and filter tasks",
                  ].map((item, index) => (
                    <li key={index} className="flex items-center gap-3">
                      <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                      <span className="text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Personal Use Card */}
            <Card className="overflow-hidden border-2 hover:border-green-500/30 transition-all duration-300 hover:shadow-xl">
              <div className="h-2 bg-gradient-to-r from-green-500 to-emerald-500" />
              <CardContent className="p-5 sm:p-8">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center mb-6">
                  <User className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-4">For Personal Use</h3>
                <ul className="space-y-3">
                  {[
                    "Create personal categories",
                    "Manage your to-do lists",
                    "Set reminders and notes",
                    "Track personal goals",
                    "Organize your daily life",
                  ].map((item, index) => (
                    <li key={index} className="flex items-center gap-3">
                      <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                      <span className="text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Tech Stack Section */}
      <section className="py-12 sm:py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">
            Built with{" "}
            <span className="bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
              Modern Technology
            </span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto mb-12">
            TaskCloud is built using the latest and most reliable technologies.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            {techStack.map((tech, index) => (
              <div
                key={index}
                className="px-6 py-3 rounded-full bg-muted/50 border border-border/50 hover:border-primary/50 hover:bg-primary/5 transition-all duration-300"
              >
                <span className="font-medium">{tech}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 sm:py-20 px-4 bg-muted/30">
        <div className="max-w-4xl mx-auto text-center">
          <div className="relative">
            {/* Background decoration */}
            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-purple-500/10 to-pink-500/10 rounded-3xl blur-3xl" />

            <Card className="relative border-2 border-primary/20 shadow-pastel-lg overflow-hidden">
              <CardContent className="p-6 sm:p-12">
                <Rocket className="h-12 w-12 text-primary mx-auto mb-6" />
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">
                  Ready to Get Started?
                </h2>
                <p className="text-muted-foreground max-w-xl mx-auto mb-8">
                  Join TaskCloud today and start managing your tasks more effectively.
                  It&apos;s free and takes less than a minute to sign up.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-4">
                  <Link href="/register">
                    <Button size="lg" className="h-12 sm:h-14 px-6 sm:px-10 text-base sm:text-lg shadow-pastel hover:scale-105 transition-transform">
                      Create Free Account
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                  <Link href="/login">
                    <Button variant="outline" size="lg" className="h-12 sm:h-14 px-6 sm:px-10 text-base sm:text-lg hover:scale-105 transition-transform">
                      Sign In
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 sm:py-12 px-4 border-t bg-muted/20">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 mb-6 sm:mb-8">
            {/* Brand */}
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <Image src="/logo.png" alt="TaskCloud Logo" width={36} height={36} className="rounded-xl" />
                <span className="font-bold text-lg">TaskCloud</span>
              </div>
              <p className="text-sm text-muted-foreground mb-4 max-w-sm">
                A modern task management application designed to help teams collaborate effectively and achieve their goals.
              </p>
              <div className="flex items-center gap-4">
                <ThemeToggle />
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="/login" className="hover:text-primary transition-colors">
                    Login
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-primary transition-colors">
                    Register
                  </Link>
                </li>
                <li>
                  <a href="#features" className="hover:text-primary transition-colors">
                    Features
                  </a>
                </li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="font-semibold mb-4">Connect</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  <span>vidisha@example.com</span>
                </li>
                <li>
                  <a href="#" className="flex items-center gap-2 hover:text-primary transition-colors">
                    <Github className="h-4 w-4" />
                    <span>GitHub</span>
                  </a>
                </li>
                <li>
                  <a href="#" className="flex items-center gap-2 hover:text-primary transition-colors">
                    <Linkedin className="h-4 w-4" />
                    <span>LinkedIn</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Footer */}
          <div className="pt-8 border-t border-border/50">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-sm text-muted-foreground text-center">
                Made with <Heart className="inline h-4 w-4 text-red-500 mx-1 animate-pulse" /> by{" "}
                <span className="font-semibold bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
                  Vidisha Bhagiya
                </span>
              </p>
              <p className="text-sm text-muted-foreground">
                &copy; {new Date().getFullYear()} TaskCloud. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Global Styles */}
      <style jsx global>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) translateX(0); }
          25% { transform: translateY(-20px) translateX(10px); }
          50% { transform: translateY(-10px) translateX(-10px); }
          75% { transform: translateY(-25px) translateX(5px); }
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.2); }
        }
      `}</style>
    </div>
  );
}
