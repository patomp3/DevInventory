"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useT } from "@/components/LocaleProvider";
import { api, PermissionDialog } from "@/components/PermissionDialog";
import { Alert, Button, Dialog, Field } from "@/components/ui";
import type { Effective, Setting } from "@/lib/permissions";
import { pushFresh } from "@/lib/nav-refresh";

export function CollectionActions({ id, name, visibility, effective, hasParent }: { id: string; name: string; visibility: Setting; effective: Effective; hasParent: boolean }) {
  const router = useRouter();
  const t = useT();
  const [dlg, setDlg] = useState<"perm" | "rename" | "delete" | "cascadeDone" | null>(null);
  const [done, setDone] = useState<{ collections: number; items: number; skipped: number } | null>(null);
  const [val, setVal] = useState(name);
  const [err, setErr] = useState("");
  const close = () => { setDlg(null); setErr(""); };
  return (
    <>
      <Button variant="secondary" onClick={() => setDlg("perm")}>{t("vis.changePerm")}</Button>
      <Button variant="ghost" onClick={() => setDlg("rename")}>{t("coll.rename")}</Button>
      <Button variant="ghost" className="text-red-300" onClick={() => setDlg("delete")}>{t("common.delete")}</Button>

      {dlg === "perm" && (
        <PermissionDialog title={t("coll.permTitle")} current={visibility} effective={effective} canInherit={hasParent}
          widerWarning={t("coll.permWarn")} cascade
          onClose={close}
          onSave={async (v, applyToChildren) => {
            const r = await api(`/api/v1/collections/${id}`, "PATCH", { visibility: v, ...(applyToChildren && { applyToChildren: true }) });
            if (!r.ok) return r.error;
            router.refresh();
            if (r.data.cascade) { setDone(r.data.cascade); setDlg("cascadeDone"); } else close();
          }} />
      )}
      {dlg === "cascadeDone" && done && (
        <Dialog title={t("coll.cascadeDoneTitle")} onClose={close} width={460}>
          <div className="space-y-4">
            <p className="text-sm text-text-2">{t("coll.cascadeDone", { c: done.collections, i: done.items })}</p>
            {done.skipped > 0 && <Alert tone="warn">{t("coll.cascadeSkipped", { n: done.skipped })}</Alert>}
            <div className="flex justify-end"><Button onClick={close}>{t("common.close")}</Button></div>
          </div>
        </Dialog>
      )}
      {dlg === "rename" && (
        <Dialog title={t("coll.renameTitle")} onClose={close} width={460}>
          <form className="space-y-4" onSubmit={async (e) => {
            e.preventDefault();
            const r = await api(`/api/v1/collections/${id}`, "PATCH", { name: val });
            if (!r.ok) return setErr(r.error!);
            close(); router.refresh();
          }}>
            {err && <Alert>{err}</Alert>}
            <Field label={t("common.name")} required maxLength={100} value={val} onChange={(e) => setVal(e.target.value)} />
            <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={close}>{t("common.cancel")}</Button><Button type="submit" disabled={!val.trim()}>{t("common.save")}</Button></div>
          </form>
        </Dialog>
      )}
      {dlg === "delete" && (
        <Dialog title={t("coll.deleteTitle")} onClose={close} width={460}>
          <div className="space-y-4">
            {err && <Alert>{err}</Alert>}
            <p className="text-sm text-text-2">{t("coll.deleteBody", { name })}</p>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={close}>{t("common.cancel")}</Button>
              <Button variant="danger" onClick={async () => {
                const r = await api(`/api/v1/collections/${id}`, "DELETE");
                if (!r.ok) return setErr(r.error!);
                pushFresh(router, "/");
              }}>{t("common.delete")}</Button>
            </div>
          </div>
        </Dialog>
      )}
    </>
  );
}
