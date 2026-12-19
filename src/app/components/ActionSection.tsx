import { Book, Users, Repeat, FileText } from "lucide-react";

const actions = [
  {
    title: "Book related",
    description: "Add, remove, edit details of books",
    icon: Book,
  },
  {
    title: "Member related",
    description: "Add, remove, edit member details",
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
  return (
    <section className="bg-surface p-6 rounded-xl border border-border shadow-outer">
      <h2 className="text-xl font-semibold mb-6">Actions</h2>
      <div className="space-y-4">
        {actions.map((action) => (
          <div
            key={action.title}
            className="flex items-start gap-4 p-4 bg-surface border border-border-light rounded-lg hover:border-border hover:shadow-soft transition-all cursor-pointer"
          >
            <action.icon className="w-6 h-6 text-muted mt-1" />
            <div>
              <h3 className="font-medium text-ink">{action.title}</h3>
              <p className="text-sm text-muted">{action.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
