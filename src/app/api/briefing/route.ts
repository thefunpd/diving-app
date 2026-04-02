import { prisma } from "@/lib/prisma";

export async function GET() {
  const activeStudents = await prisma.student.findMany({
    where: { status: "ACTIVE" },
    include: {
      sessions: { orderBy: { date: "desc" }, take: 3 },
    },
    orderBy: { name: "asc" },
  });

  let html = `<h2>🤿 오늘의 다이빙 수업 브리핑</h2>
<p>날짜: ${new Date().toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric", weekday: "long" })}</p>
<hr/>`;

  if (activeStudents.length === 0) {
    html += `<p>현재 수업중인 학생이 없습니다.</p>`;
  } else {
    for (const student of activeStudents) {
      const lastSession = student.sessions[0];
      html += `
<div style="margin: 16px 0; padding: 12px; border: 1px solid #ddd; border-radius: 8px;">
  <h3>${student.name} (${student.divingType} / ${student.organization})</h3>
  <p>📚 과정: ${student.course || "-"} | 🏅 레벨: ${student.licenseLevel || "-"}</p>
  <p>📅 잔여 수업일: <strong style="color: ${student.remainingDays <= 2 ? "red" : "inherit"}">${student.remainingDays}일</strong></p>`;

      if (lastSession) {
        html += `
  <div style="background: #f5f5f5; padding: 8px; border-radius: 4px; margin-top: 8px;">
    <p><strong>마지막 수업</strong> (${new Date(lastSession.date).toLocaleDateString("ko-KR")})</p>
    <p>📋 ${lastSession.content || "내용 없음"}</p>
    ${lastSession.comment ? `<p>💬 ${lastSession.comment}</p>` : ""}
    ${lastSession.nextPlan ? `<p>📌 <strong>오늘 할 것:</strong> ${lastSession.nextPlan}</p>` : ""}
  </div>`;
      } else {
        html += `<p style="color: gray;">아직 수업 기록이 없습니다</p>`;
      }

      html += `</div>`;
    }
  }

  html += `<hr/><p style="color: gray; font-size: 12px;">DiveLog Manager에서 자동 발송된 브리핑입니다.</p>`;

  return Response.json({
    subject: `🤿 다이빙 수업 브리핑 - ${new Date().toLocaleDateString("ko-KR")}`,
    html,
    studentCount: activeStudents.length,
  });
}
