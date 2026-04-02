"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type SessionData = {
  id?: string;
  studentId: string;
  date: string;
  duration: number;
  content: string;
  comment: string;
  summary: string;
  nextPlan: string;
};

export default function SessionForm({
  studentId,
  studentName,
  initial,
  onSaved,
  onCancel,
}: {
  studentId: string;
  studentName: string;
  initial?: SessionData;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<SessionData>(
    initial || {
      studentId,
      date: new Date().toISOString().slice(0, 10),
      duration: 60,
      content: "",
      comment: "",
      summary: "",
      nextPlan: "",
    }
  );
  const [saving, setSaving] = useState(false);

  const set = (key: keyof SessionData, value: string | number) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  function generateMessage() {
    const msg = `안녕하세요 ${studentName}님! 🤿

오늘 수업 내용 정리해드립니다.

📋 수업 내용:
${form.content}

💬 코멘트:
${form.comment}

📌 다음 수업 계획:
${form.nextPlan || "다음 수업에서 안내드리겠습니다."}

수고하셨습니다! 다음 수업도 화이팅! 💪`;
    set("summary", msg);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const url = initial?.id ? `/api/sessions/${initial.id}` : "/api/sessions";
    const method = initial?.id ? "PUT" : "POST";

    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    setSaving(false);
    onSaved();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>수업일</Label>
          <Input
            type="date"
            value={form.date}
            onChange={(e) => set("date", e.target.value)}
          />
        </div>
        <div>
          <Label>수업 시간 (분)</Label>
          <Input
            type="number"
            value={form.duration}
            onChange={(e) => set("duration", parseInt(e.target.value) || 60)}
          />
        </div>
      </div>

      <div>
        <Label>수업 내용</Label>
        <Textarea
          value={form.content}
          onChange={(e) => set("content", e.target.value)}
          rows={3}
          placeholder="오늘 진행한 수업 내용을 적어주세요"
        />
      </div>

      <div>
        <Label>강사 코멘트</Label>
        <Textarea
          value={form.comment}
          onChange={(e) => set("comment", e.target.value)}
          rows={2}
          placeholder="학생에 대한 코멘트, 주의사항 등"
        />
      </div>

      <div>
        <Label>다음 수업 계획</Label>
        <Textarea
          value={form.nextPlan}
          onChange={(e) => set("nextPlan", e.target.value)}
          rows={2}
          placeholder="다음 수업에서 할 내용"
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <Label>학생에게 보낼 메시지</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={generateMessage}
          >
            자동 생성
          </Button>
        </div>
        <Textarea
          value={form.summary}
          onChange={(e) => set("summary", e.target.value)}
          rows={8}
          placeholder="'자동 생성' 버튼을 누르거나 직접 작성하세요"
        />
        {form.summary && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-2"
            onClick={() => navigator.clipboard.writeText(form.summary)}
          >
            📋 메시지 복사
          </Button>
        )}
      </div>

      <div className="flex gap-3">
        <Button type="submit" disabled={saving}>
          {saving ? "저장중..." : initial?.id ? "수정" : "세션 추가"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          취소
        </Button>
      </div>
    </form>
  );
}
