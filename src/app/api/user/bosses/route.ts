import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const bosses = await prisma.bossFight.findMany({
      where: { userId: session.user.id },
      include: { subject: { select: { name: true } } },
      orderBy: { difficulty: "asc" },
    });

    return NextResponse.json({ success: true, data: bosses });
  } catch (error) {
    console.error("Bosses fetch error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch bosses" }, { status: 500 });
  }
}
