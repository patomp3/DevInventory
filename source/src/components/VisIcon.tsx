import type { Setting } from "@/lib/permissions";

/**
 * ไอคอนระดับสิทธิ์ (ui-design §6 v2.0) — SVG เส้น แยกทั้งรูปทรงและสี (ไม่พึ่งสีอย่างเดียว):
 * ส่วนตัว = แม่กุญแจ (ส้ม) · ทีมดูได้ = ดวงตา (คราม) · ทีมแก้ไขได้ = ดินสอ (เขียว) · ตาม Collection = ลูกศรสืบทอด (เทา)
 * สีมาจาก token --vis-* ใน globals.css · ใช้คู่กับข้อความเสมอ หรือใส่ label ผ่าน title/aria ที่ตัวครอบ
 */
const PATHS: Record<Setting, React.ReactNode> = {
  private: (
    <>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
      <path d="M12 15v2" />
    </>
  ),
  workspace_view: (
    <>
      <path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.8" />
    </>
  ),
  workspace_edit: (
    <>
      <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z" />
      <path d="m13.5 6.5 4 4" />
    </>
  ),
  inherit: (
    <>
      <path d="M6 4v8a4 4 0 0 0 4 4h9" />
      <path d="m15 12 4 4-4 4" />
    </>
  ),
};

const COLOR: Record<Setting, string> = {
  private: "text-[var(--vis-private)]",
  workspace_view: "text-[var(--vis-view)]",
  workspace_edit: "text-[var(--vis-edit)]",
  inherit: "text-muted",
};
const TILE: Record<Setting, string> = {
  private: "bg-[var(--vis-private-soft)]",
  workspace_view: "bg-[var(--vis-view-soft)]",
  workspace_edit: "bg-[var(--vis-edit-soft)]",
  inherit: "bg-surface",
};

/** ไอคอนเปล่า (ใช้ในป้ายสิทธิ์/ตัวเลือก) */
export function VisIcon({ value, size = 14, className = "" }: { value: Setting; size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden fill="none" stroke="currentColor" strokeWidth={2.2}
      strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${COLOR[value]} ${className}`}>
      {PATHS[value]}
    </svg>
  );
}

/** ไอคอนในกรอบสี่เหลี่ยมมุมมนพื้นสีอ่อน (ใช้ใน sidebar ข้างชื่อ Collection) — ถ้ามี emoji ที่ตั้งเองจะแสดง emoji แทนแต่ยังคงสีพื้นตามสิทธิ์ */
export function VisTile({ value, emoji, size = 24 }: { value: Setting; emoji?: string | null; size?: number }) {
  return (
    <span aria-hidden style={{ width: size, height: size }}
      className={`inline-flex shrink-0 items-center justify-center rounded-lg ${TILE[value]}`}>
      {emoji ? <span className="text-[13px] leading-none">{emoji}</span> : <VisIcon value={value} size={Math.round(size * 0.6)} />}
    </span>
  );
}
