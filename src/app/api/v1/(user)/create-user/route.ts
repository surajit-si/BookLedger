import { NextResponse } from "next/server";
import { createUser } from "@/app/actions/user";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const body = Object.fromEntries(formData.entries()) as {
      name: string;
      email?: string;
      password: string;
      address: string;
      phone: string;
    };
    const result = await createUser(body);

    if ("data" in result) {
      return NextResponse.json(
        { data: result.data, status: result.status },
        { status: result.status },
      );
    } else {
      return NextResponse.json(
        { error: result.message },
        { status: result.status },
      );
    }
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error)?.message || "Internal Server Error" },
      { status: (err as { status?: number })?.status || 500 },
    );
  }
}
