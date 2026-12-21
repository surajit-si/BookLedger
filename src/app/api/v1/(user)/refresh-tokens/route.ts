import { NextResponse } from "next/server";
import ApiError from "@/utils/ApiError";
import { db } from "@/prisma/db";
import * as jose from "jose";
import { cookies } from "next/headers";
import { generateAccessToken } from "@/utils/generateAccessToken";
import { generateRefreshToken } from "@/utils/generateRefreshToken";
import ApiResponse from "@/utils/ApiResponse";

export async function POST(req: Request) {
  try {
    // Step 1: Get the refresh token from the cookies
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get("refreshToken")?.value;

    if (!refreshToken) {
      return NextResponse.json(
        new ApiError(401, "Refresh Token Not Found"),
        { status: 401 },
      );
    }

    // Step 2: Validate the refresh token payload (JWT signature + expiry)
    let userId: number;
    try {
      const key = new TextEncoder().encode(process.env.REFRESH_TOKEN_KEY);
      const result = await jose.jwtVerify(refreshToken, key);
      userId = Number(result.payload.id);
    } catch {
      return NextResponse.json(
        new ApiError(401, "Refresh Token is invalid or expired"),
        { status: 401 },
      );
    }

    // Step 3: Find the user from the payload
    const user = await db.orm.public.User.where({ id: userId }).first();
    if (!user) {
      return NextResponse.json(
        new ApiError(401, "User Not Exists"),
        { status: 401 },
      );
    }

    // Step 4: Match the refresh token in the database with the presented one
    if (user.refreshToken !== refreshToken) {
      return NextResponse.json(
        new ApiError(401, "Refresh Token does not match"),
        { status: 401 },
      );
    }

    // Step 5: Generate new access and refresh tokens
    const newAccessToken = await generateAccessToken(user.id);
    const newRefreshToken = await generateRefreshToken(user.id);

    // Step 6: Save the new refresh token to the database
    await db.orm.public.User.where({ id: user.id }).update({
      refreshToken: newRefreshToken,
    });

    // Step 7: Set the new tokens in the cookies
    cookieStore.set("accessToken", newAccessToken, {
      httpOnly: true,
      expires: new Date(Date.now() + Number(process.env.ACCESS_TOKEN_EXP)),
    });

    cookieStore.set("refreshToken", newRefreshToken, {
      httpOnly: true,
      expires: new Date(Date.now() + Number(process.env.REFRESH_TOKEN_EXP)),
    });

    // Step 8: Respond
    return NextResponse.json(
      new ApiResponse(200, {
        message: "Tokens refreshed successfully",
        id: user.id,
      }),
      { status: 200 },
    );
  } catch (error) {
    console.error("Refresh tokens error:", error);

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
