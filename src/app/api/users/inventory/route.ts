import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const items = await prisma.inventoryItem.findMany({
      where: { userId: session.user.id },
      include: { item: true },
    });

    return NextResponse.json({ success: true, data: items });
  } catch (error) {
    console.error("Inventory fetch error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch inventory" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { itemId, slot, action } = await request.json();

    if (action === "equip") {
      // Unequip current item in slot
      await prisma.inventoryItem.updateMany({
        where: { userId: session.user.id, slot, equipped: true },
        data: { equipped: false, slot: null },
      });

      // Equip new item
      await prisma.inventoryItem.update({
        where: { id: itemId },
        data: { equipped: true, slot },
      });

      return NextResponse.json({ success: true, message: "Item equipped" });
    }

    if (action === "use") {
      // Consume item
      const inv = await prisma.inventoryItem.findUnique({ where: { id: itemId } });
      if (inv && inv.quantity > 1) {
        await prisma.inventoryItem.update({
          where: { id: itemId },
          data: { quantity: { decrement: 1 } },
        });
      } else {
        await prisma.inventoryItem.delete({ where: { id: itemId } });
      }

      return NextResponse.json({ success: true, message: "Item used" });
    }

    return NextResponse.json({ success: false, error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Inventory update error:", error);
    return NextResponse.json({ success: false, error: "Update failed" }, { status: 500 });
  }
}
