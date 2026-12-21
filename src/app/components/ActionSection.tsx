"use client";

import { Book, Users, Repeat, FileText } from "lucide-react";
import { useRouter } from "next/navigation";

const actions = [
  {
    title: "Books",
    description: "Add, edit and remove books",
    icon: Book,
    href: "/books",
  },
  {
    title: "Members",
    description: "Add, edit and remove members",
    icon: Users,
  },
  {
    title: "Issue & Return",
    description: "Manage book loans and returns",
    icon: Repeat,
  },
  {
    title: "Inventory & Logs",
    description: "Track records and overdue status",
    icon: FileText,
  },
];

export default function ActionSection() {
  const router = useRouter();

  return (
    <section className="bg-surface p-6 rounded-xl border border-border shadow-outer min-h-[520px]">
      <h2 className="text-base font-medium text-muted mb-6">Actions</h2>
      <div className="space-y-4">
        {actions.map((action) => {
          const hasTarget = Boolean(action.href);
          return (
            <div
              key={action.title}
              role={hasTarget ? "button" : undefined}
              tabIndex={hasTarget ? 0 : undefined}
              onClick={() => {
                if (action.href) router.push(action.href);
              }}
              onKeyDown={(e) => {
                if (action.href && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  router.push(action.href);
                }
              }}
              aria-disabled={!hasTarget || undefined}
              className={`flex items-start gap-4 p-4 bg-surface border border-border-light rounded-lg transition-all ${
                hasTarget
                  ? "cursor-pointer hover:border-border hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  : "opacity-50"
              }`}
            >
              <action.icon className="w-6 h-6 text-muted mt-1" />
              <div>
                <h3 className="font-medium text-ink">{action.title}</h3>
                <p className="text-sm text-muted">{action.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
