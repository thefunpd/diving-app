import { prisma } from "@/lib/prisma";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const search = searchParams.get("search") || "";
  const status = searchParams.get("status") || "";
  const divingType = searchParams.get("divingType") || "";
  const page = parseInt(searchParams.get("page") || "1");
  const limit = 20;

  const where: Record<string, unknown> = {};

  if (search) {
    where.OR = [
      { name: { contains: search } },
      { phone: { contains: search } },
      { email: { contains: search } },
    ];
  }
  if (status) where.status = status;
  if (divingType) where.divingType = divingType;

  const [students, total] = await Promise.all([
    prisma.student.findMany({
      where,
      include: { sessions: { orderBy: { date: "desc" }, take: 1 } },
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.student.count({ where }),
  ]);

  return Response.json({ students, total, page, totalPages: Math.ceil(total / limit) });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const student = await prisma.student.create({ data: body });
  return Response.json(student, { status: 201 });
}
