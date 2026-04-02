"use client";

import { useEffect, useState, useCallback, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import SessionForm from "@/components/SessionForm";
import StudentForm from "@/components/StudentForm";
import { STATUS_LABELS } from "@/lib/constants";

type Session = {
  id: string;
  date: string;
  duration: number;
  content: string;
  comment: string;
  summary: string;
  nextPlan: string;
  createdAt: string;
};

type Student = {
  id: string;
  name: string;
  phone: string;
  email: string;
  divingType: string;
  organization: string;
  course: string;
  licenseLevel: string;
  totalFee: number;
  paidAmount: number;
  remainingDays: number;
  status: string;
  notes: string;
  sessions: Session[];
};

export default function StudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [student, setStudent] = useState<Student | null>(null);
  const [showSessionForm, setShowSessionForm] = useState(false);
  const [editingSession, setEditingSession] = useState<Session | null>(null);
  const [showEditForm, setShowEditForm] = useState(false);

  const fetchStudent = useCallback(async () => {
    const res = await fetch(`/api/students/${id}`);
    if (res.ok) setStudent(await res.json());
  }, [id]);

  useEffect(() => {
    fetchStudent();
  }, [fetchStudent]);

  async function deleteStudent() {
    if (!confirm("정말 이 학생을 삭제하시겠습니까?")) return;
    await fetch(`/api/students/${id}`, { method: "DELETE" });
    router.push("/students");
  }

  async function deleteSession(sessionId: string) {
    if (!confirm("이 세션을 삭제하시겠습니까?")) return;
    await fetch(`/api/sessions/${sessionId}`, { method: "DELETE" });
    fetchStudent();
  }

  if (!student) return <div className="py-8 text-center">로딩중...</div>;

  if (showEditForm) {
    return (
      <div>
        <h1 className="text-2xl font-bold mb-6">학생 정보 수정</h1>
        <StudentForm initial={student} />
      </div>
    );
  }

  const balance = student.totalFee - student.paidAmount;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link href="/students" className="text-muted-foreground hover:text-foreground">
            ← 목록
          </Link>
          <h1 className="text-2xl font-bold">{student.name}</h1>
          <Badge
            variant="secondary"
            className={
              student.status === "ACTIVE"
                ? "bg-green-100 text-green-800"
                : student.status === "COMPLETED"
                  ? "bg-blue-100 text-blue-800"
                  : "bg-yellow-100 text-yellow-800"
            }
          >
            {STATUS_LABELS[student.status]}
          </Badge>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowEditForm(true)}>
            수정
          </Button>
          <Button variant="destructive" onClick={deleteStudent}>
            삭제
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">기본 정보</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <p>📞 {student.phone || "-"}</p>
            <p>✉️ {student.email || "-"}</p>
            <p>🤿 {student.divingType} / {student.organization}</p>
            <p>📚 {student.course || "-"}</p>
            <p>🏅 {student.licenseLevel || "-"}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">수업 현황</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <p>
              잔여 수업일:{" "}
              <span
                className={
                  student.remainingDays <= 2
                    ? "text-red-600 font-bold text-lg"
                    : "font-bold text-lg"
                }
              >
                {student.remainingDays}일
              </span>
            </p>
            <p>총 세션: {student.sessions.length}회</p>
            {student.notes && (
              <p className="text-muted-foreground mt-2">메모: {student.notes}</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">비용</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <p>총 비용: {student.totalFee.toLocaleString()}원</p>
            <p>납부액: {student.paidAmount.toLocaleString()}원</p>
            <p className={balance > 0 ? "text-red-600 font-bold" : "text-green-600"}>
              {balance > 0 ? `미납: ${balance.toLocaleString()}원` : "완납"}
            </p>
          </CardContent>
        </Card>
      </div>

      <Separator className="my-6" />

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">수업 세션</h2>
        {!showSessionForm && (
          <Button onClick={() => setShowSessionForm(true)}>+ 수업 추가</Button>
        )}
      </div>

      {(showSessionForm || editingSession) && (
        <Card className="mb-6">
          <CardContent className="pt-6">
            <SessionForm
              studentId={student.id}
              studentName={student.name}
              initial={
                editingSession
                  ? {
                      ...editingSession,
                      studentId: student.id,
                      date: new Date(editingSession.date)
                        .toISOString()
                        .slice(0, 10),
                    }
                  : undefined
              }
              onSaved={() => {
                setShowSessionForm(false);
                setEditingSession(null);
                fetchStudent();
              }}
              onCancel={() => {
                setShowSessionForm(false);
                setEditingSession(null);
              }}
            />
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {student.sessions.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            아직 수업 기록이 없습니다
          </p>
        ) : (
          student.sessions.map((session) => (
            <Card key={session.id}>
              <CardContent className="pt-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-medium">
                        {new Date(session.date).toLocaleDateString("ko-KR")}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {session.duration}분
                      </span>
                    </div>
                    {session.content && (
                      <p className="text-sm mb-1">
                        <span className="text-muted-foreground">수업: </span>
                        {session.content}
                      </p>
                    )}
                    {session.comment && (
                      <p className="text-sm mb-1">
                        <span className="text-muted-foreground">코멘트: </span>
                        {session.comment}
                      </p>
                    )}
                    {session.nextPlan && (
                      <p className="text-sm mb-1">
                        <span className="text-muted-foreground">다음 계획: </span>
                        {session.nextPlan}
                      </p>
                    )}
                    {session.summary && (
                      <details className="mt-2">
                        <summary className="text-sm text-blue-600 cursor-pointer">
                          학생 메시지 보기
                        </summary>
                        <pre className="text-sm bg-gray-50 p-3 rounded mt-1 whitespace-pre-wrap">
                          {session.summary}
                        </pre>
                        <Button
                          variant="secondary"
                          size="sm"
                          className="mt-1"
                          onClick={() =>
                            navigator.clipboard.writeText(session.summary)
                          }
                        >
                          📋 복사
                        </Button>
                      </details>
                    )}
                  </div>
                  <div className="flex gap-1 ml-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setEditingSession(session);
                        setShowSessionForm(false);
                      }}
                    >
                      수정
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-600"
                      onClick={() => deleteSession(session.id)}
                    >
                      삭제
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
