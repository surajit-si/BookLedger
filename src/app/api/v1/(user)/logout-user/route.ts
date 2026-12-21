import { db } from "@/prisma/db";
import ApiError from "@/utils/ApiError";
import ApiResponse from "@/utils/ApiResponse";
import verifyUser from "@/utils/verifyUser";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const res = await verifyUser();
    if (res.success === false) {
      return NextResponse.json(new ApiError(401, "User is not authorized!"), {
        status: 401,
      });
    }
    //remove token from db
    const user = await db.orm.public.User.where({ id: res.user.id }).update({
      refreshToken: null,
    });

    //delete local cookies
    const cookieStore = await cookies();

    //remove
    cookieStore.delete("accessToken");
    cookieStore.delete("refreshToken");

    return NextResponse.json(
      new ApiResponse(200, { message: "user logout successful." }),
      {
        status: 200,
      },
    );
  } catch (error) {
    return NextResponse.json(
      new ApiError(
        500,
        error instanceof Error ? error.message : "Internal Server Error",
      ),
      {
        status: 500,
      },
    );
  }
}
