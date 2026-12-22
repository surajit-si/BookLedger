import { NextResponse } from "next/server";
import ApiError from "@/utils/ApiError";
import { db } from "@/prisma/db";
import verifyUser from "@/utils/verifyUser";
import ApiResponse from "@/utils/ApiResponse";

export async function GET(req: Request) {
  try {
    //? verify the user is logged in
    const res = await verifyUser();
    if (res.success === false) {
      return NextResponse.json(new ApiError(res.status, res.reason), {
        status: res.status,
      });
    }

    //? fetch all publishers
    const publishers = await db.orm.public.Publisher.orderBy((i) =>
      i.name.asc(),
    ).all();

    //? respond
    return NextResponse.json(new ApiResponse(200, publishers), {
      status: 200,
    });
  } catch (error) {
    console.error("Get publishers error:", error);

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
