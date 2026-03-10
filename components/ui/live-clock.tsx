"use client";

import { useState, useEffect } from "react";

export function LiveClock() {
  const [time, setTime] = useState<Date | null>(null);

  useEffect(() => {
    setTime(new Date());
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  if (!time) return null;

  const hours = time.getHours();
  const minutes = time.getMinutes().toString().padStart(2, "0");
  const seconds = time.getSeconds().toString().padStart(2, "0");
  const period = hours >= 12 ? "PM" : "AM";
  const displayHours = (hours % 12 || 12).toString().padStart(2, "0");

  const dateString = time.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="text-right hidden sm:flex flex-col items-end gap-0.5 select-none">
      <div className="flex items-baseline gap-1">
        <span className="text-3xl font-bold font-mono tabular-nums tracking-tight bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
          {displayHours}:{minutes}
        </span>
        <span className="text-lg font-mono tabular-nums text-primary/60 font-semibold">
          :{seconds}
        </span>
        <span className="text-sm font-semibold text-primary/50 ml-0.5">
          {period}
        </span>
      </div>
      <p className="text-xs text-muted-foreground font-medium">{dateString}</p>
    </div>
  );
}
