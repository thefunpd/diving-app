"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Student = {
  id: string;
  name: string;
  phone: string;
  divingType: string;
  organization: string;
  course: string;
  remainingDays: number;
  status: string;
  sessions: {
    id: string;
    date: string;
    content: string;
    comment: string;
    nextPlan: string;
  }[];
};

type Stats = {
  total: number;
  active: number;
  lowDays: number;
};

export default function DashboardPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, active: 0, lowDays: 0 });

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/students?status=ACTIVE&page=1");
      const data = await res.json();
      setStudents(data.students);

      const allRes = await fetch("/api/students?page=1");
      const allData = await allRes.json();
      const activeCount = allData.students.filter(
        (s: Student) => s.status === "ACTIVE"
      ).length;
      const lowDaysCount = allData.students.filter(
        (s: Student) => s.status === "ACTIVE" && s.remainingDays <= 2
      ).length;
      setStats({
        total: allData.total,
        active: activeCount,
        lowDays: lowDaysCount,
      });
    }
    load();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">대시보드</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">전체 학생</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.total}명</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">수업중</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-green-600">{stats.active}명</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">잔여일 부족 (2일 이하)</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-red-600">{stats.lowDays}명</p>
          </CardContent>
        </Card>
      </div>

      <h2 className="text-xl font-bold mb-4">수업중인 학생</h2>

      {students.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            수업중인 학생이 없습니다.{" "}
            <Link href="/students/new" className="text-blue-600 hover:underline">
              학생을 등록하세요
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {students.map((student) => {
            const lastSession = student.sessions[0];
            return (
              <Card key={student.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <Link
                        href={`/students/${student.id}`}
                        className="font-bold text-lg hover:text-blue-600"
                      >
                        {student.name}
                      </Link>
                      <div className="flex gap-2 mt-1">
                        <Badge variant="outline">{student.divingType}</Badge>
                        <Badge variant="outline">{student.organization}</Badge>
                        {student.course && (
                          <Badge variant="secondary">{student.course}</Badge>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p
                        className={`text-lg font-bold ${
                          student.remainingDays <= 2
                            ? "text-red-600"
                            : ""
                        }`}
                      >
                        잔여 {student.remainingDays}일
                      </p>
                    </div>
                  </div>

                  {lastSession ? (
                    <div className="mt-3 p-3 bg-gray-50 rounded text-sm">
                      <p className="text-muted-foreground mb-1">
                        마지막 수업:{" "}
                        {new Date(lastSession.date).toLocaleDateString("ko-KR")}
                      </p>
                      {lastSession.content && <p>📋 {lastSession.content}</p>}
                      {lastSession.nextPlan && (
                        <p className="text-blue-600 mt-1">
                          📌 다음: {lastSession.nextPlan}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground mt-3">
                      아직 수업 기록이 없습니다
                    </p>
                  )}

                  <div className="mt-3 flex gap-2">
                    <Link href={`/students/${student.id}`}>
                      <Button size="sm" variant="outline">
                        상세보기
                      </Button>
                    </Link>
                    {student.phone && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          navigator.clipboard.writeText(student.phone)
                        }
                      >
                        📞 연락처 복사
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
