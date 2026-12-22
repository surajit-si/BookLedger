import { NextResponse } from "next/server";
import ApiError from "@/utils/ApiError";
import { db } from "@/prisma/db";
import verifyUser from "@/utils/verifyUser";
import ApiResponse from "@/utils/ApiResponse";

export async function GET(req: Request) {
  try {
    //? verify the user is logged in (any role may read books)
    const res = await verifyUser();
    if (res.success === false) {
      return NextResponse.json(new ApiError(res.status, res.reason), {
        status: res.status,
      });
    }

    //? look up the names for the id fields on the book rows
    const [authors, publishers, categories] = await Promise.all([
      db.orm.public.Author.all(),
      db.orm.public.Publisher.all(),
      db.orm.public.Category.all(),
    ]);

    const authorNames = new Map(
      authors.map((a) => [a.id, a.name] as const),
    );
    const publisherNames = new Map(
      publishers.map((p) => [p.id, p.name] as const),
    );
    const categoryNames = new Map(
      categories.map((c) => [c.id, c.name] as const),
    );

    //? fetch all books, ordered by title for a stable list
    const books = await db.orm.public.Book.orderBy((i) =>
      i.title.asc(),
    ).all();

    //? resolve ids to names; optional fields are omitted when null
    const mappedBooks = books.map((b) => {
      const book = {
        id: b.id,
        title: b.title,
        author: authorNames.get(b.author_id) ?? "",
        quantity: b.quantity,
        isbn: b.isbn ?? undefined,
        language: b.language ?? undefined,
        publicationYear: b.publication_year ?? undefined,
      };
      const authorId = b.author_id != null ? b.author_id : undefined;
      const publisherId = b.publisher_id != null ? b.publisher_id : undefined;
      const categoryId = b.category_id != null ? b.category_id : undefined;
      return {
        ...book,
        ...(authorId != null ? { authorId } : {}),
        publisher: b.publisher_id != null
          ? (publisherNames.get(b.publisher_id) ?? "")
          : "",
        ...(publisherId != null ? { publisherId } : {}),
        category: b.category_id != null
          ? (categoryNames.get(b.category_id) ?? "")
          : "",
        ...(categoryId != null ? { categoryId } : {}),
      };
    });

    //? respond
    return NextResponse.json(new ApiResponse(200, mappedBooks), {
      status: 200,
    });
  } catch (error) {
    console.error("Get books error:", error);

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
