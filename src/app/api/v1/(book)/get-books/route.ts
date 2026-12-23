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

    //? fetch all books with author, publisher, category relations
    const books = await db.orm.public.Book.orderBy((i) => i.title.asc())
      .include("author")
      .include("publisher")
      .include("category")
      .all();

    //? respond
    return NextResponse.json(new ApiResponse(200, books), { status: 200 });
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
