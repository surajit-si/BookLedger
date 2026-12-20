import { NextResponse } from "next/server";
import ApiError from "@/utils/ApiError";
import { db } from "@/prisma/db";
import verifyUser from "@/utils/verifyUser";
import ApiResponse from "@/utils/ApiResponse";

export async function POST(req: Request) {
  try {
    // Step 1: Verify the user
    const res = await verifyUser();
    if (res.success === false) {
      return NextResponse.json(new ApiError(res.status, res.reason), {
        status: res.status,
      });
    }

    // Step 2: If user already has a role, reject
    if (res.user.role !== null) {
      return NextResponse.json(
        new ApiError(400, "You already have a role assigned"),
        { status: 400 },
      );
    }

    // Step 3: Search for existing verification request that is not rejected
    const existingRequest = await db.orm.public.VerificationRequest.where({
      user_id: res.user.id,
    }).first();

    if (existingRequest) {
      if (existingRequest.status === "PENDING") {
        return NextResponse.json(
          new ApiError(400, "You already have a pending verification request"),
          { status: 400 },
        );
      }
      // If APPROVED (fulfilled) and user role is null → allow creating new
      // (user.role is already null from Step 2)
    }

    // Step 4: Create a new verification request
    const verificationRequest = await db.orm.public.VerificationRequest.create({
      user_id: res.user.id,
      status: "PENDING",
    });

    // Step 5: Respond with 201 Created
    return NextResponse.json(
      new ApiResponse(201, {
        message: "Verification request created successfully",
        id: verificationRequest.id,
      }),
      { status: 201 },
    );
  } catch (error) {
    console.error("Apply verification error:", error);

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
