"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useT } from "@/components/LocaleProvider";
import { api } from "@/components/PermissionDialog";
import { Alert, Button, Dialog, Field } from "@/components/ui";
import { VIS_LABEL } from "@/lib/visibility-labels";
import type { Setting } from "@/lib/permissions";
import { pushFresh } from "@/lib/nav-refresh";

/** สร้าง Collection ใหม่ (หรือ sub-collection ถ้ามี parentId) */
export function NewCollectionButton({ parentId, label = "+ Collection", variant = "ghost" }: { parentId?: string; label?: string; variant?: "ghost" | "secondary" }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [vis, setVis] = useState<Setting>(parentId ? "inherit" : "workspace_view");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const t = useT();
  const opts: Setting[] = [...(parentId ? (["inherit"] as const) : []), "private", "workspace_view", "workspace_edit"];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr("");
    const r = await api("/api/v1/collections", "POST", { name, parentId: parentId ?? null, visibility: vis });
    if (!r.ok) { setErr(r.error!); setBusy(false); return; }
    setOpen(false); setName(""); setBusy(false);
    pushFresh(router, `/c/${r.data.id}`);
  }
  return (
    <>
      <Button variant={variant} className="btn-sm" onClick={() => setOpen(true)}>{label}</Button>
      {open && (
        <Dialog title={parentId ? t("coll.createSub") : t("coll.create")} onClose={() => setOpen(false)} width={460}>
          <form onSubmit={submit} className="space-y-4">
            {err && <Alert>{err}</Alert>}
            <Field label={t("common.name")} required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />
            <div className="space-y-1.5">
              <label htmlFor="cvis" className="text-[13px] font-semibold text-text-2">{t("vis.level")}</label>
              <select id="cvis" value={vis} onChange={(e) => setVis(e.target.value as Setting)} className="input">
                {opts.map((o) => <option key={o} value={o}>{t(VIS_LABEL[o])}</option>)}
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setOpen(false)}>{t("common.cancel")}</Button>
              <Button type="submit" disabled={busy || !name.trim()}>{t("common.create")}</Button>
            </div>
          </form>
        </Dialog>
      )}
    </>
  );
}
