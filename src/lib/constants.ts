export const DIVING_TYPES = ["스쿠버", "프리다이빙"] as const;

export const ORGANIZATIONS = ["PADI", "SSI", "AIDA"] as const;

export const COURSES: Record<string, string[]> = {
  PADI: [
    "Open Water Diver",
    "Advanced Open Water Diver",
    "Rescue Diver",
    "Divemaster",
    "Instructor",
    "EFR (Emergency First Response)",
    "Specialty Diver",
  ],
  SSI: [
    "Open Water Diver",
    "Advanced Adventurer",
    "Stress & Rescue",
    "Dive Guide",
    "Divemaster",
    "Instructor",
    "Specialty Diver",
  ],
  AIDA: [
    "AIDA 1 (입문)",
    "AIDA 2 (초급)",
    "AIDA 3 (중급)",
    "AIDA 4 (상급)",
    "AIDA Instructor",
  ],
};

export const LICENSE_LEVELS: Record<string, string[]> = {
  PADI: [
    "OW (Open Water)",
    "AOW (Advanced Open Water)",
    "Rescue Diver",
    "Divemaster",
    "OWSI (Instructor)",
    "MSDT",
    "IDC Staff Instructor",
    "Course Director",
  ],
  SSI: [
    "Open Water Diver",
    "Advanced Open Water Diver",
    "Stress & Rescue Diver",
    "Dive Guide",
    "Divemaster",
    "Instructor",
  ],
  AIDA: [
    "AIDA 1",
    "AIDA 2",
    "AIDA 3",
    "AIDA 4",
    "AIDA Instructor",
  ],
};

export const STUDENT_STATUSES = ["ACTIVE", "COMPLETED", "PAUSED"] as const;

export const STATUS_LABELS: Record<string, string> = {
  ACTIVE: "수업중",
  COMPLETED: "수료",
  PAUSED: "일시정지",
};
