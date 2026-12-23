import { NextResponse } from "next/server";
import ApiError from "@/utils/ApiError";
import { db } from "@/prisma/db";
import verifyUser from "@/utils/verifyUser";
import ApiResponse from "@/utils/ApiResponse";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    //? required fields
    const title = (formData.get("title") as string | null)?.trim();
    const authorIdRaw = formData.get("authorId") as string | null;

    if (!title) {
      return NextResponse.json(
        new ApiError(400, "Book title is required"),
        { status: 400 },
      );
    }

    const authorId = Number(authorIdRaw);
    if (!authorIdRaw || Number.isNaN(authorId) || authorId <= 0) {
      return NextResponse.json(
        new ApiError(400, "Author is required"),
        { status: 400 },
      );
    }

    //? optional fields
    const publisherIdRaw = formData.get("publisherId") as string | null;
    const categoryIdRaw = formData.get("categoryId") as string | null;
    const quantityRaw = formData.get("quantity") as string | null;
    const isbn = (formData.get("isbn") as string | null)?.trim() || null;
    const language = (formData.get("language") as string | null)?.trim() || null;
    const publicationYearRaw = formData.get("publicationYear") as string | null;

    const publisherId = publisherIdRaw
      ? Number(publisherIdRaw)
      : null;
    const categoryId = categoryIdRaw
      ? Number(categoryIdRaw)
      : null;
    const quantity = quantityRaw ? Number(quantityRaw) : 0;

    //? publication_year is int4 in the DB
    const publicationYear = publicationYearRaw
      ? Number(publicationYearRaw)
      : null;

    //? no future publication years
    if (
      publicationYear != null &&
      (Number.isNaN(publicationYear) ||
        publicationYear > new Date().getFullYear())
    ) {
      return NextResponse.json(
        new ApiError(
          400,
          "Publication year must be a whole number not greater than the current year",
        ),
        { status: 400 },
      );
    }

    //? verify the user is logged in and has STAFF or ADMIN role
    const res = await verifyUser();
    if (res.success === false) {
      return NextResponse.json(new ApiError(res.status, res.reason), {
        status: res.status,
      });
    }

    if (res.user.role !== "STAFF" && res.user.role !== "ADMIN") {
      return NextResponse.json(
        new ApiError(403, "You do not have permission to create books"),
        { status: 403 },
      );
    }

    //? check if a book with the same title and author already exists
    const existingBook = await db.orm.public.Book.first({
      title,
      author_id: authorId,
    });

    if (existingBook) {
      return NextResponse.json(
        new ApiError(400, "A book with this title and author already exists"),
        { status: 400 },
      );
    }

    //? create the book
    const book = await db.orm.public.Book.create({
      title,
      author_id: authorId,
      publisher_id: publisherId,
      category_id: categoryId,
      quantity,
      isbn,
      language,
      publication_year: publicationYear,
    });

    //? respond
    return NextResponse.json(
      new ApiResponse(200, {
        message: "Book created successfully",
        book: { id: book.id, title: book.title },
      }),
      { status: 200 },
    );
  } catch (error) {
    console.error("Create book error:", error);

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