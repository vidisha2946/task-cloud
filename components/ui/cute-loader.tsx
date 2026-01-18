"use client";

import { cn } from "@/lib/utils";

interface CuteLoaderProps {
  size?: "sm" | "md" | "lg";
  text?: string;
  className?: string;
}

export function CuteLoader({ size = "md", text, className }: CuteLoaderProps) {
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-16 h-16",
    lg: "w-24 h-24",
  };

  const dotSizes = {
    sm: "w-1.5 h-1.5",
    md: "w-2.5 h-2.5",
    lg: "w-3.5 h-3.5",
  };

  return (
    <div className={cn("flex flex-col items-center justify-center gap-4", className)}>
      <div className="relative">
        {/* Main spinning circle */}
        <div
          className={cn(
            "rounded-full border-4 border-pastel-purple/30 border-t-primary animate-spin",
            sizeClasses[size]
          )}
        />

        {/* Floating dots */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative w-full h-full">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className={cn(
                  "absolute rounded-full",
                  dotSizes[size],
                  i === 0 && "bg-pastel-pink top-0 left-1/2 -translate-x-1/2 animate-bounce",
                  i === 1 && "bg-pastel-purple right-0 top-1/2 -translate-y-1/2 animate-bounce delay-100",
                  i === 2 && "bg-pastel-blue bottom-0 left-1/2 -translate-x-1/2 animate-bounce delay-200",
                  i === 3 && "bg-primary left-0 top-1/2 -translate-y-1/2 animate-bounce delay-300"
                )}
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
        </div>

        {/* Center heart */}
        <div className="absolute inset-0 flex items-center justify-center">
          <svg
            className={cn(
              "text-primary animate-pulse",
              size === "sm" ? "w-3 h-3" : size === "md" ? "w-5 h-5" : "w-8 h-8"
            )}
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </div>
      </div>

      {text && (
        <div className="flex items-center gap-1">
          <span className="text-muted-foreground text-sm animate-pulse">{text}</span>
          <span className="flex gap-1">
            {[...Array(3)].map((_, i) => (
              <span
                key={i}
                className="w-1 h-1 rounded-full bg-primary animate-bounce"
                style={{ animationDelay: `${i * 0.2}s` }}
              />
            ))}
          </span>
        </div>
      )}

      <style jsx>{`
        .delay-100 {
          animation-delay: 0.1s;
        }
        .delay-200 {
          animation-delay: 0.2s;
        }
        .delay-300 {
          animation-delay: 0.3s;
        }
      `}</style>
    </div>
  );
}

export function CloudLoader({ text }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-6">
      {/* Cloud with animation */}
      <div className="relative">
        <div className="relative animate-bounce" style={{ animationDuration: "2s" }}>
          <svg
            className="w-20 h-20 text-primary"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z" />
          </svg>

          {/* Sparkles around cloud */}
          <div className="absolute -top-1 -right-1">
            <svg className="w-4 h-4 text-pastel-pink animate-pulse" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0L14.59 9.41L24 12L14.59 14.59L12 24L9.41 14.59L0 12L9.41 9.41L12 0Z" />
            </svg>
          </div>
          <div className="absolute -bottom-1 -left-1">
            <svg className="w-3 h-3 text-pastel-purple animate-pulse delay-150" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0L14.59 9.41L24 12L14.59 14.59L12 24L9.41 14.59L0 12L9.41 9.41L12 0Z" />
            </svg>
          </div>
        </div>

        {/* Rain drops */}
        <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="w-1 h-3 rounded-full bg-pastel-blue animate-rain"
              style={{ animationDelay: `${i * 0.2}s` }}
            />
          ))}
        </div>
      </div>

      {text && (
        <p className="text-muted-foreground text-sm flex items-center gap-1">
          {text}
          <span className="inline-flex gap-0.5">
            {[...Array(3)].map((_, i) => (
              <span
                key={i}
                className="w-1 h-1 rounded-full bg-primary animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </span>
        </p>
      )}

      <style jsx>{`
        @keyframes rain {
          0%, 100% {
            transform: translateY(0);
            opacity: 1;
          }
          50% {
            transform: translateY(8px);
            opacity: 0.5;
          }
        }
        .animate-rain {
          animation: rain 1s ease-in-out infinite;
        }
        .delay-150 {
          animation-delay: 0.15s;
        }
      `}</style>
    </div>
  );
}

export function TaskLoader({ text }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-6">
      {/* Bouncing checkmarks */}
      <div className="flex items-end gap-3 h-16">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className={cn(
              "flex items-center justify-center rounded-xl animate-bounce",
              i === 0 && "w-10 h-10 bg-pastel-pink/30",
              i === 1 && "w-12 h-12 bg-pastel-purple/30",
              i === 2 && "w-10 h-10 bg-pastel-blue/30"
            )}
            style={{ animationDelay: `${i * 0.15}s` }}
          >
            <svg
              className={cn(
                "text-primary",
                i === 1 ? "w-6 h-6" : "w-5 h-5"
              )}
              fill="none"
              stroke="currentColor"
              strokeWidth={3}
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        ))}
      </div>

      {/* Progress bar */}
      <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-primary via-pastel-purple to-pastel-pink rounded-full animate-progress" />
      </div>

      {text && (
        <p className="text-muted-foreground text-sm">{text}</p>
      )}

      <style jsx>{`
        @keyframes progress {
          0% {
            width: 0%;
            margin-left: 0;
          }
          50% {
            width: 60%;
            margin-left: 20%;
          }
          100% {
            width: 0%;
            margin-left: 100%;
          }
        }
        .animate-progress {
          animation: progress 1.5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
