import { NextResponse } from "next/server";
import ApiError from "@/utils/ApiError";
import { db } from "@/prisma/db";
import verifyUser from "@/utils/verifyUser";
import ApiResponse from "@/utils/ApiResponse";

export async function PATCH(req: Request) {
  try {
    const formData = await req.formData();
    const has = (k: string) => formData.has(k);
    const str = (k: string) => (formData.get(k) as string | null)?.trim() ?? "";

    //? which book to edit
    const bookId = Number(str("bookId"));
    if (!bookId || bookId <= 0) throw new ApiError(400, "Book ID is required");

    //? verify the user is logged in and has STAFF or ADMIN role
    const res = await verifyUser();
    if (res.success === false)
      return NextResponse.json(new ApiError(res.status, res.reason), {
        status: res.status,
      });

    if (res.user.role !== "STAFF" && res.user.role !== "ADMIN")
      throw new ApiError(403, "You do not have permission to edit books");

    //? build the update from only the fields the requester sent. Omitted keys
    //? are left untouched; a sent empty string clears a nullable field.
    const update: Record<string, unknown> = {};

    if (has("title")) {
      const t = str("title");
      if (!t) throw new ApiError(400, "Book title cannot be empty");
      update.title = t;
    }

    //? author_id is NOT NULL: empty/absent leaves it, a value must be a real id
    if (str("authorId")) {
      const v = Number(str("authorId"));
      if (!Number.isInteger(v) || v <= 0)
        throw new ApiError(400, "Invalid author ID");
      update.author_id = v;
    }

    //? nullable FKs: "" clears, otherwise a positive id is required
    const nullableFk = (field: string, col: string, label: string) => {
      if (!has(field)) return;
      const raw = str(field);
      if (raw === "") {
        update[col] = null;
        return;
      }
      const v = Number(raw);
      if (!Number.isInteger(v) || v <= 0)
        throw new ApiError(400, `Invalid ${label} ID`);
      update[col] = v;
    };
    nullableFk("publisherId", "publisher_id", "publisher");
    nullableFk("categoryId", "category_id", "category");

    if (str("quantity")) {
      const v = Number(str("quantity"));
      if (Number.isNaN(v) || v < 0)
        throw new ApiError(400, "Quantity must be zero or more");
      update.quantity = v;
    }

    if (has("isbn")) update.isbn = str("isbn") || null;
    if (has("language")) update.language = str("language") || null;

    if (str("publicationYear")) {
      const v = Number(str("publicationYear"));
      if (!Number.isInteger(v))
        throw new ApiError(400, "Publication year must be a whole number");
      if (v > new Date().getFullYear())
        throw new ApiError(
          400,
          "Publication year cannot be greater than the current year",
        );
      update.publication_year = v;
    }

    if (Object.keys(update).length === 0)
      throw new ApiError(400, "No fields to update");

    //? referenced entities must exist, else the DB throws → 500
    const requireExists = async <M>(
      id: number | null | undefined,
      model: { where: (q: { id: number }) => { first: () => Promise<M | null> } },
      label: string,
    ) => {
      if (id == null) return;
      const found = await model.where({ id }).first();
      if (!found) throw new ApiError(400, `${label} not found`);
    };
    await requireExists(update.author_id as number | null, db.orm.public.Author, "Author");
    await requireExists(update.publisher_id as number | null, db.orm.public.Publisher, "Publisher");
    await requireExists(update.category_id as number | null, db.orm.public.Category, "Category");

    //? the single fetch: the book itself
    const book = await db.orm.public.Book.where({ id: bookId }).first();
    if (!book) throw new ApiError(404, "Book not found");

    //? apply only the provided fields
    await db.orm.public.Book.where({ id: bookId }).update(update);

    //? respond
    return NextResponse.json(
      new ApiResponse(200, {
        message: "Book updated successfully",
        book: { id: bookId, title: (update.title as string) ?? book.title },
      }),
      { status: 200 },
    );
  } catch (error) {
    console.error("Edit book error:", error);

    if (error instanceof ApiError) {
      return NextResponse.json(error, {
        status: error.statusCode || 500,
      });
    }

    return NextResponse.json(
      new ApiError(
        500,
        error instanceof Error ? error.message : "Internal Server Error",
      ),
      { status: 500 },
    );
  }
}
