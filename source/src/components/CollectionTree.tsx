"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useActiveLocation } from "@/components/ActiveLocation";
import { useT } from "@/components/LocaleProvider";
import { NavIcon } from "@/components/NavIcon";
import { VisTile } from "@/components/VisIcon";
import type { TreeNode } from "@/lib/collections";
import { parseOpen, pathTo } from "@/lib/nav-tree";
import { VIS_LABEL } from "@/lib/visibility-labels";

/**
 * Collection tree แบบพับ/กาง (ui-design §4) — เริ่มต้นพับทุกชั้น
 * saved = ที่ผู้ใช้กดกางเอง (จำใน localStorage ต่อผู้ใช้) · auto = กางให้เองตามตำแหน่งที่เปิดอยู่ (ไม่จำ จะได้ไม่กางสะสมข้ามวัน)
 */
export function CollectionTree({ nodes, userKey }: { nodes: TreeNode[]; userKey: string }) {
  const path = usePathname();
  const t = useT();
  const located = useActiveLocation();
  const activeId = path.startsWith("/c/") ? path.split("/")[2] ?? null : located;
  const chain = pathTo(nodes, activeId).join(" ");
  const [saved, setSaved] = useState<string[]>([]);
  const [auto, setAuto] = useState<string[]>(() => pathTo(nodes, activeId));
  const activeRow = useRef<HTMLDivElement>(null);
  const storeKey = `di-tree:${userKey}`;

  useEffect(() => {
    try { setSaved(parseOpen(localStorage.getItem(storeKey))); } catch { /* ไม่มี localStorage: ใช้ค่าเริ่มต้น */ }
  }, [storeKey]);
  useEffect(() => {
    if (chain) setAuto((a) => [...new Set([...a, ...chain.split(" ")])]);
  }, [chain]);
  // เลื่อนเฉพาะกล่อง tree ให้เห็นแถวที่เลือก (ไม่ใช้ scrollIntoView เพราะจะเลื่อนทั้งหน้าบนจอแคบ)
  useEffect(() => {
    const row = activeRow.current, box = row?.closest<HTMLElement>("[data-tree-scroll]");
    if (!row || !box) return;
    const r = row.getBoundingClientRect(), b = box.getBoundingClientRect();
    if (r.top < b.top) box.scrollTop -= b.top - r.top + 8;
    else if (r.bottom > b.bottom) box.scrollTop += r.bottom - b.bottom + 8;
  }, [chain, auto]);

  const isOpen = (id: string) => saved.includes(id) || auto.includes(id);
  function toggle(id: string) {
    const open = isOpen(id);
    const rest = saved.filter((x) => x !== id && nodes.some((n) => n.id === x));
    const next = open ? rest : [...rest, id];
    setSaved(next);
    if (open) setAuto((a) => a.filter((x) => x !== id));
    try { localStorage.setItem(storeKey, JSON.stringify(next)); } catch { /* จำไม่ได้ก็ยังใช้งานได้ */ }
  }

  const nested = nodes.some((n) => n.parentId);
  const render = (parent: string | null, level: number): React.ReactNode =>
    nodes.filter((n) => n.parentId === parent).map((n) => {
      const active = n.id === activeId;
      const hasKids = nodes.some((k) => k.parentId === n.id);
      const open = hasKids && isOpen(n.id);
      const vis = t(VIS_LABEL[n.effectiveVisibility]);
      return (
        <li key={n.id}>
          <div ref={active ? activeRow : undefined} style={{ paddingLeft: 4 + level * 16 }}
            className={`flex min-h-10 items-center rounded-full ${active ? "bg-accent-soft font-bold text-link" : "text-text-2 hover:bg-surface"}`}>
            {hasKids ? (
              <button type="button" onClick={() => toggle(n.id)} aria-expanded={open} aria-label={t("nav.subOf", { name: n.name })}
                className="flex h-9 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted hover:text-text">
                <NavIcon name="chevron" size={14} className={open ? "rotate-90" : ""} />
              </button>
            ) : nested ? <span className="w-7 shrink-0" /> : null}
            <Link href={`/c/${n.id}`} aria-current={active ? (path === `/c/${n.id}` ? "page" : "true") : undefined} title={`${n.name} · ${vis}`}
              className="flex min-h-10 min-w-0 flex-1 items-center gap-2.5 rounded-full pl-1 pr-4 text-sm">
              <VisTile value={n.effectiveVisibility} emoji={n.icon} />
              <span className="relative min-w-0 flex-1 truncate">{n.name}<span className="sr-only"> ({vis})</span></span>
              <span className="font-mono text-xs font-normal text-muted">{n.count}</span>
            </Link>
          </div>
          {open && <ul>{render(n.id, level + 1)}</ul>}
        </li>
      );
    });
  if (!nodes.length) return <p className="px-4 text-xs text-muted">{t("nav.noCollections")}</p>;
  return <ul aria-label="Collections">{render(null, 0)}</ul>;
}
