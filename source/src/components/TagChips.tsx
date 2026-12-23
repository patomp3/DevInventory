import Link from "next/link";

/** `TagChip` (ui-design §6 v2.0): แคปซูลพื้น surface ตัวอักษร secondary 12px */
export function TagChips({ tags, link = true }: { tags: { name: string; slug: string }[] | string[]; link?: boolean }) {
  if (!tags.length) return null;
  const list = tags.map((t) => (typeof t === "string" ? { name: t, slug: t } : t));
  const cls = "inline-block rounded-full bg-surface px-2.5 py-0.5 text-xs font-medium text-text-2";
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Tag">
      {list.map((t) => (
        <li key={t.slug}>{link ? <Link href={`/search?tag=${encodeURIComponent(t.slug)}`} className={`${cls} hover:bg-surface-hover hover:text-text`}>#{t.name}</Link> : <span className={cls}>#{t.name}</span>}</li>
      ))}
    </ul>
  );
}
