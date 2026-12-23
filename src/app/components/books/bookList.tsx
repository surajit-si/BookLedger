"use client";

import { MoreVertical, Pencil, Trash2, RotateCcw, Loader2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/app/hooks/useToast";
import type { BookItem } from "./types";

//? fixed position so the menu never gets clipped by the table's overflow-x container
type OpenMenu = { id: number; top: number; left: number } | null;

export default function BookList({
  books,
  onEdit,
  onRemove,
  onRefresh,
  isRefreshing = false,
}: {
  books: BookItem[];
  onEdit: (book: BookItem) => void;
  onRemove: (book: BookItem) => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}) {
  const [open, setOpen] = useState<OpenMenu>(null);

  const toggleMenu = (e: React.MouseEvent<HTMLButtonElement>, id: number) => {
    e.stopPropagation();
    if (open?.id === id) {
      setOpen(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    setOpen({ id, top: rect.bottom + 4, left: rect.right });
  };

  const close = () => setOpen(null);

  const { show: showToast } = useToast();

  const activeBook = open ? books.find((b) => b.id === open.id) : undefined;

  return (
    <div className="bg-surface p-6 rounded-xl border border-border shadow-outer">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-ink">
          Catalog ({books.length})
        </h3>
        {onRefresh && (
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="flex items-center justify-center w-9 h-9 rounded-lg border border-border bg-surface text-ink hover:border-accent hover:text-accent transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            aria-label="Refresh catalog"
          >
            {isRefreshing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RotateCcw className="w-4 h-4" />
            )}
          </button>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-muted">
              <th className="py-2.5 pr-4 font-medium">Title</th>
              <th className="py-2.5 pr-4 font-medium">Author</th>
              <th className="py-2.5 pr-4 font-medium">Publisher</th>
              <th className="py-2.5 pr-4 font-medium">Category</th>
              <th className="py-2.5 pr-4 font-medium">Quantity</th>
              <th className="py-2.5 pr-4 font-medium">ISBN</th>
              <th className="py-2.5 w-10" aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {books.map((book) => (
              <tr
                key={book.id}
                className="border-b border-border-light last:border-0 hover:bg-canvas transition-colors"
              >
                <td className="py-3 pr-4 font-medium text-ink">
                  {book.title}
                </td>
                <td className="py-3 pr-4 text-ink">{book.author}</td>
                <td className="py-3 pr-4 text-muted">
                  {book.publisher ?? "—"}
                </td>
                <td className="py-3 pr-4 text-muted">
                  {book.category ?? "—"}
                </td>
                <td className="py-3 pr-4 text-ink">{book.quantity}</td>
                <td className="py-3 pr-4 text-muted">{book.isbn ?? "—"}</td>
                <td className="py-3 text-right">
                  <button
                    onClick={(e) => toggleMenu(e, book.id)}
                    className="p-1.5 rounded text-muted hover:text-ink hover:bg-canvas transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    aria-label={`Actions for ${book.title}`}
                    aria-haspopup="menu"
                    aria-expanded={open?.id === book.id}
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/*? click-away backdrop + the menu itself; both stay outside the table so nothing clips */}
      {open && activeBook && (
        <>
          <div className="fixed inset-0 z-40" onClick={close} />
          <div
            className="fixed z-50 w-44 bg-surface border border-border rounded-lg shadow-outer py-1.5"
            style={{
              top: open.top,
              left: open.left,
              transform: "translateX(-100%)",
            }}
            role="menu"
            aria-label={`Actions for ${activeBook.title}`}
          >
            <button
              role="menuitem"
              onClick={() => {
                close();
                onEdit(activeBook);
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-ink hover:bg-canvas transition-colors cursor-pointer"
            >
              <Pencil className="w-4 h-4 text-muted" />
              Edit book
            </button>
            <button
              role="menuitem"
              onClick={() => {
                close();
                showToast({
                  title: "Delete this book?",
                  type: "danger",
                  duration: 0,
                  children: "This action cannot be undone.",
                  actions: [
                    {
                      label: "Cancel",
                      variant: "secondary",
                      onClick: (dismiss) => dismiss(),
                    },
                    {
                      label: "Delete",
                      variant: "danger",
                      onClick: (dismiss) => {
                        dismiss();
                        onRemove(activeBook);
                      },
                    },
                  ],
                });
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-danger hover:bg-canvas transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Remove book
            </button>
          </div>
        </>
      )}
    </div>
  );
}
