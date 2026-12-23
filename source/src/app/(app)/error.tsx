"use client";

import { useT } from "@/components/LocaleProvider";

// ui-design §1.1: สถานะ error = แถบแจ้งเตือน + ปุ่ม "ลองใหม่" (แสดงใน app shell เดิม ไม่เปิดเผยรายละเอียด error)
export default function AppError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useT();
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-300/40 bg-red-500/10 p-4">
      <p className="text-sm text-red-200">{t("page.error")}</p>
      <button onClick={reset} className="btn btn-secondary">
        {t("page.retry")}
      </button>
    </div>
  );
}
