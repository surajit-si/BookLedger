import { NextResponse } from "next/server";
import ApiError from "@/utils/ApiError";
import { db } from "@/prisma/db";
import verifyUser from "@/utils/verifyUser";
import ApiResponse from "@/utils/ApiResponse";

export async function DELETE(req: Request) {
  try {
    const formData = await req.formData();
    const str = (k: string) => (formData.get(k) as string | null)?.trim() ?? "";

    //? bookId is required
    const bookId = Number(str("bookId"));
    if (!bookId || bookId <= 0)
      throw new ApiError(400, "Book ID is required");

    //? verify the user is logged in and has STAFF or ADMIN role
    const res = await verifyUser();
    if (res.success === false)
      return NextResponse.json(new ApiError(res.status, res.reason), {
        status: res.status,
      });

    if (res.user.role !== "STAFF" && res.user.role !== "ADMIN")
      throw new ApiError(403, "You do not have permission to remove books");

    //? check the book exists
    const book = await db.orm.public.Book.where({ id: bookId }).first();
    if (!book) throw new ApiError(404, "Book not found");

    //? delete the book
    await db.orm.public.Book.where({ id: bookId }).delete();

    //? respond
    return NextResponse.json(
      new ApiResponse(200, {
        message: "Book removed successfully",
        book: { id: bookId },
      }),
      { status: 200 },
    );
  } catch (error) {
    console.error("Remove book error:", error);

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