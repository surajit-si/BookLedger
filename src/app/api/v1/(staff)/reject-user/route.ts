import { NextResponse } from "next/server";
import ApiError from "@/utils/ApiError";
import { db } from "@/prisma/db";
import verifyUser from "@/utils/verifyUser";
import ApiResponse from "@/utils/ApiResponse";

export async function POST(req: Request) {
  try {
    // Step 1: Get the application id and rejection reason from the request
    const formData = await req.formData();
    const applicationId = Number(formData.get("applicationId"));
    const rejectionReason = (
      formData.get("rejectionReason") as string | null
    )?.trim();

    if (!applicationId) {
      return NextResponse.json(
        new ApiError(400, "Application ID is required"),
        { status: 400 },
      );
    }

    if (!rejectionReason) {
      return NextResponse.json(
        new ApiError(400, "Rejection reason is required"),
        { status: 400 },
      );
    }

    // Step 2: Verify the reviewer (staff/admin)
    const res = await verifyUser();
    if (res.success === false) {
      return NextResponse.json(new ApiError(res.status, res.reason), {
        status: res.status,
      });
    }

    // Step 3: Reviewer must have STAFF or ADMIN role
    if (res.user.role !== "STAFF" && res.user.role !== "ADMIN") {
      return NextResponse.json(
        new ApiError(403, "You do not have permission to reject users"),
        { status: 403 },
      );
    }

    // Step 4: Get the application and the user it belongs to
    const application = await db.orm.public.VerificationRequest.where({
      id: applicationId,
      status: "PENDING",
    }).first();

    if (!application) {
      return NextResponse.json(
        new ApiError(404, "Application not found or already reviewed"),
        { status: 404 },
      );
    }

    // Step 5: Update the application to rejected
    // The user does NOT get a role — only the application is updated
    await db.orm.public.VerificationRequest.where({ id: applicationId }).update(
      {
        status: "REJECTED",
        reviewed_by_id: res.user.id,
        reviewed_at: new Date(),
        rejection_reason: rejectionReason,
      },
    );

    // Step 6: Respond
    return NextResponse.json(
      new ApiResponse(200, {
        message: "Application rejected successfully",
        applicationId: applicationId,
        userId: application.user_id,
        rejectionReason,
      }),
      { status: 200 },
    );
  } catch (error) {
    console.error("Reject user error:", error);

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
