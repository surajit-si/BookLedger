import { NextResponse } from "next/server";
import ApiError from "@/utils/ApiError";
import { db } from "@/prisma/db";
import verifyUser from "@/utils/verifyUser";
import ApiResponse from "@/utils/ApiResponse";

export async function GET(req: Request) {
  try {
    // Step 1: Verify the user
    const res = await verifyUser();
    if (res.success === false) {
      return NextResponse.json(new ApiError(res.status, res.reason), {
        status: res.status,
      });
    }

    // Step 2: Check if user has ADMIN or STAFF role
    /*  if (res.user.role !== "ADMIN" && res.user.role !== "STAFF") {
      return NextResponse.json(
        new ApiError(
          403,
          "You do not have permission to view role applications",
        ),
        { status: 403 },
      );
    } */

    // Step 3: Get all verification applications
    // Using empty where() to fetch all applications
    const applications = await db.orm.public.VerificationRequest.where({
      status: "PENDING",
    })
      .include("user", (user) =>
        user.select("name", "address", "createdAt", "email", "id", "phone"),
      )
      .all();

    // Step 4: Respond with the applications
    return NextResponse.json(new ApiResponse(200, applications), {
      status: 200,
    });
  } catch (error) {
    console.error("Get role applications error:", error);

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
