import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const categoryId = parseInt(id);

    // Verify category belongs to user
    const existingCategory = await prisma.personalcategories.findFirst({
      where: {
        CategoryID: categoryId,
        UserID: session.userId,
      },
    });

    if (!existingCategory) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    const { categoryName, color, icon } = await request.json();

    const category = await prisma.personalcategories.update({
      where: { CategoryID: categoryId },
      data: {
        CategoryName: categoryName || existingCategory.CategoryName,
        Color: color !== undefined ? color : existingCategory.Color,
        Icon: icon !== undefined ? icon : existingCategory.Icon,
      },
    });

    return NextResponse.json({ category });
  } catch (error) {
    console.error("Failed to update personal category:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const categoryId = parseInt(id);

    // Verify category belongs to user
    const existingCategory = await prisma.personalcategories.findFirst({
      where: {
        CategoryID: categoryId,
        UserID: session.userId,
      },
    });

    if (!existingCategory) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    await prisma.personalcategories.delete({
      where: { CategoryID: categoryId },
    });

    return NextResponse.json({ message: "Category deleted successfully" });
  } catch (error) {
    console.error("Failed to delete personal category:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
