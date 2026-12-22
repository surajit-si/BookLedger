import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { HeaderDropdown } from "@/app/components/HeaderDropdown";
import "./globals.css";
import Link from "next/link";
import StoreProvider from "@/store/storeProvider";
import { ToastProvider, ToastContainer } from "@/app/hooks/useToast";
import RefreshButton from "./components/RefreshButton";

export const metadata: Metadata = {
  title: "BookLedger",
  description: "Created for managed and automated bookkeeping",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`h-full antialiased`}>
      <StoreProvider>
        <ToastProvider>
          <body className="min-h-full flex flex-col bg-canvas text-ink">
            <header className="bg-surface border-b border-border px-8 py-4 flex items-center justify-between shadow-soft">
              <RefreshButton />
              <div className="flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-accent" />
                <Link href={"/"} className="font-bold text-xl tracking-tight">
                  BookLedger
                </Link>
              </div>
              <div className="flex items-center gap-5">
                <HeaderDropdown />
              </div>
            </header>
            {children}
            <ToastContainer />
          </body>
        </ToastProvider>
      </StoreProvider>
    </html>
  );
}
