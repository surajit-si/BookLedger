import { UserType } from "@/app/types/types";
import { db } from "@/prisma/db";
import * as jose from "jose";

import { cookies } from "next/headers";

export default async function verifyUser(): Promise<
  | { success: false; reason: string; status: number }
  | { success: true; user: UserType }
> {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("accessToken")?.value;
    if (!accessToken) {
      return { success: false, reason: "Access Token Not Found", status: 401 };
    }

    const key = new TextEncoder().encode(process.env.ACCESS_TOKEN_KEY);

    const result: jose.JWTVerifyResult<{ id: string }> = await jose.jwtVerify(
      accessToken,
      key,
    );

    //find the user
    const user = await db.orm.public.User.where({
      id: Number(result.payload.id),
    })
      .select(
        "id",
        "name",
        "email",
        "role",
        "createdAt",
        "updatedAt",
        "phone",
        "address",
      )
      .first();

    if (!user) {
      return { success: false, reason: "User Not Exists", status: 401 };
    }

    return { success: true, user: user };
  } catch (err) {
    throw err;
  }
}
