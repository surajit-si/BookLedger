import { Eye } from "lucide-react";

const getInitials = (name: string): string => {
  const trimmed = name.trim();
  if (!trimmed) return "";

  const firstChar = trimmed.charAt(0).toUpperCase();
  const spaceIndex = trimmed.indexOf(" ");

  if (spaceIndex === -1) return firstChar;

  const secondChar = trimmed.charAt(spaceIndex + 1).toUpperCase();
  return firstChar + secondChar;
};

export default function VerifyUserItems({
  email,
  name,
  status,
  onView,
}: {
  name: string;
  email: string;
  status?: string;
  onView: () => void;
}) {
  const initials = getInitials(name);

  return (
    <div className="flex items-center justify-between p-2 gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 shrink-0 rounded-full bg-accent-soft flex items-center justify-center text-sm font-semibold text-accent">
          {initials}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-ink truncate">{name}</p>
          <p className="text-xs text-muted truncate">{email}</p>
        </div>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        {status && (
          <span className="text-xs font-medium text-muted bg-canvas border border-border rounded-full px-2.5 py-0.5">
            {status}
          </span>
        )}
        <button
          onClick={onView}
          className="text-sm text-muted flex items-center gap-1 hover:text-accent cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
        >
          <Eye className="w-4 h-4" />
          View
        </button>
      </div>
    </div>
  );
}
