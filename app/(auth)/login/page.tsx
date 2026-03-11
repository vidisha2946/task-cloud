"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Cloud, Loader2, Sparkles, Star, Zap } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { login } = useAuth();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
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
          className={`absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-pastel-purple/40 to-pastel-pink/30 rounded-full blur-3xl transition-all duration-1000 ease-out ${
            mounted ? 'opacity-100 -translate-x-1/4 -translate-y-1/4' : 'opacity-0 -translate-x-full -translate-y-full'
          }`}
          style={{ animation: mounted ? 'float 8s ease-in-out infinite' : 'none' }}
        />
        <div
          className={`absolute top-1/2 right-0 w-80 h-80 bg-gradient-to-bl from-pastel-pink/40 to-pastel-blue/30 rounded-full blur-3xl transition-all duration-1000 delay-200 ease-out ${
            mounted ? 'opacity-100 translate-x-1/4' : 'opacity-0 translate-x-full'
          }`}
          style={{ animation: mounted ? 'float 10s ease-in-out infinite reverse' : 'none' }}
        />
        <div
          className={`absolute bottom-0 left-1/3 w-72 h-72 bg-gradient-to-tr from-pastel-blue/40 to-pastel-purple/30 rounded-full blur-3xl transition-all duration-1000 delay-300 ease-out ${
            mounted ? 'opacity-100 translate-y-1/4' : 'opacity-0 translate-y-full'
          }`}
          style={{ animation: mounted ? 'float 6s ease-in-out infinite' : 'none' }}
        />

        {/* Floating Particles - Only render on client to avoid hydration mismatch */}
        <div className="absolute inset-0 pointer-events-none">
          {mounted && [...Array(20)].map((_, i) => {
            // Use index-based pseudo-random values for consistent rendering
            const seed = i * 1.618033988749895; // Golden ratio for distribution
            const width = ((seed * 7) % 8) + 4;
            const height = ((seed * 11) % 8) + 4;
            const left = ((seed * 13) % 100);
            const top = ((seed * 17) % 100);
            const hue1 = 280 + ((seed * 19) % 60);
            const hue2 = 320 + ((seed * 23) % 40);
            const duration = 5 + ((seed * 29) % 10);

            return (
              <div
                key={i}
                className="absolute rounded-full transition-all duration-1000 opacity-60"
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
                  animationDelay: `${i * 0.2}s`,
                }}
              />
            );
          })}
        </div>

        {/* Decorative Icons */}
        <Star
          className={`absolute top-20 right-20 w-6 h-6 text-pastel-pink/40 transition-all duration-700 delay-500 ${
            mounted ? 'opacity-100 scale-100 rotate-0' : 'opacity-0 scale-0 rotate-180'
          }`}
          style={{ animation: mounted ? 'pulse 3s ease-in-out infinite' : 'none' }}
        />
        <Zap
          className={`absolute bottom-32 left-20 w-5 h-5 text-pastel-purple/40 transition-all duration-700 delay-700 ${
            mounted ? 'opacity-100 scale-100' : 'opacity-0 scale-0'
          }`}
          style={{ animation: mounted ? 'pulse 4s ease-in-out infinite 1s' : 'none' }}
        />
        <Sparkles
          className={`absolute top-1/3 left-16 w-4 h-4 text-pastel-blue/40 transition-all duration-700 delay-600 ${
            mounted ? 'opacity-100 scale-100' : 'opacity-0 scale-0'
          }`}
          style={{ animation: mounted ? 'spin 8s linear infinite' : 'none' }}
        />
      </div>

      {/* Main Card with Animation */}
      <Card
        className={`w-full max-w-[360px] sm:max-w-md relative z-10 shadow-pastel-lg border-border/50 backdrop-blur-sm bg-background/95 transition-all duration-700 ease-out ${
          mounted ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-95'
        }`}
      >
        <CardHeader className="space-y-1 text-center pb-4 sm:pb-8 px-4 sm:px-6">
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
              <div className="relative bg-gradient-to-br from-primary to-primary/80 p-3 rounded-2xl shadow-pastel transition-transform duration-300 hover:scale-110 hover:rotate-3">
                <Cloud className="h-7 w-7 text-primary-foreground" />
              </div>
            </div>
            <span className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-primary to-pastel-purple bg-clip-text text-transparent">
              TaskCloud
            </span>
          </div>
          <CardTitle
            className={`text-2xl font-bold transition-all duration-500 delay-300 ${
              mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            Welcome back
          </CardTitle>
          <CardDescription
            className={`text-muted-foreground transition-all duration-500 delay-400 ${
              mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            Enter your credentials to access your account
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4 sm:space-y-5 px-4 sm:px-6">
            {error && (
              <div className="p-4 text-sm text-destructive bg-destructive/10 rounded-xl border border-destructive/20 flex items-center gap-2 animate-shake">
                <Sparkles className="h-4 w-4 flex-shrink-0" />
                {error}
              </div>
            )}
            <div
              className={`space-y-2 transition-all duration-500 delay-500 ${
                mounted ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'
              }`}
            >
              <Label htmlFor="email" className="text-sm font-medium">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-12 rounded-xl px-4 border-border/50 focus:border-primary/50 transition-all duration-300 focus:shadow-pastel focus:scale-[1.02]"
              />
            </div>
            <div
              className={`space-y-2 transition-all duration-500 delay-600 ${
                mounted ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4'
              }`}
            >
              <Label htmlFor="password" className="text-sm font-medium">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-12 rounded-xl px-4 border-border/50 focus:border-primary/50 transition-all duration-300 focus:shadow-pastel focus:scale-[1.02]"
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-3 sm:space-y-4 pt-2 px-4 sm:px-6">
            <Button
              type="submit"
              className={`w-full h-12 transition-all duration-500 delay-700 hover:scale-[1.02] hover:shadow-pastel-lg active:scale-[0.98] ${
                mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
              disabled={loading}
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
            <div
              className={`relative my-4 w-full transition-all duration-500 delay-800 ${
                mounted ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border/50" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              className={`w-full h-12 border-border/50 hover:bg-accent/50 transition-all duration-500 delay-900 hover:scale-[1.02] hover:shadow-md active:scale-[0.98] ${
                mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
              onClick={() => window.location.href = "/api/auth/google"}
              disabled={loading}
            >
              <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
                <path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path>
              </svg>
              Sign in with Google
            </Button>
            <p
              className={`text-sm text-muted-foreground text-center transition-all duration-500 delay-1000 ${
                mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
            >
              Don&apos;t have an account?{" "}
              <Link href="/register" className="text-primary font-medium hover:underline transition-all duration-200 hover:text-primary/80">
                Sign up
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>

      {/* Custom Keyframes Style */}
      <style jsx global>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) translateX(0); }
          25% { transform: translateY(-20px) translateX(10px); }
          50% { transform: translateY(-10px) translateX(-10px); }
          75% { transform: translateY(-25px) translateX(5px); }
        }

        @keyframes floatParticle {
          0%, 100% {
            transform: translateY(0) translateX(0) scale(1);
            opacity: 0.6;
          }
          50% {
            transform: translateY(-30px) translateX(20px) scale(1.2);
            opacity: 0.3;
          }
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.1); }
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
