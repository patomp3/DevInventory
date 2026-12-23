"use client";
import { useT } from "@/components/LocaleProvider";
import { VIS_LABEL } from "@/lib/visibility-labels";
import { VisIcon } from "@/components/VisIcon";
import type { Setting } from "@/lib/permissions";

export function VisibilityBadge({ value }: { value: Setting }) {
  const t = useT();
  return <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs text-muted" title={t(VIS_LABEL[value])}><VisIcon value={value} size={14} />{t(VIS_LABEL[value])}</span>;
}
