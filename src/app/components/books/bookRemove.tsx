"use client";

import { Loader2, Trash2, X } from "lucide-react";
import { useState } from "react";
import type { BookItem } from "./types";

type BookRemoveProps = {
  books: BookItem[];
  onDone: () => void;
  onRemove: (id: number) => Promise<void>;
};

export default function BookRemove({
  books,
  onDone,
  onRemove,
}: BookRemoveProps) {
  const [selectedBookId, setSelectedBookId] = useState<number | "">("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedBook = books.find((b) => b.id === selectedBookId);

  const handleRemove = async () => {
    if (!selectedBook || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await onRemove(selectedBook.id);
    } catch {
      // handled by caller/toast
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="bg-surface p-6 rounded-xl border border-border shadow-outer">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-semibold text-ink">Remove Book</h3>
        <button
          onClick={onDone}
          className="w-7 h-7 rounded-full border border-border flex items-center justify-center text-muted hover:text-ink transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {books.length === 0 ? (
        <p className="text-sm text-muted">No books to remove</p>
      ) : (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-ink mb-2">
              Select book to remove
            </label>
            <select
              value={String(selectedBookId ?? "")}
              onChange={(e) => setSelectedBookId(Number(e.target.value))}
              className="w-full py-2.5 px-3 border border-border rounded-lg text-sm bg-surface placeholder:text-muted outline-none focus:border-danger focus:ring-1 focus:ring-danger"
            >
              <option value="">Choose a book…</option>
              {books.map((book) => (
                <option key={book.id} value={book.id}>
                  {book.title} — {book.author}
                </option>
              ))}
            </select>
          </div>

          {selectedBook && (
            <div className="p-4 border border-danger/30 rounded-lg text-sm">
              <p className="text-ink font-medium mb-1">
                {selectedBook.title} — {selectedBook.author}
              </p>
              <p className="text-muted">
                Quantity: {selectedBook.quantity}
                {selectedBook.publisher ? ` · ${selectedBook.publisher}` : ""}
                {selectedBook.category ? ` · ${selectedBook.category}` : ""}
              </p>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={handleRemove}
              disabled={!selectedBook || isSubmitting}
              className="flex items-center gap-2 px-5 py-2.5 bg-danger text-white rounded-lg text-sm font-medium hover:bg-danger/90 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Removing…
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4" />
                  Remove book
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onDone}
              className="px-5 py-2.5 border border-border rounded-lg text-sm font-medium text-ink hover:bg-canvas transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
