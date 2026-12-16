import { Book, Users, Repeat, FileText, Search, Eye } from "lucide-react";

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

const users = [
  { name: "Alex Sharma", email: "alex.s@bookledger.com", initials: "AS", verified: true },
  { name: "Priya Banerjee", email: "priya.b@bookledger.com", initials: "PB", verified: true },
  { name: "Rahul Das", email: "rahul.d@bookledger.com", initials: "RD", verified: false },
  { name: "Mita Kundu", email: "mita.k@bookledger.com", initials: "MK", verified: false },
];

export default function Home() {
  return (
    <main className="flex-1 p-8 bg-canvas">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Actions Section */}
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

        {/* Verify Users Section */}
        <section className="bg-surface p-6 rounded-xl border border-border shadow-outer">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">Verify users</h2>
            <div className="relative">
              <input
                type="search"
                placeholder="Search"
                className="w-56 pl-4 pr-10 py-2 border border-border rounded-full text-sm bg-surface placeholder:text-muted outline-none"
              />
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
            </div>
          </div>
          <div className="space-y-4">
            {users.map((user) => (
              <div key={user.email} className="flex items-center justify-between p-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-accent-soft flex items-center justify-center text-sm font-semibold text-accent">
                    {user.initials}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-ink">{user.name}</p>
                    <p className="text-xs text-muted">{user.email}</p>
                  </div>
                </div>
                <button className="text-sm text-muted flex items-center gap-1 hover:text-accent">
                  <Eye className="w-4 h-4" />
                  View
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}