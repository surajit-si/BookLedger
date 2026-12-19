import ApiError from "@/utils/ApiError";
import ApiResponse from "@/utils/ApiResponse";
import verifyUser from "@/utils/verifyUser";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const res = await verifyUser();
    if (res.success === false) {
      return NextResponse.json(new ApiError(res.status, res.reason), {
        status: res.status,
      });
    }

    //send user
    return NextResponse.json(new ApiResponse(200, res.user), { status: 200 });
  } catch (error) {
    return NextResponse.json(new ApiError(500, "Internal Server Error"), {
      status: 500,
    });
  }
}
