import { prisma } from "@/lib/prisma";

export async function GET() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const activeStudents = await prisma.student.findMany({
    where: { status: "ACTIVE" },
    include: {
      sessions: { orderBy: { date: "desc" }, take: 3 },
    },
    orderBy: { name: "asc" },
  });

  const todaySessions = await prisma.session.findMany({
    where: {
      date: { gte: today, lt: tomorrow },
    },
    include: { student: true },
  });

  const stats = {
    totalStudents: await prisma.student.count(),
    activeStudents: await prisma.student.count({ where: { status: "ACTIVE" } }),
    lowDaysStudents: await prisma.student.count({
      where: { status: "ACTIVE", remainingDays: { lte: 2 } },
    }),
    todaySessions: todaySessions.length,
  };

  return Response.json({ activeStudents, todaySessions, stats });
}
