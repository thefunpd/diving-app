"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  DIVING_TYPES,
  ORGANIZATIONS,
  COURSES,
  LICENSE_LEVELS,
  STUDENT_STATUSES,
  STATUS_LABELS,
} from "@/lib/constants";

type StudentData = {
  id?: string;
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
};

const empty: StudentData = {
  name: "",
  phone: "",
  email: "",
  divingType: "스쿠버",
  organization: "PADI",
  course: "",
  licenseLevel: "",
  totalFee: 0,
  paidAmount: 0,
  remainingDays: 0,
  status: "ACTIVE",
  notes: "",
};

export default function StudentForm({
  initial,
}: {
  initial?: StudentData;
}) {
  const router = useRouter();
  const [form, setForm] = useState<StudentData>(initial || empty);
  const [customOrg, setCustomOrg] = useState(
    initial && !["PADI", "SSI", "AIDA"].includes(initial.organization)
      ? initial.organization
      : ""
  );
  const [useCustomOrg, setUseCustomOrg] = useState(
    initial ? !["PADI", "SSI", "AIDA"].includes(initial.organization) : false
  );
  const [customCourse, setCustomCourse] = useState("");
  const [useCustomCourse, setUseCustomCourse] = useState(false);
  const [customLicense, setCustomLicense] = useState("");
  const [useCustomLicense, setUseCustomLicense] = useState(false);
  const [saving, setSaving] = useState(false);

  const org = useCustomOrg ? customOrg : form.organization;
  const courses = COURSES[form.organization] || [];
  const licenses = LICENSE_LEVELS[form.organization] || [];

  const set = (key: keyof StudentData, value: string | number | null) =>
    setForm((prev) => ({ ...prev, [key]: value ?? "" }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const data = {
      ...form,
      organization: useCustomOrg ? customOrg : form.organization,
      course: useCustomCourse ? customCourse : form.course,
      licenseLevel: useCustomLicense ? customLicense : form.licenseLevel,
    };

    const url = initial?.id ? `/api/students/${initial.id}` : "/api/students";
    const method = initial?.id ? "PUT" : "POST";

    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    router.push(initial?.id ? `/students/${initial.id}` : "/students");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>이름 *</Label>
          <Input
            required
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
          />
        </div>
        <div>
          <Label>연락처</Label>
          <Input
            value={form.phone}
            onChange={(e) => set("phone", e.target.value)}
            placeholder="010-0000-0000"
          />
        </div>
        <div>
          <Label>이메일</Label>
          <Input
            type="email"
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
          />
        </div>
        <div>
          <Label>상태</Label>
          <Select value={form.status} onValueChange={(v) => set("status", v)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STUDENT_STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {STATUS_LABELS[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>다이빙 종류</Label>
          <Select
            value={form.divingType}
            onValueChange={(v) => set("divingType", v)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DIVING_TYPES.map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>단체</Label>
          {useCustomOrg ? (
            <div className="flex gap-2">
              <Input
                value={customOrg}
                onChange={(e) => setCustomOrg(e.target.value)}
                placeholder="단체명 직접 입력"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setUseCustomOrg(false)}
              >
                목록
              </Button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Select
                value={form.organization}
                onValueChange={(v) => {
                  set("organization", v);
                  set("course", "");
                  set("licenseLevel", "");
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ORGANIZATIONS.map((o) => (
                    <SelectItem key={o} value={o}>
                      {o}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setUseCustomOrg(true)}
              >
                직접입력
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>과정 (코스)</Label>
          {useCustomCourse || useCustomOrg ? (
            <div className="flex gap-2">
              <Input
                value={useCustomCourse ? customCourse : form.course}
                onChange={(e) => {
                  if (useCustomCourse) setCustomCourse(e.target.value);
                  else set("course", e.target.value);
                }}
                placeholder="과정명 직접 입력"
              />
              {!useCustomOrg && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setUseCustomCourse(false)}
                >
                  목록
                </Button>
              )}
            </div>
          ) : (
            <div className="flex gap-2">
              <Select
                value={form.course}
                onValueChange={(v) => set("course", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="선택" />
                </SelectTrigger>
                <SelectContent>
                  {courses.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setUseCustomCourse(true)}
              >
                직접입력
              </Button>
            </div>
          )}
        </div>
        <div>
          <Label>라이센스 레벨</Label>
          {useCustomLicense || useCustomOrg ? (
            <div className="flex gap-2">
              <Input
                value={useCustomLicense ? customLicense : form.licenseLevel}
                onChange={(e) => {
                  if (useCustomLicense) setCustomLicense(e.target.value);
                  else set("licenseLevel", e.target.value);
                }}
                placeholder="레벨 직접 입력"
              />
              {!useCustomOrg && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setUseCustomLicense(false)}
                >
                  목록
                </Button>
              )}
            </div>
          ) : (
            <div className="flex gap-2">
              <Select
                value={form.licenseLevel}
                onValueChange={(v) => set("licenseLevel", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="선택" />
                </SelectTrigger>
                <SelectContent>
                  {licenses.map((l) => (
                    <SelectItem key={l} value={l}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setUseCustomLicense(true)}
              >
                직접입력
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label>총 비용 (원)</Label>
          <Input
            type="number"
            value={form.totalFee}
            onChange={(e) => set("totalFee", parseInt(e.target.value) || 0)}
          />
        </div>
        <div>
          <Label>납부액 (원)</Label>
          <Input
            type="number"
            value={form.paidAmount}
            onChange={(e) => set("paidAmount", parseInt(e.target.value) || 0)}
          />
        </div>
        <div>
          <Label>잔여 수업일</Label>
          <Input
            type="number"
            value={form.remainingDays}
            onChange={(e) =>
              set("remainingDays", parseInt(e.target.value) || 0)
            }
          />
        </div>
      </div>

      <div>
        <Label>메모</Label>
        <Textarea
          value={form.notes}
          onChange={(e) => set("notes", e.target.value)}
          rows={3}
        />
      </div>

      <div className="flex gap-3">
        <Button type="submit" disabled={saving}>
          {saving ? "저장중..." : initial?.id ? "수정" : "등록"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          취소
        </Button>
      </div>
    </form>
  );
}
