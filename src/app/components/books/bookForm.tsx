"use client";

import { Check, Loader2, X, Search, Plus } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import type { BookItem } from "./types";
import { apiFetch } from "@/app/hooks/apiFetch";
import LoadingSpinner from "../LoadingSpinner";
import { useToast } from "@/app/hooks/useToast";

type BookFormProps = {
  title: string;
  mode: "add" | "edit";
  books: BookItem[];
  selectedBookId?: number | null;
  onSelectedBookIdChange?: (id: number) => void;
  //? the book to prefill from in edit mode
  initialBook?: BookItem;
  onDone: () => void;
  onSubmit: (data: Omit<BookItem, "id">) => Promise<void>;
};

type Option = { id: number; name: string };

//? reusable searchable selector with inline create
function SearchableCreateSelector({
  label,
  selected,
  onSelect,
  loadOptions,
  createOption,
}: {
  label: string;
  selected: Option | null;
  onSelect: (item: Option | null) => void;
  loadOptions?: () => Promise<Option[]>;
  createOption?: (name: string, items: Option[]) => Promise<Option | null>;
}) {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<Option[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const didFetch = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  //? close dropdown when clicking anywhere outside this component
  useEffect(() => {
    const onOutsideClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutsideClick);
    return () => document.removeEventListener("mousedown", onOutsideClick);
  }, []);

  //? reflect a pre-selected option (edit mode) into the input so its name shows
  const selectedId = selected?.id ?? null;
  useEffect(() => {
    if (selectedId && selected) setQuery(selected.name);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  const filtered = items.filter((i) =>
    i.name.toLowerCase().includes(query.toLowerCase()),
  );

  const handleItemClick = (item: Option) => {
    setQuery(item.name);
    setIsOpen(false);
    onSelect(item);
  };

  //? locally adopt the typed text as the selection (legacy path) or create via API
  const handleCreate = async () => {
    const name = query.trim();
    if (!name || creating) return;
    setCreateError(null);
    if (createOption) {
      setCreating(true);
      try {
        const option = await createOption(name, items);
        if (option) {
          setItems((prev) =>
            prev.some((i) => i.name.toLowerCase() === option.name.toLowerCase())
              ? prev
              : [...prev, option],
          );
          setQuery(option.name);
          setIsOpen(false);
          onSelect(option);
          return;
        }
        setCreateError("Couldn't add that — pick it from the list");
      } catch {
        setCreateError("Couldn't add that — try again");
      } finally {
        setCreating(false);
      }
      return;
    }
    //? legacy local-only path (Publisher / Category today)
    setItems((prev) => [...prev, { id: 0, name }]);
    setQuery(name);
    setIsOpen(false);
    onSelect({ id: 0, name });
  };

  //? load (or re-load) the full option list; merge in without clobbering typed-in entries
  const runLoad = () => {
    if (!loadOptions || loading) return;
    setLoading(true);
    loadOptions()
      .then((fetched) => {
        setItems((prev) => {
          const names = new Set(prev.map((i) => i.name.toLowerCase()));
          return [
            ...prev,
            ...fetched.filter((f) => !names.has(f.name.toLowerCase())),
          ];
        });
      })
      .catch(() => {
        //? network/auth failure: leave whatever is in the list; the empty-state message covers it
      })
      .finally(() => setLoading(false));
  };

  //? first input focus: load once
  const handleFocus = () => {
    setIsOpen(true);
    if (!didFetch.current) {
      didFetch.current = true;
      runLoad();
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
            onFocus={handleFocus}
            placeholder={`Search or type ${label}…`}
            className="flex-1 py-2.5 px-3 border border-border rounded-l-lg text-sm bg-surface placeholder:text-muted outline-none focus:border-accent focus:ring-1 focus:ring-accent"
          />
          {loading ? (
            <div
              className="flex items-center justify-center px-3 py-2.5 border-l-0 border border-border rounded-r-lg bg-surface text-muted"
              aria-label="Loading options"
            >
              <Loader2 className="w-4 h-4 animate-spin" />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                runLoad();
                setIsOpen(true);
              }}
              className="px-3 py-2.5 border-l-0 border border-border rounded-r-lg bg-surface text-accent hover:bg-accent/50 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Toggle search"
            >
              <Search className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={handleCreate}
            disabled={!query.trim() || creating || loading}
            className="px-3 py-2.5 border border-border rounded-lg bg-accent text-white text-xs font-medium hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none"
          >
            {creating ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Plus className="w-3 h-3" />
            )}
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
          ></button>
        )}
        {isOpen && (
          <div className="absolute z-10 w-full mt-1 bg-surface border border-border rounded-lg shadow-md max-h-64 overflow-y-auto">
            {loading && filtered.length === 0 ? (
              <div className="py-1.5">
                <LoadingSpinner size={12} compact />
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
      {createError && <p className="text-sm text-danger">{createError}</p>}
    </div>
  );
}

export default function BookForm({
  title,
  mode,
  books,
  selectedBookId,
  onSelectedBookIdChange,
  initialBook,
  onDone,
  onSubmit,
}: BookFormProps) {
  const isEditMode = mode === "edit";
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { show: showToast } = useToast();
  //? in edit mode, the text fields start from the book being edited
  const [form, setForm] = useState<{
    title: string;
    quantity: string;
    isbn: string;
    language: string;
  }>({
    title: initialBook?.title ?? "",
    //? default 0 to match the DB default for Book.quantity
    quantity: String(initialBook?.quantity ?? 0),
    isbn: initialBook?.isbn ?? "",
    language: initialBook?.language ?? "",
  });
  const [selectedAuthor, setSelectedAuthor] = useState<Option | null>(null);
  const [selectedPublisher, setSelectedPublisher] = useState<Option | null>(
    null,
  );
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
      });
      setSelectedAuthor(null);
      setSelectedPublisher(null);
      setSelectedCategory(null);
    }
  };

  const loadAuthors = async (): Promise<Option[]> => {
    const res = await apiFetch("/api/v1/get-authors");
    if (!res.ok) throw new Error(`get-authors ${res.status}`);
    const body = (await res.json()) as { statusCode: number; data: Option[] };
    return body.data;
  };

  const createAuthor = async (
    name: string,
    items: Option[],
  ): Promise<Option | null> => {
    const matchIn = (list: Option[]) =>
      list.find((i) => i.name.toLowerCase() === name.toLowerCase()) ?? null;
    const fd = new FormData();
    fd.append("name", name);
    const res = await apiFetch("/api/v1/create-auther", {
      method: "POST",
      body: fd,
    });
    if (res.ok) {
      const body = (await res.json()) as { data: { author: Option } };
      //? the route's exists-check is exact-match, so a case-different name
      //? creates a duplicate row → prefer the stored entry when one matches
      return matchIn(items) ?? body.data.author;
    }
    if (res.status === 400) {
      //? name already exists → select the stored entry (case-insensitive match)
      const existing = matchIn(items);
      if (existing) return existing;
      //? in-memory list may be empty (initial fetch failed) → re-fetch and match
      const fetched = await loadAuthors().catch(() => [] as Option[]);
      return matchIn(fetched);
    }
    throw new Error(`create-auther ${res.status}`);
  };

  const loadPublishers = async (): Promise<Option[]> => {
    const res = await apiFetch("/api/v1/get-publishers");
    if (!res.ok) throw new Error(`get-publishers ${res.status}`);
    const body = (await res.json()) as { statusCode: number; data: Option[] };
    return body.data;
  };

  const createPublisher = async (
    name: string,
    items: Option[],
  ): Promise<Option | null> => {
    const matchIn = (list: Option[]) =>
      list.find((i) => i.name.toLowerCase() === name.toLowerCase()) ?? null;
    const fd = new FormData();
    fd.append("name", name);
    const res = await apiFetch("/api/v1/create-publisher", {
      method: "POST",
      body: fd,
    });
    if (res.ok) {
      const body = (await res.json()) as { data: { publisher: Option } };
      //? the route's exists-check is exact-match, so a case-different name
      //? creates a duplicate row → prefer the stored entry when one matches
      return matchIn(items) ?? body.data.publisher;
    }
    if (res.status === 400) {
      //? name already exists → select the stored entry (case-insensitive match)
      const existing = matchIn(items);
      if (existing) return existing;
      //? in-memory list may be empty (initial fetch failed) → re-fetch and match
      const fetched = await loadPublishers().catch(() => [] as Option[]);
      return matchIn(fetched);
    }
    throw new Error(`create-publisher ${res.status}`);
  };

  const loadCategories = async (): Promise<Option[]> => {
    const res = await apiFetch("/api/v1/get-categories");
    if (!res.ok) throw new Error(`get-categories ${res.status}`);
    const body = (await res.json()) as { statusCode: number; data: Option[] };
    return body.data;
  };

  const createCategory = async (
    name: string,
    items: Option[],
  ): Promise<Option | null> => {
    const matchIn = (list: Option[]) =>
      list.find((i) => i.name.toLowerCase() === name.toLowerCase()) ?? null;
    const fd = new FormData();
    fd.append("name", name);
    const res = await apiFetch("/api/v1/create-category", {
      method: "POST",
      body: fd,
    });
    if (res.ok) {
      const body = (await res.json()) as { data: { category: Option } };
      //? the route's exists-check is exact-match, so a case-different name
      //? creates a duplicate row → prefer the stored entry when one matches
      return matchIn(items) ?? body.data.category;
    }
    if (res.status === 400) {
      //? name already exists → select the stored entry (case-insensitive match)
      const existing = matchIn(items);
      if (existing) return existing;
      //? in-memory list may be empty (initial fetch failed) → re-fetch and match
      const fetched = await loadCategories().catch(() => [] as Option[]);
      return matchIn(fetched);
    }
    throw new Error(`create-category ${res.status}`);
  };

  //? edit mode: preselect author/publisher/category by id, fetching the option
  //? lists once so the stored names show in the boxes
  useEffect(() => {
    if (!initialBook) return;
    let cancelled = false;
    const pick = (list: Option[], id?: number) =>
      list.find((o) => o.id === id) ?? null;
    void (async () => {
      const [authors, publishers, categories] = await Promise.all([
        loadAuthors().catch(() => [] as Option[]),
        loadPublishers().catch(() => [] as Option[]),
        loadCategories().catch(() => [] as Option[]),
      ]);
      if (cancelled) return;
      setSelectedAuthor(pick(authors, initialBook.authorId));
      setSelectedPublisher(pick(publishers, initialBook.publisherId));
      setSelectedCategory(pick(categories, initialBook.categoryId));
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialBook]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    //? required: title (and the DB's NOT NULL author)
    if (!form.title.trim()) {
      showToast({
        title: "Title is required",
        type: "danger",
        duration: 3000,
        children: <p>Enter a book title before adding.</p>,
      });
      return;
    }

    if (!selectedAuthor) {
      showToast({
        title: "Author is required",
        type: "danger",
        duration: 3000,
        children: <p>Pick an author (or add one) before adding.</p>,
      });
      return;
    }

    setIsSubmitting(true);
    try {
      //? send ids only — the DB stores author_id / publisher_id / category_id,
      //? not names. author_id is NOT NULL, so a selected author is required.
      const data: Omit<BookItem, "id"> = {
        title: form.title.trim(),
        authorId: selectedAuthor?.id ?? 0,
        publisherId: selectedPublisher?.id ?? undefined,
        categoryId: selectedCategory?.id ?? undefined,
        //? fall back to 0 to match the DB default, not 1
        quantity: Number(form.quantity) || 0,
        isbn: form.isbn.trim() || undefined,
        language: form.language || undefined,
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
              onChange={(e) => setForm((f) => ({ ...f, isbn: e.target.value }))}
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

          {/* Author */}
          <SearchableCreateSelector
            label="Author"
            selected={selectedAuthor}
            onSelect={setSelectedAuthor}
            loadOptions={loadAuthors}
            createOption={createAuthor}
          />

          {/* Publisher */}
          <SearchableCreateSelector
            label="Publisher"
            selected={selectedPublisher}
            onSelect={setSelectedPublisher}
            loadOptions={loadPublishers}
            createOption={createPublisher}
          />

          {/* Category */}
          <SearchableCreateSelector
            label="Category"
            selected={selectedCategory}
            onSelect={setSelectedCategory}
            loadOptions={loadCategories}
            createOption={createCategory}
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
