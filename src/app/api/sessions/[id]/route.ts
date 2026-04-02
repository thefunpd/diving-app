import { prisma } from "@/lib/prisma";
import { NextRequest } from "next/server";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const session = await prisma.session.update({ where: { id }, data: body });
  return Response.json(session);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await prisma.session.findUnique({ where: { id } });
  if (session) {
    await prisma.session.delete({ where: { id } });
    await prisma.student.update({
      where: { id: session.studentId },
      data: { remainingDays: { increment: 1 } },
    });
  }
  return Response.json({ ok: true });
}
