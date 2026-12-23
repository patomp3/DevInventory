"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { refreshIfPending } from "@/lib/nav-refresh";
import { useActiveLocation } from "@/components/ActiveLocation";
import { NavIcon } from "@/components/NavIcon";
import { CollectionTree } from "@/components/CollectionTree";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { useT } from "@/components/LocaleProvider";
import { SearchButton } from "@/components/CommandPalette";
import { NewCollectionButton } from "@/components/CollectionDialog";
import type { TreeNode } from "@/lib/collections";

type U = { id: string; displayName: string; email: string; role: "admin" | "member" };

export function AppShell({ user, tree, children }: { user: U; tree: TreeNode[]; children: React.ReactNode }) {
  const path = usePathname();
  const t = useT();
  const router = useRouter();
  // หลังเปลี่ยนหน้าด้วย pushFresh() ให้ดึง layout ใหม่ (sidebar tree + จำนวน) — ดู src/lib/nav-refresh.ts
  useEffect(() => refreshIfPending(router, path), [router, path]);
  const located = useActiveLocation();
  const inAdmin = path.startsWith("/admin");
  const [adminOpen, setAdminOpen] = useState(inAdmin);
  useEffect(() => { if (inAdmin) setAdminOpen(true); }, [inAdmin]);
  const rowCls = (active: boolean) =>
    `flex min-h-10 w-full cursor-pointer items-center gap-3 rounded-full px-4 text-left text-sm ${active ? "bg-accent-soft font-bold text-link" : "text-text-2 hover:bg-surface"}`;
  const item = (href: string, label: string, icon?: React.ComponentProps<typeof NavIcon>["name"], here = false) => {
    const onPage = href === "/" ? path === "/" : path.startsWith(href);
    return (
      <Link href={href} aria-current={onPage ? "page" : here ? "true" : undefined} className={rowCls(onPage || here)}>
        {icon && <NavIcon name={icon} />}
        {label}
      </Link>
    );
  };
  async function logout() {
    await fetch("/api/auth/sign-out", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
    window.location.href = "/login";
  }
  return (
    <div className="flex min-h-screen flex-wrap min-[848px]:flex-nowrap">
      {/* จอกว้าง: sidebar ติดหน้าจอ เลื่อนเฉพาะ Collection tree · จอเตี้ยมาก: tree เหลืออย่างน้อย 128px แล้ว sidebar ทั้งแถบเลื่อนเอง */}
      <aside className="flex flex-[0_0_272px] flex-col bg-sidebar px-3 py-5 min-[848px]:sticky min-[848px]:top-0 min-[848px]:h-dvh min-[848px]:self-start min-[848px]:overflow-y-auto min-[848px]:[scrollbar-width:thin] min-[848px]:border-r min-[848px]:border-[var(--border-nav)]">
        <Link href="/" className="mb-5 flex shrink-0 items-center gap-2.5 px-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-ink font-mono text-xs font-bold text-on-ink">DI</div>
          <span className="text-base font-bold">Dev Inventory</span>
        </Link>
        <nav className="shrink-0 space-y-0.5" aria-label={t("nav.main")}>
          {item("/", t("nav.home"), "home")}
          {item("/mine", t("nav.mine"), "mine")}
          {item("/inbox", t("nav.inbox"), "inbox", located === "inbox")}
        </nav>
        <div className="mb-1 mt-4 flex shrink-0 items-center justify-between border-t border-[var(--border-nav)] pl-4 pt-3">
          <p className="text-xs font-bold uppercase tracking-wide text-muted">{t("nav.collections")}</p>
          <NewCollectionButton />
        </div>
        <nav data-tree-scroll aria-label={t("nav.collections")} className="relative -mx-1 min-h-32 flex-1 overflow-y-auto [scrollbar-width:thin] px-1 py-0.5">
          <CollectionTree nodes={tree} userKey={user.id} />
        </nav>
        <nav className="mt-3 shrink-0 space-y-0.5 border-t border-[var(--border-nav)] pt-3" aria-label={t("nav.other")}>
          {item("/trash", t("nav.trash"), "trash")}
          {user.role === "admin" && (
            <>
              <button type="button" onClick={() => setAdminOpen((o) => !o)} aria-expanded={adminOpen} aria-controls="nav-admin"
                className={rowCls(false)}>
                <NavIcon name="admin" />
                <span className="flex-1">{t("nav.admin")}</span>
                <NavIcon name="chevron" size={14} className={`text-muted ${adminOpen ? "rotate-90" : ""}`} />
              </button>
              <div id="nav-admin" hidden={!adminOpen} className="ml-6 space-y-0.5 border-l border-[var(--border)] pl-1.5">
                {item("/admin/users", t("nav.admin.users"))}
                {item("/admin/private-items", t("nav.admin.privateItems"))}
                {item("/admin/audit", t("nav.admin.audit"))}
                {item("/admin/settings", t("nav.admin.settings"))}
              </div>
            </>
          )}
        </nav>
      </aside>
      <div className="min-w-0 flex-[999_1_560px]">
        <header className="sticky top-0 z-30 flex min-h-16 flex-wrap items-center gap-x-4 gap-y-2 border-b border-[var(--border-nav)] bg-bg/95 px-10 py-2.5 backdrop-blur">
          <div className="flex flex-wrap items-center gap-3">
            <SearchButton userKey={user.id} />
            <Link href="/new" className="btn btn-primary btn-sm">{t("header.new")}</Link>
          </div>
          {/* มุมขวา 2×2: บน = ชื่อผู้ใช้ + ออกจากระบบ · ล่าง = เปลี่ยนรหัสผ่าน + ธงสลับภาษา (อยู่ใต้ปุ่มออกจากระบบ) */}
          <div className="ml-auto grid grid-cols-[auto_auto] items-center justify-items-end gap-x-3 gap-y-1">
            <div className="text-right text-xs leading-tight">
              <div className="font-bold text-text">{user.displayName}</div>
              <div className="text-muted">{user.email}</div>
            </div>
            <button onClick={logout} className="btn btn-secondary btn-xs">{t("header.logout")}</button>
            <Link href="/change-password" className="text-xs text-muted hover:text-text">{t("header.changePassword")}</Link>
            <div className="flex items-start gap-2"><ThemeSwitcher /><LanguageSwitcher /></div>
          </div>
        </header>
        <main className="px-10 pb-14 pt-8">{children}</main>
      </div>
    </div>
  );
}
