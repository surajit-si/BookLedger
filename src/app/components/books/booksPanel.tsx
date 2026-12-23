"use client";

import { Book, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { apiFetch } from "@/app/hooks/apiFetch";
import LoadingSpinner from "../LoadingSpinner";
import BookList from "./bookList";
import BookForm from "./bookForm";
import type { BookItem } from "./types";
import { useToast } from "@/app/hooks/useToast";

const BOOKS_ENDPOINT = "/api/v1/books";
const GET_BOOKS_ENDPOINT = "/api/v1/get-books";
const CREATE_BOOK_ENDPOINT = "/api/v1/create-book";
const EDIT_BOOK_ENDPOINT = "/api/v1/edit-book";

//? get-books returns raw Prisma rows (snake_case ids, no name strings); map a
//? row to the camelCase BookItem the form and list expect. Tolerates either
//? shape so it keeps working if the route later returns camelCase too.
type RawBook = {
  [k: string]: unknown;
};
const normalizeBook = (row: RawBook): BookItem => {
  //? nested relations (from .include()) come as objects with .name
  //? older shape / flat responses may have author/publisher/category as strings
  const authorName =
    row.author != null && typeof row.author === "object" && "name" in row.author
      ? String((row.author as { name: string }).name)
      : row.author != null
        ? String(row.author)
        : undefined;
  const publisherName =
    row.publisher != null && typeof row.publisher === "object" && "name" in row.publisher
      ? String((row.publisher as { name: string }).name)
      : row.publisher != null
        ? String(row.publisher)
        : undefined;
  const categoryName =
    row.category != null && typeof row.category === "object" && "name" in row.category
      ? String((row.category as { name: string }).name)
      : row.category != null
        ? String(row.category)
        : undefined;

  return {
    id: Number(row.id),
    title: String(row.title ?? ""),
    quantity: Number(row.quantity ?? 0),
    authorId: row.authorId != null ? Number(row.authorId) : row.author_id != null ? Number(row.author_id) : undefined,
    publisherId: row.publisherId != null ? Number(row.publisherId) : row.publisher_id != null ? Number(row.publisher_id) : undefined,
    categoryId: row.categoryId != null ? Number(row.categoryId) : row.category_id != null ? Number(row.category_id) : undefined,
    isbn: row.isbn != null ? String(row.isbn) : undefined,
    language: row.language != null ? String(row.language) : undefined,
    publicationYear:
      row.publicationYear != null
        ? String(row.publicationYear)
        : row.publication_year != null
          ? String(row.publication_year)
          : undefined,
    author: authorName,
    publisher: publisherName,
    category: categoryName,
  };
};

export default function BooksPanel() {
  const [books, setBooks] = useState<BookItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { show: showToast } = useToast();
  const [showAddForm, setShowAddForm] = useState(false);
  //? the book currently being edited; null = no edit form open
  const [editingBook, setEditingBook] = useState<BookItem | null>(null);
  //? refresh button loading state (for catalog)
  const [isRefreshing, setIsRefreshing] = useState(false);

  //? silent: true keeps the current list visible while refetching in the background
  const loadBooks = async (silent = false) => {
    try {
      const res = await apiFetch(GET_BOOKS_ENDPOINT);
      if (!res.ok) throw new Error("Failed to load books");
      const data = await res.json();
      setBooks((data.data ?? []).map(normalizeBook));
    } catch {
      if (!silent) {
        showToast({
          title: "Failed to load books",
          type: "danger",
          duration: 3000,
          children: <p>Please try again later.</p>,
        });
      }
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
        setBooks((data.data ?? []).map(normalizeBook));
      } catch {
        showToast({
          title: "Failed to load books",
          type: "danger",
          duration: 3000,
          children: <p>Please try again later.</p>,
        });
      } finally {
        setIsLoading(false);
      }
    };
    void loadInitial();
  }, [showToast]);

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
    try {
      const res = await apiFetch(CREATE_BOOK_ENDPOINT, {
        method: "POST",
        body: buildBody(data),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Failed to add book");
      }
      showToast({
        title: "Book added",
        type: "success",
        duration: 3000,
        children: <p>The book was created successfully.</p>,
      });
      setShowAddForm(false);
      await loadBooks(true);
    } catch (e) {
      showToast({
        title: "Couldn't add the book",
        type: "danger",
        duration: 3000,
        children: <p>{e instanceof Error ? e.message : "Please try again."}</p>,
      });
    }
  };

  const handleEdit = async (data: Omit<BookItem, "id">, bookId: number) => {
    try {
      const fd = buildBody(data);
      fd.append("bookId", String(bookId));
      const res = await apiFetch(EDIT_BOOK_ENDPOINT, {
        method: "PATCH",
        body: fd,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Failed to update book");
      }
      showToast({
        title: "Book updated",
        type: "success",
        duration: 3000,
        children: <p>The book was saved successfully.</p>,
      });
      setEditingBook(null);
      await loadBooks(true);
    } catch (e) {
      showToast({
        title: "Couldn't update the book",
        type: "danger",
        duration: 3000,
        children: <p>{e instanceof Error ? e.message : "Please try again."}</p>,
      });
    }
  };

  const handleRemove = async (book: BookItem) => {
    try {
      const fd = new FormData();
      fd.append("bookId", String(book.id));
      const res = await apiFetch("/api/v1/remove-book", {
        method: "DELETE",
        body: fd,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Failed to remove book");
      }
      showToast({
        title: "Book removed",
        type: "success",
        duration: 3000,
        children: <p>The book was deleted successfully.</p>,
      });
      await loadBooks(true);
    } catch (e) {
      showToast({
        title: "Couldn't remove the book",
        type: "danger",
        duration: 3000,
        children: <p>{e instanceof Error ? e.message : "Please try again."}</p>,
      });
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

      {/* Edit form overlay — pre-filled with the book from the clicked row */}
      {editingBook && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setEditingBook(null)}
        >
          <section
            className="bg-surface rounded-xl border border-border shadow-outer p-6 max-w-lg w-full max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <BookForm
              title="Edit Book"
              mode="edit"
              books={books}
              selectedBookId={editingBook.id}
              initialBook={editingBook}
              onDone={() => setEditingBook(null)}
              onSubmit={(data) => handleEdit(data, editingBook.id)}
            />
          </section>
        </div>
      )}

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
            onEdit={(book) => setEditingBook(book)}
            onRemove={handleRemove}
            onRefresh={async () => {
              setIsRefreshing(true);
              await loadBooks(true);
              setIsRefreshing(false);
            }}
            isRefreshing={isRefreshing}
          />
        )}
      </div>
    </div>
  );
}
