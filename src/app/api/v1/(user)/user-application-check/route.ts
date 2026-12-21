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

    // Step 2: If the user has no role yet, there is nothing pending to report
    if (res.user.role !== null) {
      return NextResponse.json(new ApiResponse(200, []), { status: 200 });
    }

    // Step 3: Search for pending applications of this user
    const pendingApplications = await db.orm.public.VerificationRequest.where({
      user_id: res.user.id,
      status: "PENDING",
    }).all();

    // Step 4: Return the pending application(s), or a blank array if none
    return NextResponse.json(
      new ApiResponse(200, pendingApplications.length > 0 ? pendingApplications : []),
      { status: 200 },
    );
  } catch (error) {
    console.error("User application check error:", error);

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
