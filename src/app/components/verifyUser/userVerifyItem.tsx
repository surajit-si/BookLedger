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
  onView,
}: {
  name: string;
  email: string;
  onView: () => void;
}) {
  const initials = getInitials(name);

  return (
    <div className="flex items-center justify-between p-2">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-accent-soft flex items-center justify-center text-sm font-semibold text-accent">
          {initials}
        </div>
        <div>
          <p className="text-sm font-medium text-ink">{name}</p>
          <p className="text-xs text-muted">{email}</p>
        </div>
      </div>
      <button
        onClick={onView}
        className="text-sm text-muted flex items-center gap-1 hover:text-accent cursor-pointer"
      >
        <Eye className="w-4 h-4" />
        View
      </button>
    </div>
  );
}
