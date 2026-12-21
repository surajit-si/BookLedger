"use client";

import { Check, Loader2, X, Search, Plus } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { apiFetch } from "@/app/hooks/apiFetch";
import type { BookItem } from "./types";

type BookFormProps = {
  title: string;
  mode: "add" | "edit";
  books: BookItem[];
  selectedBookId?: number | null;
  onSelectedBookIdChange?: (id: number) => void;
  onDone: () => void;
  onSubmit: (data: Omit<BookItem, "id">) => Promise<void>;
};

type Option = { id: number; name: string };

//? parse a list response that may be [...] or { data: [...] }
async function fetchList(url: string): Promise<Option[]> {
  const res = await apiFetch(url);
  if (!res.ok) return [];
  const json = await res.json();
  const arr = Array.isArray(json) ? json : (json.data || []);
  return arr.map((item: any) => ({ id: item.id, name: item.name }));
}

//? parse a create response that may be {id, name} or { data: {id, name} }
async function createItem(url: string, name: string): Promise<Option> {
  const fd = new FormData();
  fd.append("name", name);
  const res = await apiFetch(url, { method: "POST", body: fd });
  if (!res.ok) throw new Error("Failed to create");
  const json = await res.json();
  const item = Array.isArray(json) ? json[0] : json.data || json;
  return { id: item.id, name: item.name || name };
}

//? reusable searchable selector with inline create
function SearchableCreateSelector({
  label,
  resource,
  selected,
  onSelect,
}: {
  label: string;
  resource: "authors" | "publishers" | "categories";
  selected: Option | null;
  onSelect: (item: Option | null) => void;
}) {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<Option[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [fetchError, setFetchError] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const url = `/api/v1/${resource}`;

  //? fetch list when dropdown opens
  useEffect(() => {
    if (!isOpen) return;
    setFetchError(false);
    fetchList(url)
      .then(setItems)
      .catch(() => setFetchError(true));
  }, [isOpen, url]);

  //? close dropdown when clicking anywhere outside this component
  useEffect(() => {
    const onOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutsideClick);
    return () => document.removeEventListener("mousedown", onOutsideClick);
  }, []);

  const filtered = items.filter((i) =>
    i.name.toLowerCase().includes(query.toLowerCase())
  );

  const handleItemClick = (item: Option) => {
    setQuery(item.name);
    setIsOpen(false);
    onSelect(item);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setCreating(true);
    try {
      const created = await createItem(url, query.trim());
      setItems((prev) => [...prev, created]);
      setQuery(created.name);
      setIsOpen(false);
      onSelect(created);
    } catch {
      // backend route may not exist yet; silent fail
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-2" ref={containerRef}>
      <label className="block text-sm font-medium text-ink">{label}</label>
      <div className="relative">
        <div className="flex gap-1">
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            placeholder={`Search or type ${label}…`}
            className="flex-1 py-2.5 px-3 border border-border rounded-l-lg text-sm bg-surface placeholder:text-muted outline-none focus:border-accent focus:ring-1 focus:ring-accent"
          />
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            disabled={fetchError}
            className="px-3 py-2.5 border-l-0 border border-border rounded-r-lg bg-surface text-accent hover:bg-accent/50 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Toggle search"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleCreate}
            disabled={creating || !query.trim()}
            className="px-3 py-2.5 border border-border rounded-lg bg-accent text-white text-xs font-medium hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none"
          >
            {creating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3" />}
          </button>
        </div>
        {selected && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setIsOpen(false);
              onSelect(null);
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-danger hover:text-danger/80"
            aria-label="Clear selection"
          >
            ×
          </button>
        )}
        {isOpen && (
          <div className="absolute z-10 w-full mt-1 bg-surface border border-border rounded-lg shadow-md max-h-64 overflow-y-auto">
            {fetchError ? (
              <div className="px-3 py-2 text-sm text-danger">
                Could not load {label.toLowerCase()}s
              </div>
            ) : filtered.length === 0 ? (
              <div className="px-3 py-2 text-sm text-muted">
                No matches — type above and click + to add
              </div>
            ) : (
              <ul>
                {filtered.map((item) => (
                  <li
                    key={item.id}
                    onClick={() => handleItemClick(item)}
                    className="px-3 py-2 text-sm text-ink hover:bg-accent/10 cursor-pointer"
                  >
                    {item.name}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function BookForm({
  title,
  mode,
  books,
  selectedBookId,
  onSelectedBookIdChange,
  onDone,
  onSubmit,
}: BookFormProps) {
  const isEditMode = mode === "edit";
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState<{
    title: string;
    quantity: string;
    isbn: string;
    language: string;
    publicationYear: string;
  }>({
    title: "",
    quantity: "1",
    isbn: "",
    language: "",
    publicationYear: "",
  });
  const [selectedAuthor, setSelectedAuthor] = useState<Option | null>(null);
  const [selectedPublisher, setSelectedPublisher] = useState<Option | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<Option | null>(null);

  const selectedBook = books.find((b) => b.id === selectedBookId);

  const loadBook = (id: number) => {
    onSelectedBookIdChange?.(id);
    const book = books.find((b) => b.id === id);
    if (book) {
      setForm({
        title: book.title,
        quantity: String(book.quantity),
        isbn: book.isbn ?? "",
        language: book.language ?? "",
        publicationYear: book.publicationYear ?? "",
      });
      setSelectedAuthor(null);
      setSelectedPublisher(null);
      setSelectedCategory(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!form.title.trim()) {
      setFormError("Title is required");
      return;
    }

    setIsSubmitting(true);
    try {
      const data: Omit<BookItem, "id"> = {
        title: form.title.trim(),
        author: selectedAuthor?.name || "",
        publisher: selectedPublisher?.name || "",
        category: selectedCategory?.name || "",
        quantity: Number(form.quantity) || 1,
        isbn: form.isbn.trim() || undefined,
        language: form.language || undefined,
        publicationYear: form.publicationYear.trim() || undefined,
      };

      await onSubmit(data);
    } catch {
      // handled by caller/toast
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClasses =
    "w-full py-2.5 px-3 border border-border rounded-lg text-sm bg-surface placeholder:text-muted outline-none focus:border-accent focus:ring-1 focus:ring-accent";

  return (
    <section className="bg-surface p-6 rounded-xl border border-border shadow-outer">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-semibold text-ink">{title}</h3>
        <button
          onClick={onDone}
          className="w-7 h-7 rounded-full border border-border flex items-center justify-center text-muted hover:text-ink transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {formError && (
        <p className="mb-4 text-sm text-danger">{formError}</p>
      )}

      {!isEditMode || selectedBook ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-ink mb-1">
              Title *
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) =>
                setForm((f) => ({ ...f, title: e.target.value }))
              }
              placeholder="Book title"
              className={inputClasses}
            />
          </div>

          {/* Quantity */}
          <div>
            <label className="block text-sm font-medium text-ink mb-1">
              Quantity
            </label>
            <input
              type="number"
              min="0"
              value={form.quantity}
              onChange={(e) =>
                setForm((f) => ({ ...f, quantity: e.target.value }))
              }
              placeholder="1"
              className={inputClasses}
            />
          </div>

          {/* ISBN */}
          <div>
            <label className="block text-sm font-medium text-ink mb-1">
              ISBN
            </label>
            <input
              type="text"
              value={form.isbn}
              onChange={(e) =>
                setForm((f) => ({ ...f, isbn: e.target.value }))
              }
              placeholder="ISBN (optional)"
              className={inputClasses}
            />
          </div>

          {/* Language — select only, English or Bengali */}
          <div>
            <label className="block text-sm font-medium text-ink mb-1">
              Language
            </label>
            <select
              value={form.language}
              onChange={(e) =>
                setForm((f) => ({ ...f, language: e.target.value }))
              }
              className={inputClasses}
            >
              <option value="">Select language</option>
              <option value="English">English</option>
              <option value="Bengali">Bengali</option>
            </select>
          </div>

          {/* Publishing Year */}
          <div>
            <label className="block text-sm font-medium text-ink mb-1">
              Publication Year
            </label>
            <input
              type="number"
              value={form.publicationYear}
              onChange={(e) =>
                setForm((f) => ({ ...f, publicationYear: e.target.value }))
              }
              placeholder="Year (optional)"
              className={inputClasses}
            />
          </div>

          {/* Author */}
          <SearchableCreateSelector
            label="Author"
            resource="authors"
            selected={selectedAuthor}
            onSelect={setSelectedAuthor}
          />

          {/* Publisher */}
          <SearchableCreateSelector
            label="Publisher"
            resource="publishers"
            selected={selectedPublisher}
            onSelect={setSelectedPublisher}
          />

          {/* Category */}
          <SearchableCreateSelector
            label="Category"
            resource="categories"
            selected={selectedCategory}
            onSelect={setSelectedCategory}
          />

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-5 py-2.5 bg-accent text-white rounded-lg text-sm font-medium hover:bg-accent/90 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving…
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  {isEditMode ? "Save changes" : "Add book"}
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
        </form>
      ) : (
        <p className="text-sm text-muted">Select a book to edit.</p>
      )}
    </section>
  );
}