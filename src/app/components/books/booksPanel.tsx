"use client";

import { Book, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { apiFetch } from "@/app/hooks/apiFetch";
import LoadingSpinner from "../LoadingSpinner";
import BookList from "./bookList";
import BookForm from "./bookForm";
import type { BookItem } from "./types";

const BOOKS_ENDPOINT = "/api/v1/books";
const GET_BOOKS_ENDPOINT = "/api/v1/get-books";
//? create-book route not built yet — point this at it when it lands
const CREATE_BOOK_ENDPOINT = "";

export default function BooksPanel() {
  const [books, setBooks] = useState<BookItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  //? silent: true keeps the current list visible while refetching in the background
  const loadBooks = async (silent = false) => {
    try {
      const res = await apiFetch(GET_BOOKS_ENDPOINT);
      if (!res.ok) throw new Error("Failed to load books");
      const data = await res.json();
      setBooks(data.data ?? []);
    } catch {
      if (!silent) setError("Couldn't load books");
    }
  };

  //? initial load: every state update lands after the first await, so the
  //? effect body itself stays synchronous
  useEffect(() => {
    const loadInitial = async () => {
      try {
        const res = await apiFetch(GET_BOOKS_ENDPOINT);
        if (!res.ok) throw new Error("Failed to load books");
        const data = await res.json();
        setBooks(data.data ?? []);
      } catch {
        setError("Couldn't load books");
      } finally {
        setIsLoading(false);
      }
    };
    void loadInitial();
  }, []);

  const buildBody = (data: Omit<BookItem, "id">) => {
    const fd = new FormData();
    fd.append("title", data.title);
    fd.append("author", data.author || "");
    if (data.authorId != null) {
      fd.append("authorId", String(data.authorId));
    }
    fd.append("publisher", data.publisher || "");
    if (data.publisherId != null) {
      fd.append("publisherId", String(data.publisherId));
    }
    fd.append("category", data.category || "");
    if (data.categoryId != null) {
      fd.append("categoryId", String(data.categoryId));
    }
    //? keep a legitimate 0 (matches the DB default); only a missing value
    //? falls back to 1
    fd.append("quantity", data.quantity != null ? String(data.quantity) : "1");
    fd.append("isbn", data.isbn || "");
    fd.append("language", data.language || "");
    fd.append("publicationYear", data.publicationYear || "");
    return fd;
  };

  const handleAdd = async (data: Omit<BookItem, "id">) => {
    setError(null);
    setSuccess(null);
    try {
      const res = await apiFetch(CREATE_BOOK_ENDPOINT, {
        method: "POST",
        body: buildBody(data),
      });
      if (!res.ok) throw new Error("Failed to add book");
      setSuccess("Book added.");
      setShowAddForm(false);
      await loadBooks(true);
    } catch {
      setError("Couldn't add the book");
    }
  };

  const buttonClasses = () =>
    `flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent border border-border bg-surface text-ink hover:border-accent hover:text-accent`;

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <header className="mb-6 border-b border-border border-border-light pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Book className="w-6 h-6 text-accent" />
            <h2 className="text-xl font-semibold text-ink">Books</h2>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowAddForm(true)}
              className={buttonClasses()}
              aria-label="Add book"
            >
              <Plus className="w-4 h-4" />
              Add book
            </button>
          </div>
        </div>
      </header>

      {/* Add form overlay — appears on top of the page */}
      {showAddForm && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowAddForm(false)}
        >
          <section
            className="bg-surface rounded-xl border border-border shadow-outer p-6 max-w-lg w-full max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <BookForm
              title="Add Book"
              mode="add"
              books={books}
              onDone={() => setShowAddForm(false)}
              onSubmit={handleAdd}
            />
          </section>
        </div>
      )}

      {/* Status banner */}
      {error && <p className="mb-4 text-sm text-danger">{error}</p>}
      {success && <p className="mb-4 text-sm text-success">{success}</p>}

      {/* Books list */}
      <div className="mt-6">
        {isLoading ? (
          <LoadingSpinner className="mt-12" />
        ) : books.length === 0 ? (
          <div className="bg-surface p-6 rounded-xl border border-border shadow-outer">
            <p className="text-sm text-muted mb-4">No books yet</p>
            <button
              onClick={() => setShowAddForm(true)}
              className="text-sm font-medium text-accent hover:underline cursor-pointer"
            >
              Add a book
            </button>
          </div>
        ) : (
          <BookList
            books={books}
            onEdit={() => {
              setError(
                "Edit book is available via the three-dot menu on each row.",
              );
            }}
            onRemove={() => {
              setError(
                "Remove book is available via the three-dot menu on each row.",
              );
            }}
          />
        )}
      </div>
    </div>
  );
}
