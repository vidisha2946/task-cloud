import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    

    const categories = await prisma.projectcategories.findMany({
      include: {
        projects: {
          select: {
            ProjectID: true,
            ProjectName: true,
          },
        },
        _count: {
          
          select: { projects: true },
        },
      },
      orderBy: { CategoryName: "asc" },
    });

    const formattedCategories = categories.map((cat) => ({
      id: cat.CategoryID,
      name: cat.CategoryName,
      color: cat.Color,
      icon: cat.Icon,
      projectCount: cat._count.projects,
      projects: cat.projects.map((p) => ({
        id: p.ProjectID,
        name: p.ProjectName,
      })),
    }));

    return NextResponse.json(formattedCategories);
  } catch (error) {
    console.error("Get project categories error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Only managers can create categories
    if (session.role !== "Manager") {
      return NextResponse.json(
        { error: "Only managers can create categories" },
        { status: 403 }
      );
    }

    const { name, color, icon } = await request.json();

    if (!name) {
      return NextResponse.json(
        { error: "Category name is required" },
        { status: 400 }
      );
    }

    const category = await prisma.projectcategories.create({
      data: {
        CategoryName: name,
        Color: color || "#6366f1",
        Icon: icon || "Folder",
        CreatedBy: session.userId,
      },
    });

    return NextResponse.json(
      {
        id: category.CategoryID,
        name: category.CategoryName,
        color: category.Color,
        icon: category.Icon,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create project category error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
