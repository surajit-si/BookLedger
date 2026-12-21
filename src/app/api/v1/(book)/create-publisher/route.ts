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
        new ApiError(400, "Publisher name is required"),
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
        new ApiError(403, "You do not have permission to create publishers"),
        { status: 403 },
      );
    }

    //? check if a publisher with the same name already exists
    const existingPublisher = await db.orm.public.Publisher.first({ name });

    if (existingPublisher) {
      return NextResponse.json(
        new ApiError(400, "A publisher with this name already exists"),
        { status: 400 },
      );
    }

    //? create the publisher
    const publisher = await db.orm.public.Publisher.create({
      name,
    });

    //? respond
    return NextResponse.json(
      new ApiResponse(200, {
        message: "Publisher created successfully",
        publisher: { id: publisher.id, name: publisher.name },
      }),
      { status: 200 },
    );
  } catch (error) {
    console.error("Create publisher error:", error);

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
