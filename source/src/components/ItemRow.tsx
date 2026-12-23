"use client";
import Link from "next/link";
import { useLocale } from "@/components/LocaleProvider";
import { DATE_LOCALE } from "@/lib/i18n/locales";
import { KindChips } from "@/components/KindChips";
import { TagChips } from "@/components/TagChips";
import { VisibilityBadge } from "@/components/VisibilityBadge";
import type { ItemSummary } from "@/lib/items";

export function ItemRow({ item }: { item: ItemSummary }) {
  const locale = useLocale();
  return (
    <li>
      <Link href={`/i/${item.id}`} className="flex min-h-16 items-center gap-4 px-5 py-3.5 transition-colors hover:bg-surface">
        <KindChips kinds={item.kinds} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[15px] font-semibold">{item.title}</div>
          {item.summary && <div className="mt-0.5 truncate text-[13px] text-muted">{item.summary}</div>}
          {item.tags.length > 0 && <div className="mt-1.5"><TagChips tags={item.tags.slice(0, 5)} link={false} /></div>}
        </div>
        <VisibilityBadge value={item.effectiveVisibility} />
        <div className="hidden w-36 text-right text-xs text-muted sm:block">
          <div className="font-semibold text-text-2">{item.ownerName}</div>
          <div>{item.updatedAt.toLocaleDateString(DATE_LOCALE[locale])}</div>
        </div>
      </Link>
    </li>
  );
}

export function ItemList({ items, empty }: { items: ItemSummary[]; empty: string }) {
  if (!items.length) return <p className="empty-state p-8 text-center text-sm text-muted">{empty}</p>;
  return <ul className="card divide-y divide-[var(--border-row)] overflow-hidden">{items.map((i) => <ItemRow key={i.id} item={i} />)}</ul>;
}
