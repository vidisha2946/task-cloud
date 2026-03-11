"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Cloud, Loader2, Sparkles, Star, Heart, Users, UserCog, User } from "lucide-react";

export default function RegisterPage() {
  const [userName, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { register } = useAuth();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (!role) {
      setError("Please select a role");
      return;
    }

    setLoading(true);

    try {
      await register(userName, email, password, role);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-3 py-6 sm:p-4 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Gradient Orbs with Animation */}
        <div
          className={`absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-pastel-pink/40 to-pastel-purple/30 rounded-full blur-3xl transition-all duration-1000 ease-out ${
            mounted ? 'opacity-100 translate-x-1/4 -translate-y-1/4' : 'opacity-0 translate-x-full -translate-y-full'
          }`}
          style={{ animation: mounted ? 'float 10s ease-in-out infinite' : 'none' }}
        />
        <div
          className={`absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-pastel-purple/40 to-pastel-blue/30 rounded-full blur-3xl transition-all duration-1000 delay-200 ease-out ${
            mounted ? 'opacity-100 -translate-x-1/4 translate-y-1/4' : 'opacity-0 -translate-x-full translate-y-full'
          }`}
          style={{ animation: mounted ? 'float 8s ease-in-out infinite reverse' : 'none' }}
        />
        <div
          className={`absolute top-1/2 left-1/4 w-72 h-72 bg-gradient-to-br from-pastel-blue/40 to-pastel-pink/30 rounded-full blur-3xl transition-all duration-1000 delay-300 ease-out ${
            mounted ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ animation: mounted ? 'float 12s ease-in-out infinite' : 'none' }}
        />

        {/* Floating Particles - Only render on client to avoid hydration mismatch */}
        <div className="absolute inset-0 pointer-events-none">
          {mounted && [...Array(25)].map((_, i) => {
            // Use index-based pseudo-random values for consistent rendering
            const seed = i * 1.618033988749895; // Golden ratio for distribution
            const width = ((seed * 7) % 10) + 3;
            const height = ((seed * 11) % 10) + 3;
            const left = ((seed * 13) % 100);
            const top = ((seed * 17) % 100);
            const hue1 = 300 + ((seed * 19) % 60);
            const hue2 = 260 + ((seed * 23) % 40);
            const duration = 6 + ((seed * 29) % 8);
            const delay = i * 0.15;

            return (
              <div
                key={i}
                className="absolute rounded-full transition-all duration-1000 opacity-50"
                style={{
                  width: width + 'px',
                  height: height + 'px',
                  left: left + '%',
                  top: top + '%',
                  background: `linear-gradient(135deg, hsl(${hue1}, 70%, 75%), hsl(${hue2}, 70%, 80%))`,
                  animationName: 'floatParticle',
                  animationDuration: `${duration}s`,
                  animationTimingFunction: 'ease-in-out',
                  animationIterationCount: 'infinite',
                  animationDelay: `${delay}s`,
                }}
              />
            );
          })}
        </div>

        {/* Decorative Icons */}
        <Star
          className={`absolute top-16 left-20 w-6 h-6 text-pastel-purple/40 transition-all duration-700 delay-500 ${
            mounted ? 'opacity-100 scale-100 rotate-0' : 'opacity-0 scale-0 rotate-180'
          }`}
          style={{ animation: mounted ? 'pulse 3s ease-in-out infinite' : 'none' }}
        />
        <Heart
          className={`absolute bottom-24 right-24 w-5 h-5 text-pastel-pink/40 transition-all duration-700 delay-700 ${
            mounted ? 'opacity-100 scale-100' : 'opacity-0 scale-0'
          }`}
          style={{ animation: mounted ? 'pulse 4s ease-in-out infinite 0.5s' : 'none' }}
        />
        <Users
          className={`absolute top-1/4 right-16 w-5 h-5 text-pastel-blue/40 transition-all duration-700 delay-600 ${
            mounted ? 'opacity-100 scale-100' : 'opacity-0 scale-0'
          }`}
          style={{ animation: mounted ? 'pulse 5s ease-in-out infinite 1s' : 'none' }}
        />
        <Sparkles
          className={`absolute bottom-1/3 left-12 w-4 h-4 text-pastel-purple/40 transition-all duration-700 delay-800 ${
            mounted ? 'opacity-100 scale-100' : 'opacity-0 scale-0'
          }`}
          style={{ animation: mounted ? 'spin 10s linear infinite' : 'none' }}
        />
      </div>

      {/* Main Card with Animation */}
      <Card
        className={`w-full max-w-[360px] sm:max-w-md relative z-10 shadow-pastel-lg border-border/50 backdrop-blur-sm bg-background/95 transition-all duration-700 ease-out ${
          mounted ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-95'
        }`}
      >
        <CardHeader className="space-y-1 text-center pb-4 sm:pb-6 px-4 sm:px-6">
          {/* Animated Logo */}
          <div
            className={`flex items-center justify-center gap-3 mb-6 transition-all duration-500 delay-200 ${
              mounted ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
            }`}
          >
            <div className="relative group">
              <div
                className="absolute inset-0 bg-primary/20 rounded-2xl blur-lg transition-all duration-300 group-hover:blur-xl group-hover:scale-110"
                style={{ animation: mounted ? 'pulse 2s ease-in-out infinite' : 'none' }}
              />
              <div className="relative bg-gradient-to-br from-primary to-primary/80 p-3 rounded-2xl shadow-pastel transition-transform duration-300 hover:scale-110 hover:-rotate-3">
                <Cloud className="h-7 w-7 text-primary-foreground" />
              </div>
            </div>
            <span className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-primary via-pastel-purple to-pastel-pink bg-clip-text text-transparent">
              TaskCloud
            </span>
          </div>
          <CardTitle
            className={`text-2xl font-bold transition-all duration-500 delay-300 ${
              mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            Create an account
          </CardTitle>
          <CardDescription
            className={`text-muted-foreground transition-all duration-500 delay-400 ${
              mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            Enter your details to get started
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-3 sm:space-y-4 px-4 sm:px-6">
            {error && (
              <div className="p-4 text-sm text-destructive bg-destructive/10 rounded-xl border border-destructive/20 flex items-center gap-2 animate-shake">
                <Sparkles className="h-4 w-4 flex-shrink-0" />
                {error}
              </div>
            )}
            <div
              className={`space-y-2 transition-all duration-500 delay-[450ms] ${
                mounted ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'
              }`}
            >
              <Label htmlFor="userName" className="text-sm font-medium">Username</Label>
              <Input
                id="userName"
                type="text"
                placeholder="vidu2946"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                required
                className="h-12 rounded-xl px-4 border-border/50 focus:border-primary/50 transition-all duration-300 focus:shadow-pastel focus:scale-[1.02]"
              />
            </div>
            <div
              className={`space-y-2 transition-all duration-500 delay-[500ms] ${
                mounted ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4'
              }`}
            >
              <Label htmlFor="email" className="text-sm font-medium">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="vidu2946@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-12 rounded-xl px-4 border-border/50 focus:border-primary/50 transition-all duration-300 focus:shadow-pastel focus:scale-[1.02]"
              />
            </div>
            <div
              className={`space-y-2 transition-all duration-500 delay-[550ms] ${
                mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
            >
              <Label htmlFor="role" className="text-sm font-medium">Role</Label>
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger className="h-12 rounded-xl px-4 border-border/50 transition-all duration-300 focus:shadow-pastel focus:scale-[1.02]">
                  <SelectValue placeholder="Select your role" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="Manager" className="rounded-lg">
                    <div className="flex items-center gap-2">
                      <UserCog className="h-4 w-4" />
                      <span>Manager</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="Employee" className="rounded-lg">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      <span>Employee</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="PersonalUse" className="rounded-lg">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      <span>Personal Use</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground px-1">
                Managers can create projects and assign tasks. Employees can view and complete assigned tasks. Personal Use is for individual task management.
              </p>
            </div>
            <div
              className={`grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 transition-all duration-500 delay-[600ms] ${
                mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
            >
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Create password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-12 rounded-xl px-4 border-border/50 focus:border-primary/50 transition-all duration-300 focus:shadow-pastel focus:scale-[1.02]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-sm font-medium">Confirm</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="Confirm password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="h-12 rounded-xl px-4 border-border/50 focus:border-primary/50 transition-all duration-300 focus:shadow-pastel focus:scale-[1.02]"
                />
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-3 sm:space-y-4 pt-2 px-4 sm:px-6">
            <Button
              type="submit"
              className={`w-full h-12 transition-all duration-500 delay-[650ms] hover:scale-[1.02] hover:shadow-pastel-lg active:scale-[0.98] ${
                mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
              disabled={loading}
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {loading ? 'Creating account...' : 'Create Account'}
            </Button>
            <p
              className={`text-sm text-muted-foreground text-center transition-all duration-500 delay-700 ${
                mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
            >
              Already have an account?{" "}
              <Link href="/login" className="text-primary font-medium hover:underline transition-all duration-200 hover:text-primary/80">
                Sign in
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>

      {/* Custom Keyframes Style */}
      <style jsx global>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) translateX(0); }
          25% { transform: translateY(-15px) translateX(-10px); }
          50% { transform: translateY(-25px) translateX(10px); }
          75% { transform: translateY(-10px) translateX(-5px); }
        }

        @keyframes floatParticle {
          0%, 100% {
            transform: translateY(0) translateX(0) scale(1);
            opacity: 0.5;
          }
          50% {
            transform: translateY(-25px) translateX(-15px) scale(1.3);
            opacity: 0.25;
          }
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(1.15); }
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
          20%, 40%, 60%, 80% { transform: translateX(5px); }
        }

        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
}
