import { NextResponse } from "next/server";
import ApiError from "@/utils/ApiError";
import { db } from "@/prisma/db";
import verifyUser from "@/utils/verifyUser";
import ApiResponse from "@/utils/ApiResponse";

export async function POST(req: Request) {
  try {
    // Step 1: Get the application id from the request
    const formData = await req.formData();
    const applicationId = Number(formData.get("applicationId"));

    if (!applicationId) {
      return NextResponse.json(
        new ApiError(400, "Application ID is required"),
        { status: 400 },
      );
    }

    // The new member record's card number and course, from the request
    const cardNumber = (formData.get("cardNumber") as string | null)?.trim();
    if (!cardNumber) {
      return NextResponse.json(
        new ApiError(400, "Card number is required"),
        { status: 400 },
      );
    }
    const course = (formData.get("course") as string | null)?.trim();
    if (!course) {
      return NextResponse.json(new ApiError(400, "Course is required"), {
        status: 400,
      });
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
        new ApiError(403, "You do not have permission to approve users"),
        { status: 403 },
      );
    }

    // Step 4: Get the application and the user it belongs to
    const application = await db.orm.public.VerificationRequest.where({
      id: applicationId,
      status: "PENDING",
    }).first();

    if (!application) {
      return NextResponse.json(new ApiError(404, "Application not found"), {
        status: 404,
      });
    }

    if (application.status !== "PENDING") {
      return NextResponse.json(
        new ApiError(400, "This application has already been reviewed"),
        { status: 400 },
      );
    }

    // Step 5: Ensure this card number isn't already issued to another member
    const existingMember = await db.orm.public.Member.where({
      card_number: cardNumber,
    }).first();

    if (existingMember) {
      return NextResponse.json(
        new ApiError(400, "A member with this card number already exists"),
        { status: 400 },
      );
    }

    // Step 6: Give the user (from the application) the MEMBER role
    await db.orm.public.User.where({ id: application.user_id }).update({
      role: "MEMBER",
    });

    // Step 7: Create the member record for that user
    //? the Member table has a NOT NULL name column; per the app's convention
    //? it holds the user's id (as a string, since the column is text)
    const member = await db.orm.public.Member.create({
      user_id: application.user_id,
      name: String(application.user_id),
      card_number: cardNumber,
      course,
    });

    // Step 8: Update the application to fulfilled
    await db.orm.public.VerificationRequest.where({ id: applicationId }).update(
      {
        status: "APPROVED",
        reviewed_by_id: res.user.id,
        reviewed_at: new Date(),

      },
    );

    // Step 9: Respond
    return NextResponse.json(
      new ApiResponse(200, {
        message: "User approved successfully",
        applicationId: applicationId,
        userId: application.user_id,
        memberId: member.id,
        cardNumber: member.card_number,
      }),
      { status: 200 },
    );
  } catch (error) {
    console.error("Approve user error:", error);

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
