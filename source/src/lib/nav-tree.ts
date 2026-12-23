// ส่วน pure ของ Collection tree ใน sidebar (ui-design §4) — ไม่ import db ใช้ได้ทั้ง client และ unit test
type N = { id: string; parentId: string | null };

/** id ตั้งแต่ชั้นบนสุดลงมาถึงตัวเอง · ไม่อยู่ใน tree (ไม่มีสิทธิ์เห็น/ถูกลบ) = [] */
export function pathTo(nodes: readonly N[], id: string | null): string[] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const out: string[] = [];
  for (let cur = id ? byId.get(id) : undefined; cur && !out.includes(cur.id); cur = cur.parentId ? byId.get(cur.parentId) : undefined) {
    out.unshift(cur.id);
  }
  return out;
}

/** อ่านรายการ id ที่กางไว้จาก localStorage — ค่าเสีย/ไม่มี = [] */
export function parseOpen(raw: string | null): string[] {
  try {
    const v: unknown = JSON.parse(raw ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch { return []; }
}

/**
 * ตำแหน่งของรายการสำหรับเน้นใน sidebar: "inbox" · id ของ Collection · null ถ้าผู้ใช้ไม่เห็น Collection นั้น
 * breadcrumb หยุดที่ชั้นที่ไม่มีสิทธิ์เห็น จึงไม่ส่ง id ของ Collection ที่มองไม่เห็นออกไป
 */
export function itemLocation(item: { collectionId: string | null; breadcrumb: { id: string }[] }): string | null {
  if (!item.collectionId) return "inbox";
  return item.breadcrumb.some((b) => b.id === item.collectionId) ? item.collectionId : null;
}
