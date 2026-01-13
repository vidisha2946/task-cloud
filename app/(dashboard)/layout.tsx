"use client";

import { ProtectedRoute } from "@/components/protected-route";
import { Navbar } from "@/components/layout/navbar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container py-6">{children}</main>
      </div>
    </ProtectedRoute>
  );
}
