"use client";
import { SessionProvider } from "next-auth/react";
import { NavBar } from "@/components/NavBar";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <SessionProvider>
      <div className="min-h-screen flex flex-col">
        <NavBar />
        <main className="flex-1">{children}</main>
        <footer className="border-t py-4">
          <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
            Telegram Channel Manager © {new Date().getFullYear()}
          </div>
        </footer>
      </div>
    </SessionProvider>
  );
}
