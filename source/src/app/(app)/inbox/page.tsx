import { ItemList } from "@/components/ItemRow";
import { requireCtx } from "@/lib/auth/session";
import { listItems } from "@/lib/items";
import { getT } from "@/lib/i18n/server";

export default async function Page() {
  const { ctx } = await requireCtx();
  const { t } = await getT();
  const items = await listItems(ctx, { kind: "inbox" });
  return (
    <>
      <h1 className="page-title">{t("nav.inbox")}</h1>
      <p className="mb-6 mt-1.5 text-base text-muted">{t("inbox.desc")}</p>
      <ItemList items={items} empty={t("common.noItems")} />
    </>
  );
}
