import { NextResponse } from "next/server";
import { loginUser } from "@/app/actions/user";
import ApiError from "@/utils/ApiError";
import { db } from "@/prisma/db";
import verifyPassword from "@/utils/verifyPassword";
import { cookies } from "next/headers";
import { generateAccessToken } from "@/utils/generateAccessToken";
import { generateRefreshToken } from "@/utils/generateRefreshToken";
import ApiResponse from "@/utils/ApiResponse";

export async function POST(req: Request) {
  try {
    const formdata = await req.formData();

    const phone = formdata.get("phone") as string;
    const password = formdata.get("password") as string;

    if (!phone) {
      return NextResponse.json(new ApiError(400, "Phone field is required!"), {
        status: 400,
      });
    }

    if (!password) {
      return NextResponse.json(
        new ApiError(400, "Password field is required!"),
        {
          status: 400,
        },
      );
    }

    //check user
    const user = await db.orm.public.User.first({ phone });

    if (!user) {
      return NextResponse.json(new ApiError(401, "user not exists"), {
        status: 401,
      });
    }

    //check password
    const result = await verifyPassword(password, user.password);
    if (!result) {
      return NextResponse.json(new ApiError(401, "Password is incorrect!"), {
        status: 401,
      });
    }

    //cookies
    const cookieStore = await cookies();

    const accessToken = await generateAccessToken(user.id);
    const refreshToken = await generateRefreshToken(user.id);

    //save token to db
    await db.orm.public.User.where({ id: user.id }).update({
      refreshToken,
    });

    //set cookie
    cookieStore.set("accessToken", accessToken, {
      httpOnly: true,
    });

    cookieStore.set("refreshToken", refreshToken, {
      httpOnly: true,
    });

    return NextResponse.json(new ApiResponse(200, { id: user.id }), {
      status: 200,
    });
  } catch (error) {
    console.error("Login error:", error);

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
