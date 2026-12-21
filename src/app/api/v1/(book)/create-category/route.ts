import { NextResponse } from "next/server";
import ApiError from "@/utils/ApiError";
import { db } from "@/prisma/db";
import verifyUser from "@/utils/verifyUser";
import ApiResponse from "@/utils/ApiResponse";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const name = (formData.get("name") as string | null)?.trim();

    if (!name) {
      return NextResponse.json(
        new ApiError(400, "Category name is required"),
        { status: 400 },
      );
    }

    //? verify the user is logged in and has STAFF or ADMIN role
    const res = await verifyUser();
    if (res.success === false) {
      return NextResponse.json(new ApiError(res.status, res.reason), {
        status: res.status,
      });
    }

    if (res.user.role !== "STAFF" && res.user.role !== "ADMIN") {
      return NextResponse.json(
        new ApiError(403, "You do not have permission to create categories"),
        { status: 403 },
      );
    }

    //? check if a category with the same name already exists
    const existingCategory = await db.orm.public.Category.first({ name });

    if (existingCategory) {
      return NextResponse.json(
        new ApiError(400, "A category with this name already exists"),
        { status: 400 },
      );
    }

    //? create the category
    const category = await db.orm.public.Category.create({
      name,
    });

    //? respond
    return NextResponse.json(
      new ApiResponse(200, {
        message: "Category created successfully",
        category: { id: category.id, name: category.name },
      }),
      { status: 200 },
    );
  } catch (error) {
    console.error("Create category error:", error);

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
