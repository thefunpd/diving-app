"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { STATUS_LABELS } from "@/lib/constants";

type Student = {
  id: string;
  name: string;
  phone: string;
  divingType: string;
  organization: string;
  course: string;
  licenseLevel: string;
  remainingDays: number;
  status: string;
  sessions: { date: string; content: string }[];
};

const statusColor: Record<string, string> = {
  ACTIVE: "bg-green-100 text-green-800",
  COMPLETED: "bg-blue-100 text-blue-800",
  PAUSED: "bg-yellow-100 text-yellow-800",
};

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");

  const fetchStudents = useCallback(async () => {
    const params = new URLSearchParams({ page: String(page) });
    if (search) params.set("search", search);
    if (statusFilter) params.set("status", statusFilter);
    if (typeFilter) params.set("divingType", typeFilter);

    const res = await fetch(`/api/students?${params}`);
    const data = await res.json();
    setStudents(data.students);
    setTotal(data.total);
    setTotalPages(data.totalPages);
  }, [page, search, statusFilter, typeFilter]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">학생 관리</h1>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">총 {total}명</span>
          <Link href="/students/new">
            <Button>+ 학생 등록</Button>
          </Link>
        </div>
      </div>

      <div className="flex gap-3 mb-4">
        <Input
          placeholder="이름, 연락처, 이메일 검색..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="max-w-xs"
        />
        <Select
          value={statusFilter}
          onValueChange={(v) => {
            setStatusFilter(v === "ALL" ? "" : v ?? "");
            setPage(1);
          }}
        >
          <SelectTrigger className="w-32">
            <SelectValue placeholder="상태" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">전체</SelectItem>
            <SelectItem value="ACTIVE">수업중</SelectItem>
            <SelectItem value="COMPLETED">수료</SelectItem>
            <SelectItem value="PAUSED">일시정지</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={typeFilter}
          onValueChange={(v) => {
            setTypeFilter(v === "ALL" ? "" : v ?? "");
            setPage(1);
          }}
        >
          <SelectTrigger className="w-36">
            <SelectValue placeholder="다이빙 종류" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">전체</SelectItem>
            <SelectItem value="스쿠버">스쿠버</SelectItem>
            <SelectItem value="프리다이빙">프리다이빙</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>이름</TableHead>
              <TableHead>종류</TableHead>
              <TableHead>단체</TableHead>
              <TableHead>과정</TableHead>
              <TableHead>라이센스</TableHead>
              <TableHead className="text-center">잔여일</TableHead>
              <TableHead>상태</TableHead>
              <TableHead>최근 수업</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                  등록된 학생이 없습니다
                </TableCell>
              </TableRow>
            ) : (
              students.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>
                    <Link
                      href={`/students/${s.id}`}
                      className="font-medium text-blue-600 hover:underline"
                    >
                      {s.name}
                    </Link>
                  </TableCell>
                  <TableCell>{s.divingType}</TableCell>
                  <TableCell>{s.organization}</TableCell>
                  <TableCell className="max-w-32 truncate">{s.course}</TableCell>
                  <TableCell className="max-w-32 truncate">{s.licenseLevel}</TableCell>
                  <TableCell className="text-center">
                    <span
                      className={
                        s.remainingDays <= 2
                          ? "text-red-600 font-bold"
                          : ""
                      }
                    >
                      {s.remainingDays}일
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={statusColor[s.status]}>
                      {STATUS_LABELS[s.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground max-w-40 truncate">
                    {s.sessions[0]
                      ? `${new Date(s.sessions[0].date).toLocaleDateString("ko-KR")} - ${s.sessions[0].content.slice(0, 20)}`
                      : "-"}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-4">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            이전
          </Button>
          <span className="text-sm py-1.5">
            {page} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage(page + 1)}
          >
            다음
          </Button>
        </div>
      )}
    </div>
  );
}
