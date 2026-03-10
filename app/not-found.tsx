"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Cloud,
  Home,
  ArrowLeft,
  Search,
  Sparkles,
  Star,
  Heart,
  Moon,
} from "lucide-react";

export default function NotFound() {
  const [mounted, setMounted] = useState(false);
  const [catMood, setCatMood] = useState<"sleeping" | "awake" | "happy">("sleeping");

  useEffect(() => {
    setMounted(true);
    const timer1 = setTimeout(() => setCatMood("awake"), 1500);
    const timer2 = setTimeout(() => setCatMood("happy"), 3000);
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
          className={`absolute top-10 left-10 w-80 h-80 bg-gradient-to-br from-primary/20 to-purple-400/10 rounded-full blur-3xl transition-all duration-1000 ${
            mounted ? "opacity-100" : "opacity-0"
          }`}
          style={{ animation: mounted ? "float 10s ease-in-out infinite" : "none" }}
        />
        <div
          className={`absolute bottom-10 right-10 w-96 h-96 bg-gradient-to-bl from-pink-400/15 to-primary/10 rounded-full blur-3xl transition-all duration-1000 delay-200 ${
            mounted ? "opacity-100" : "opacity-0"
          }`}
          style={{ animation: mounted ? "float 12s ease-in-out infinite reverse" : "none" }}
        />
        <div
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-gradient-to-tr from-purple-300/10 to-blue-300/10 rounded-full blur-3xl transition-all duration-1000 delay-400 ${
            mounted ? "opacity-100" : "opacity-0"
          }`}
          style={{ animation: mounted ? "float 8s ease-in-out infinite" : "none" }}
        />

        {/* Floating decorative elements */}
        <Star
          className={`absolute top-[15%] left-[20%] w-4 h-4 text-primary/30 transition-all duration-700 delay-500 ${
            mounted ? "opacity-100" : "opacity-0"
          }`}
          style={{ animation: mounted ? "twinkle 3s ease-in-out infinite" : "none" }}
        />
        <Star
          className={`absolute top-[25%] right-[25%] w-3 h-3 text-pink-400/30 transition-all duration-700 delay-700 ${
            mounted ? "opacity-100" : "opacity-0"
          }`}
          style={{ animation: mounted ? "twinkle 4s ease-in-out infinite 1s" : "none" }}
        />
        <Heart
          className={`absolute bottom-[30%] left-[15%] w-4 h-4 text-pink-300/25 transition-all duration-700 delay-600 ${
            mounted ? "opacity-100" : "opacity-0"
          }`}
          style={{ animation: mounted ? "twinkle 5s ease-in-out infinite 0.5s" : "none" }}
        />
        <Sparkles
          className={`absolute top-[40%] right-[15%] w-5 h-5 text-primary/20 transition-all duration-700 delay-800 ${
            mounted ? "opacity-100" : "opacity-0"
          }`}
          style={{ animation: mounted ? "spin 15s linear infinite" : "none" }}
        />
        <Moon
          className={`absolute bottom-[20%] right-[30%] w-5 h-5 text-purple-300/25 transition-all duration-700 delay-900 ${
            mounted ? "opacity-100" : "opacity-0"
          }`}
          style={{ animation: mounted ? "twinkle 6s ease-in-out infinite 2s" : "none" }}
        />
        <Star
          className={`absolute bottom-[15%] left-[40%] w-3 h-3 text-primary/20 transition-all duration-700 delay-1000 ${
            mounted ? "opacity-100" : "opacity-0"
          }`}
          style={{ animation: mounted ? "twinkle 3.5s ease-in-out infinite 1.5s" : "none" }}
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-lg w-full text-center">
        {/* Sleeping Cat Illustration (Pure CSS) */}
        <div
          className={`relative mx-auto mb-8 transition-all duration-700 delay-300 ${
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="relative w-48 h-48 mx-auto" style={{ animation: mounted ? "float 4s ease-in-out infinite" : "none" }}>
            {/* Cloud body */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-40 h-24 bg-gradient-to-b from-primary/20 to-primary/10 rounded-[50%] border-2 border-primary/20" />
            
            {/* Cat face circle */}
            <div className="absolute top-6 left-1/2 -translate-x-1/2 w-28 h-28 rounded-full bg-gradient-to-br from-primary/15 to-purple-300/20 border-2 border-primary/25 flex items-center justify-center">
              {/* Cat ears */}
              <div className="absolute -top-3 -left-1 w-0 h-0 border-l-[14px] border-l-transparent border-r-[14px] border-r-transparent border-b-[20px] border-b-primary/25 rotate-[-15deg]" />
              <div className="absolute -top-3 -right-1 w-0 h-0 border-l-[14px] border-l-transparent border-r-[14px] border-r-transparent border-b-[20px] border-b-primary/25 rotate-[15deg]" />
              
              {/* Inner ears */}
              <div className="absolute -top-1 left-1 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-b-[12px] border-b-pink-300/40 rotate-[-15deg]" />
              <div className="absolute -top-1 right-1 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-b-[12px] border-b-pink-300/40 rotate-[15deg]" />

              {/* Eyes */}
              <div className="relative flex items-center gap-6 -mt-1">
                {catMood === "sleeping" ? (
                  <>
                    <div className="w-6 h-[2px] bg-primary/50 rounded-full -rotate-3" />
                    <div className="w-6 h-[2px] bg-primary/50 rounded-full rotate-3" />
                  </>
                ) : catMood === "awake" ? (
                  <>
                    <div className="w-4 h-4 rounded-full bg-primary/60 flex items-center justify-center">
                      <div className="w-2 h-2 rounded-full bg-white/80" style={{ marginTop: "-2px", marginLeft: "2px" }} />
                    </div>
                    <div className="w-4 h-4 rounded-full bg-primary/60 flex items-center justify-center">
                      <div className="w-2 h-2 rounded-full bg-white/80" style={{ marginTop: "-2px", marginLeft: "2px" }} />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-5 h-4 rounded-full bg-primary/60 flex items-center justify-center" style={{ borderRadius: "50% 50% 50% 50% / 30% 30% 70% 70%" }}>
                      <div className="w-2 h-2 rounded-full bg-white/80" style={{ marginTop: "-1px", marginLeft: "2px" }} />
                    </div>
                    <div className="w-5 h-4 rounded-full bg-primary/60 flex items-center justify-center" style={{ borderRadius: "50% 50% 50% 50% / 30% 30% 70% 70%" }}>
                      <div className="w-2 h-2 rounded-full bg-white/80" style={{ marginTop: "-1px", marginLeft: "2px" }} />
                    </div>
                  </>
                )}
              </div>

              {/* Nose & Mouth */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-0.5">
                <div className="w-2 h-1.5 bg-pink-400/60 rounded-full" />
                {catMood === "happy" ? (
                  <div className="text-primary/50 text-xs font-bold tracking-wider mt-0.5">w</div>
                ) : (
                  <div className="w-4 h-[1px] bg-primary/30 rounded-full mt-1" />
                )}
              </div>

              {/* Blush marks */}
              {catMood === "happy" && (
                <>
                  <div className="absolute bottom-7 left-3 w-4 h-2 bg-pink-300/30 rounded-full blur-[2px]" />
                  <div className="absolute bottom-7 right-3 w-4 h-2 bg-pink-300/30 rounded-full blur-[2px]" />
                </>
              )}
            </div>

            {/* Zzz when sleeping */}
            {catMood === "sleeping" && (
              <div className="absolute top-2 right-4 flex flex-col items-start gap-1" style={{ animation: "float 2s ease-in-out infinite" }}>
                <span className="text-primary/30 text-xs font-bold">z</span>
                <span className="text-primary/40 text-sm font-bold -ml-1">z</span>
                <span className="text-primary/50 text-base font-bold -ml-2">z</span>
              </div>
            )}

            {/* Sparkles when happy */}
            {catMood === "happy" && (
              <>
                <Sparkles className="absolute top-1 right-2 w-4 h-4 text-yellow-400/60" style={{ animation: "twinkle 1.5s ease-in-out infinite" }} />
                <Star className="absolute top-4 left-2 w-3 h-3 text-pink-400/50" style={{ animation: "twinkle 2s ease-in-out infinite 0.5s" }} />
              </>
            )}
          </div>
        </div>

        {/* 404 Number */}
        <div
          className={`transition-all duration-700 delay-400 ${
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <h1 className="text-8xl sm:text-9xl font-black bg-gradient-to-r from-primary via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2 leading-none">
            404
          </h1>
        </div>

        {/* Message */}
        <div
          className={`transition-all duration-700 delay-500 ${
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-3">
            Oops! Page Not Found
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg max-w-md mx-auto mb-2">
            Looks like this page wandered off to dreamland.
          </p>
          <p className="text-muted-foreground/70 text-sm max-w-sm mx-auto mb-8">
            Don&apos;t worry, even our cute cat couldn&apos;t find it! Let&apos;s get you back on track.
          </p>
        </div>

        {/* Action Buttons */}
        <div
          className={`flex flex-wrap items-center justify-center gap-4 transition-all duration-700 delay-600 ${
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <Link href="/">
            <Button
              size="lg"
              className="h-12 px-8 shadow-pastel-lg hover:scale-105 transition-transform gap-2"
            >
              <Home className="h-5 w-5" />
              Go Home
            </Button>
          </Link>
          <Button
            variant="outline"
            size="lg"
            className="h-12 px-8 hover:scale-105 transition-transform gap-2"
            onClick={() => window.history.back()}
          >
            <ArrowLeft className="h-5 w-5" />
            Go Back
          </Button>
        </div>

        {/* Fun Tip */}
        <div
          className={`mt-10 transition-all duration-700 delay-700 ${
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary/10 text-primary text-sm font-medium border border-primary/20">
            <Search className="h-4 w-4" />
            Tip: Double-check the URL or head to the dashboard!
          </div>
        </div>

        {/* TaskCloud Branding */}
        <div
          className={`mt-8 transition-all duration-700 delay-800 ${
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
        @keyframes float {
          0%, 100% { transform: translateY(0) translateX(0); }
          25% { transform: translateY(-20px) translateX(10px); }
          50% { transform: translateY(-10px) translateX(-10px); }
          75% { transform: translateY(-25px) translateX(5px); }
        }

        @keyframes twinkle {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.3); }
        }
      `}</style>
    </div>
  );
}
