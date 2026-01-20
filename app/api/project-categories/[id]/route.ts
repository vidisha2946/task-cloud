import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(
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

    const category = await prisma.projectcategories.findUnique({
      where: { CategoryID: categoryId },
      include: {
        projects: {
          select: {
            ProjectID: true,
            ProjectName: true,
            Description: true,
          },
        },
      },
    });

    if (!category) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      id: category.CategoryID,
      name: category.CategoryName,
      color: category.Color,
      icon: category.Icon,
      projects: category.projects.map((p) => ({
        id: p.ProjectID,
        name: p.ProjectName,
        description: p.Description,
      })),
    });
  } catch (error) {
    console.error("Get project category error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Only managers can update categories
    if (session.role !== "Manager") {
      return NextResponse.json(
        { error: "Only managers can update categories" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const categoryId = parseInt(id);
    const { name, color, icon } = await request.json();

    const category = await prisma.projectcategories.update({
      where: { CategoryID: categoryId },
      data: {
        CategoryName: name,
        Color: color,
        Icon: icon,
      },
    });

    return NextResponse.json({
      id: category.CategoryID,
      name: category.CategoryName,
      color: category.Color,
      icon: category.Icon,
    });
  } catch (error) {
    console.error("Update project category error:", error);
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

    // Only managers can delete categories
    if (session.role !== "Manager") {
      return NextResponse.json(
        { error: "Only managers can delete categories" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const categoryId = parseInt(id);

    await prisma.projectcategories.delete({
      where: { CategoryID: categoryId },
    });

    return NextResponse.json({ message: "Category deleted" });
  } catch (error) {
    console.error("Delete project category error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
