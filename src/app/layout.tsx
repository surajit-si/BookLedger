import type { Metadata } from "next";
import { BookOpen, Search, MoreVertical } from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: "BookLedger",
  description: "Created for managed and automated bookkeeping",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-canvas text-ink">
        <header className="bg-surface border-b border-border px-8 py-4 flex items-center justify-between shadow-soft">
          <div className="flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-accent" />
            <span className="font-bold text-xl tracking-tight">BookLedger</span>
          </div>
          <div className="flex items-center gap-5">
            <div className="relative">
              <input
                type="search"
                placeholder="Search"
                className="w-56 pl-4 pr-10 py-2 border border-border rounded-full text-sm bg-surface placeholder:text-muted outline-none"
              />
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
            </div>
            <MoreVertical className="w-5 h-5 text-muted cursor-pointer hover:text-ink" />
            <div className="w-8 h-8 rounded-full bg-accent-soft flex items-center justify-center text-sm font-semibold text-accent border border-border shadow-soft">S</div>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}