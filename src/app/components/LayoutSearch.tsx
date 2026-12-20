"use client";

import { Search } from "lucide-react";

export default function LayoutSearch() {

  return (
    <div className="relative">
      <input
        type="search"
        placeholder="Search"
        className="w-56 pl-4 pr-10 py-2 border border-border rounded-full text-sm bg-surface placeholder:text-muted outline-none"
      />
      <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
    </div>
  );
}
