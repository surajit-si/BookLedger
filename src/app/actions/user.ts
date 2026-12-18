"use server";

import { db } from "@/prisma/db";
import actionError from "@/utils/actionError";
import actionResponse from "@/utils/actionResponse";
import { generateAccessToken } from "@/utils/generateAccessToken";
import { generateRefreshToken } from "@/utils/generateRefreshToken";
import { hashPassword } from "@/utils/hashPassword";
import verifyPassword from "@/utils/verifyPassword";
import verifyUser from "@/utils/verifyUser";
import { cookies } from "next/headers";

//create-user
export async function createUser({
  name,
  address,
  email,
  password,
  phone,
}: {
  name: string;
  email?: string;
  password: string;
  address: string;
  phone: string;
}) {
  try {
    //name
    if (!name) {
      return new actionError(400, "Name is required");
    }

    //phone
    if (!phone) {
      return new actionError(400, "Phone is required");
    }

    //address
    if (!address) {
      return new actionError(400, "Address is required");
    }

    //password
    if (!password) {
      return new actionError(400, "Password is required");
    }

    console.log(email);

    // Check for duplicate email/phone to return proper 409 Conflict errors
    if (email) {
      const existingEmail = await db.orm.public.User.first({ email });
      if (existingEmail) {
        return new actionError(409, "Email already exists");
      }
    }

    const existingPhone = await db.orm.public.User.first({ phone });
    if (existingPhone) {
      return new actionError(409, "Phone number already exists");
    }

    const hashed = await hashPassword(password);
    //cheak if password is null or empty
    if (typeof hashed !== "string") {
      return new actionError(500, "Password is null or hashed failed");
    }

    const user = await db.orm.public.User.create({
      address,
      name,
      password: hashed,
      phone,
      email,
    });

    return new actionResponse(201, { id: user.id });
  } catch (err) {
    return new actionError(
      500,
      err instanceof Error ? err.message : "Internal Server Error",
    );
  }
}

//login-user
/* export async function loginUser(FormData: FormData) {
  try {
    const phone = FormData.get("phone") as string;
    const password = FormData.get("password") as string;

    //phone
    if (!phone) {
      return new actionError(400, "Phone is required");
    }

    //password
    if (!password) {
      return new actionError(400, "Password is required");
    }

    //get user
    const user = await db.orm.public.User.first({ phone: phone });
    if (!user) {
      return new actionError(400, "Invalid credentials");
    }

    //check password
    if (!(await verifyPassword(password, user.password))) {
      return new actionError(401, "Invalid password");
    }

    //cookie
    const cookieStore = await cookies();
    //set cookies
    const accessToken = await generateAccessToken(user.id);
    const refreshToken = await generateRefreshToken(user.id);

    //save token to db
    await db.orm.public.User.where({ id: user.id }).update({
      refreshToken,
    });

    //set cookie
    cookieStore.set("accessToken", accessToken, {
      expires: new Date(Date.now() + 1 * 60 * 60 * 1000), // 1 hour
      httpOnly: true,
    });

    cookieStore.set("refreshToken", refreshToken, {
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 Days
    });

    //return data
    return new actionResponse(200, user);
  } catch (err) {
    return new actionError(
      500,
      err instanceof Error ? err.message : "Internal Server Error",
    );
  }
} */

//get-user
export async function getUser() {
  try {
    const res = await verifyUser();
    //check if user verified
    if (res.success === false) {
      return new actionError(res.status, res.reason);
    }

    return new actionResponse(200, res.user);
  } catch (err) {
    return new actionError(
      500,
      err instanceof Error ? err.message : "Internal Server Error",
    );
  }
}

//give role
export async function giveRank(FormData: FormData) {
  try {
    const userId = FormData.get("userId") as string;
    const role = FormData.get("role") as string;

    //verify firlds
    if (!userId) {
      return new actionError(400, "User ID is required");
    }
    if (role !== "ADMIN" && role !== "STAFF" && role !== "MEMBER") {
      return new actionError(
        400,
        "Role is required and must be one of ADMIN, STAFF, MEMBER",
      );
    }

    //verify user
    const res = await verifyUser();
    if (res.success === false) {
      return new actionError(res.status, res.reason);
    }

    //verify user's role
    if (res.user.role !== "ADMIN" && res.user.role !== "STAFF") {
      return new actionError(403, "You do not have permission to give role");
    }

    // Staff can't give admin or staff role
    if ((role === "ADMIN" || role === "STAFF") && res.user.role === "STAFF") {
      return new actionError(403, "You cannot give admin or staff role");
    }

    //get user for role
    const roledUser = await db.orm.public.User.where({
      id: Number(userId),
    }).first();

    if (!roledUser) {
      return new actionError(400, "User not found for giving role");
    }

    //give role
    await db.orm.public.User.where({ id: roledUser.id }).update({ role: role });
  } catch (err) {
    return new actionError(
      500,
      err instanceof Error ? err.message : "Internal Server Error",
    );
  }
}
