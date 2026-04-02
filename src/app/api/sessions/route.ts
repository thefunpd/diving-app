import { prisma } from "@/lib/prisma";
import { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { studentId, ...sessionData } = body;

  const session = await prisma.session.create({
    data: { studentId, ...sessionData },
  });

  if (body.decrementDay !== false) {
    await prisma.student.update({
      where: { id: studentId },
      data: { remainingDays: { decrement: 1 } },
    });
  }

  return Response.json(session, { status: 201 });
}
