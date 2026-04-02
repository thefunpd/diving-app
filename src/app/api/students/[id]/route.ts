import { prisma } from "@/lib/prisma";
import { NextRequest } from "next/server";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const student = await prisma.student.findUnique({
    where: { id },
    include: { sessions: { orderBy: { date: "desc" } } },
  });
  if (!student) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(student);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const student = await prisma.student.update({ where: { id }, data: body });
  return Response.json(student);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.student.delete({ where: { id } });
  return Response.json({ ok: true });
}
