import Link from "next/link";
import { getT } from "@/lib/i18n/server";

// ui-design §1.1: หน้า 404 / ไม่มีสิทธิ์ ใช้ข้อความเดียว (ห้ามแยกสาเหตุ — design.md §7.4)
export default async function NotFound() {
  const { t } = await getT();
  return (
    <main className="flex min-h-screen items-center justify-center bg-bg p-6">
      <div className="w-full max-w-md card p-8 text-center">
        <p className="font-mono text-3xl font-semibold text-link">404</p>
        <h1 className="mt-3 text-lg font-semibold text-text">{t("page.notFound")}</h1>
        <Link href="/" className="btn btn-primary mt-6">
          {t("page.backHome")}
        </Link>
      </div>
    </main>
  );
}
