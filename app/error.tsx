"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Cloud,
  Home,
  RefreshCw,
  ArrowLeft,
  Sparkles,
  Star,
  Heart,
  Wrench,
} from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [robotPhase, setRobotPhase] = useState<"broken" | "fixing" | "fixed">("broken");

  useEffect(() => {
    setMounted(true);
    const timer1 = setTimeout(() => setRobotPhase("fixing"), 2000);
    const timer2 = setTimeout(() => setRobotPhase("fixed"), 4000);
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 overflow-hidden relative">
      {/* Animated Background Blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className={`absolute top-10 right-20 w-80 h-80 bg-gradient-to-br from-pink-400/15 to-primary/10 rounded-full blur-3xl transition-all duration-1000 ${
            mounted ? "opacity-100" : "opacity-0"
          }`}
          style={{ animation: mounted ? "error-float 10s ease-in-out infinite" : "none" }}
        />
        <div
          className={`absolute bottom-20 left-10 w-96 h-96 bg-gradient-to-bl from-primary/15 to-purple-300/10 rounded-full blur-3xl transition-all duration-1000 delay-200 ${
            mounted ? "opacity-100" : "opacity-0"
          }`}
          style={{ animation: mounted ? "error-float 12s ease-in-out infinite reverse" : "none" }}
        />
        <div
          className={`absolute top-1/3 left-1/3 w-64 h-64 bg-gradient-to-tr from-purple-400/10 to-pink-200/10 rounded-full blur-3xl transition-all duration-1000 delay-400 ${
            mounted ? "opacity-100" : "opacity-0"
          }`}
          style={{ animation: mounted ? "error-float 8s ease-in-out infinite" : "none" }}
        />

        {/* Floating decorative elements */}
        <Star
          className={`absolute top-[20%] left-[25%] w-4 h-4 text-primary/25 transition-all duration-700 delay-500 ${
            mounted ? "opacity-100" : "opacity-0"
          }`}
          style={{ animation: mounted ? "error-twinkle 3s ease-in-out infinite" : "none" }}
        />
        <Heart
          className={`absolute bottom-[25%] right-[20%] w-4 h-4 text-pink-300/25 transition-all duration-700 delay-700 ${
            mounted ? "opacity-100" : "opacity-0"
          }`}
          style={{ animation: mounted ? "error-twinkle 4s ease-in-out infinite 1s" : "none" }}
        />
        <Sparkles
          className={`absolute top-[35%] right-[10%] w-5 h-5 text-primary/20 transition-all duration-700 delay-600 ${
            mounted ? "opacity-100" : "opacity-0"
          }`}
          style={{ animation: mounted ? "spin 15s linear infinite" : "none" }}
        />
        <Star
          className={`absolute bottom-[35%] left-[10%] w-3 h-3 text-purple-300/25 transition-all duration-700 delay-800 ${
            mounted ? "opacity-100" : "opacity-0"
          }`}
          style={{ animation: mounted ? "error-twinkle 5s ease-in-out infinite 2s" : "none" }}
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-lg w-full text-center">
        {/* Robot Character (Pure CSS) */}
        <div
          className={`relative mx-auto mb-8 transition-all duration-700 delay-300 ${
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="relative w-48 h-52 mx-auto" style={{ animation: mounted ? "error-gentle-bounce 3s ease-in-out infinite" : "none" }}>
            {/* Robot body */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-32 h-28 bg-gradient-to-b from-primary/15 to-primary/8 rounded-2xl border-2 border-primary/20">
              {/* Body details - bolts */}
              <div className="absolute top-3 left-3 w-2 h-2 rounded-full bg-primary/30" />
              <div className="absolute top-3 right-3 w-2 h-2 rounded-full bg-primary/30" />
              
              {/* Chest panel */}
              <div className="absolute top-8 left-1/2 -translate-x-1/2 w-16 h-10 rounded-lg bg-gradient-to-b from-primary/10 to-primary/5 border border-primary/15 flex items-center justify-center">
                {robotPhase === "broken" ? (
                  <div className="flex gap-1">
                    <div className="w-2 h-2 rounded-full bg-red-400/60" style={{ animation: "error-blink 1s ease-in-out infinite" }} />
                    <div className="w-2 h-2 rounded-full bg-red-400/40" style={{ animation: "error-blink 1s ease-in-out infinite 0.3s" }} />
                    <div className="w-2 h-2 rounded-full bg-red-400/60" style={{ animation: "error-blink 1s ease-in-out infinite 0.6s" }} />
                  </div>
                ) : robotPhase === "fixing" ? (
                  <div className="flex gap-1">
                    <div className="w-2 h-2 rounded-full bg-yellow-400/60" style={{ animation: "error-blink 0.5s ease-in-out infinite" }} />
                    <div className="w-2 h-2 rounded-full bg-yellow-400/60" style={{ animation: "error-blink 0.5s ease-in-out infinite 0.2s" }} />
                    <div className="w-2 h-2 rounded-full bg-yellow-400/60" style={{ animation: "error-blink 0.5s ease-in-out infinite 0.4s" }} />
                  </div>
                ) : (
                  <div className="flex gap-1">
                    <div className="w-2 h-2 rounded-full bg-green-400/70" />
                    <div className="w-2 h-2 rounded-full bg-green-400/70" />
                    <div className="w-2 h-2 rounded-full bg-green-400/70" />
                  </div>
                )}
              </div>

              {/* Arms */}
              <div className="absolute top-6 -left-4 w-3 h-14 bg-gradient-to-b from-primary/15 to-primary/10 rounded-full border border-primary/15" 
                style={robotPhase === "fixing" ? { animation: "error-wave 0.8s ease-in-out infinite" } : undefined}
              />
              <div className="absolute top-6 -right-4 w-3 h-14 bg-gradient-to-b from-primary/15 to-primary/10 rounded-full border border-primary/15" />

              {/* Legs */}
              <div className="absolute -bottom-4 left-6 w-4 h-5 bg-gradient-to-b from-primary/15 to-primary/10 rounded-b-lg border border-primary/15 border-t-0" />
              <div className="absolute -bottom-4 right-6 w-4 h-5 bg-gradient-to-b from-primary/15 to-primary/10 rounded-b-lg border border-primary/15 border-t-0" />
            </div>

            {/* Robot head */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-26 h-22">
              {/* Antenna */}
              <div className="absolute -top-5 left-1/2 -translate-x-1/2 w-0.5 h-5 bg-primary/30">
                <div className={`absolute -top-2 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full ${
                  robotPhase === "fixed" ? "bg-green-400/60" : robotPhase === "fixing" ? "bg-yellow-400/50" : "bg-red-400/50"
                }`}
                  style={{ animation: "error-twinkle 2s ease-in-out infinite" }}
                />
              </div>

              {/* Head shape */}
              <div className="w-24 h-20 rounded-2xl bg-gradient-to-b from-primary/18 to-primary/10 border-2 border-primary/22 flex flex-col items-center justify-center mx-auto">
                {/* Eyes */}
                <div className="flex gap-5 mb-2">
                  {robotPhase === "broken" ? (
                    <>
                      <div className="relative w-5 h-5">
                        <div className="absolute inset-0 flex items-center justify-center text-primary/50 text-xs font-bold">x</div>
                      </div>
                      <div className="relative w-5 h-5">
                        <div className="absolute inset-0 flex items-center justify-center text-primary/50 text-xs font-bold">x</div>
                      </div>
                    </>
                  ) : robotPhase === "fixing" ? (
                    <>
                      <div className="w-5 h-3 rounded-full bg-primary/40 flex items-center justify-center">
                        <div className="w-1.5 h-1.5 rounded-full bg-white/70 -mt-0.5 ml-0.5" />
                      </div>
                      <div className="w-5 h-[2px] bg-primary/40 rounded-full mt-1" />
                    </>
                  ) : (
                    <>
                      <div className="w-5 h-5 rounded-full bg-primary/50 flex items-center justify-center" style={{ borderRadius: "50% 50% 50% 50% / 40% 40% 60% 60%" }}>
                        <div className="w-2 h-2 rounded-full bg-white/80 -mt-0.5 ml-0.5" />
                      </div>
                      <div className="w-5 h-5 rounded-full bg-primary/50 flex items-center justify-center" style={{ borderRadius: "50% 50% 50% 50% / 40% 40% 60% 60%" }}>
                        <div className="w-2 h-2 rounded-full bg-white/80 -mt-0.5 ml-0.5" />
                      </div>
                    </>
                  )}
                </div>

                {/* Mouth */}
                {robotPhase === "broken" ? (
                  <div className="w-8 h-[2px] bg-primary/30 rounded-full" style={{ transform: "rotate(-5deg)" }} />
                ) : robotPhase === "fixing" ? (
                  <div className="w-5 h-3 border-b-2 border-primary/30 rounded-b-full" />
                ) : (
                  <div className="w-8 h-4 border-b-2 border-primary/40 rounded-b-full" />
                )}
              </div>
            </div>

            {/* Wrench when fixing */}
            {robotPhase === "fixing" && (
              <Wrench
                className="absolute top-8 -right-2 w-5 h-5 text-yellow-500/60"
                style={{ animation: "error-wiggle 0.5s ease-in-out infinite" }}
              />
            )}

            {/* Sparkles when fixed */}
            {robotPhase === "fixed" && (
              <>
                <Sparkles className="absolute top-0 right-0 w-4 h-4 text-green-400/60" style={{ animation: "error-twinkle 1.5s ease-in-out infinite" }} />
                <Star className="absolute top-2 left-0 w-3 h-3 text-primary/50" style={{ animation: "error-twinkle 2s ease-in-out infinite 0.5s" }} />
              </>
            )}
          </div>
        </div>

        {/* Error Message */}
        <div
          className={`transition-all duration-700 delay-400 ${
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-destructive/10 text-destructive text-sm font-medium mb-4 border border-destructive/20">
            <span className="w-2 h-2 rounded-full bg-destructive/70" style={{ animation: "error-blink 2s ease-in-out infinite" }} />
            Something went wrong
          </div>
        </div>

        <div
          className={`transition-all duration-700 delay-500 ${
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-3">
            Oops! An Error Occurred
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg max-w-md mx-auto mb-2">
            Our little robot is already working on fixing this!
          </p>
          <p className="text-muted-foreground/60 text-sm max-w-sm mx-auto mb-8">
            Don&apos;t worry, this is just a temporary hiccup. Try refreshing or head back to safety.
          </p>
        </div>

        {/* Error Detail (collapsed) */}
        {error?.message && (
          <div
            className={`mb-8 transition-all duration-700 delay-550 ${
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
          >
            <div className="inline-block max-w-md w-full px-4 py-3 rounded-xl bg-muted/50 border border-border/60 text-left">
              <p className="text-xs text-muted-foreground/60 mb-1 font-medium">Error details:</p>
              <p className="text-xs text-muted-foreground/80 font-mono truncate">{error.message}</p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div
          className={`flex flex-wrap items-center justify-center gap-4 transition-all duration-700 delay-600 ${
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <Button
            size="lg"
            className="h-12 px-8 shadow-pastel-lg hover:scale-105 transition-transform gap-2"
            onClick={reset}
          >
            <RefreshCw className="h-5 w-5" />
            Try Again
          </Button>
          <Link href="/">
            <Button
              variant="outline"
              size="lg"
              className="h-12 px-8 hover:scale-105 transition-transform gap-2"
            >
              <Home className="h-5 w-5" />
              Go Home
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="lg"
            className="h-12 px-6 hover:scale-105 transition-transform gap-2 text-muted-foreground"
            onClick={() => window.history.back()}
          >
            <ArrowLeft className="h-5 w-5" />
            Go Back
          </Button>
        </div>

        {/* TaskCloud Branding */}
        <div
          className={`mt-10 transition-all duration-700 delay-700 ${
            mounted ? "opacity-100" : "opacity-0"
          }`}
        >
          <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground/50 hover:text-primary/60 transition-colors">
            <div className="bg-gradient-to-br from-primary/30 to-primary/20 p-1.5 rounded-lg">
              <Cloud className="h-3.5 w-3.5 text-primary/70" />
            </div>
            <span className="text-xs font-medium">TaskCloud</span>
          </Link>
        </div>
      </div>

      {/* Styles */}
      <style jsx global>{`
        @keyframes error-float {
          0%, 100% { transform: translateY(0) translateX(0); }
          25% { transform: translateY(-15px) translateX(8px); }
          50% { transform: translateY(-8px) translateX(-8px); }
          75% { transform: translateY(-20px) translateX(4px); }
        }

        @keyframes error-twinkle {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.3); }
        }

        @keyframes error-blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }

        @keyframes error-gentle-bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }

        @keyframes error-wave {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-10deg); }
          75% { transform: rotate(10deg); }
        }

        @keyframes error-wiggle {
          0%, 100% { transform: rotate(-10deg); }
          50% { transform: rotate(10deg); }
        }
      `}</style>
    </div>
  );
}
