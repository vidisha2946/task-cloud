"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function TestErrorPage() {
  const [shouldError, setShouldError] = useState(false);

  if (shouldError) {
    throw new Error("This is a test server error to preview the error page!");
  }

  return (
    <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
      <h1 className="text-2xl font-bold">Error Page Tester</h1>
      <p className="text-muted-foreground">Click the button below to trigger an error and see the cute error page!</p>
      <Button
        size="lg"
        variant="destructive"
        onClick={() => setShouldError(true)}
      >
        Trigger Error
      </Button>
    </div>
  );
}
