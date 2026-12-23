// ทดสอบ "เปลี่ยนสิทธิ์ Collection แบบใช้กับชั้นย่อยด้วย" (design §4.4 ข้อ 8) กับ DB จริง ผ่าน lib โดยตรง (ไม่ต้องมีเซิร์ฟเวอร์)
// ใช้: npx tsx --env-file=.env scripts/e2e-cascade.ts   — สร้าง workspace ทดสอบใหม่ทุกครั้ง (audit_logs เป็น append-only จึงไม่ลบทิ้ง)
// ใช้กับ DB dev/CI เท่านั้น ห้ามรันกับ production
import pg from "pg";
import { uuidv7 } from "uuidv7";
import { createCollection, updateCollection } from "@/lib/collections";
import { createItem } from "@/lib/items";
import type { Ctx } from "@/lib/permissions";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
const c = new pg.Client({ connectionString: process.env.DATABASE_URL });
await c.connect();

let pass = 0, fail = 0;
const ok = (name: string, cond: boolean, info = "") => { if (cond) pass++; else fail++; console.log(`${cond ? "PASS" : "FAIL"} ${name}${cond ? "" : ` ${info}`}`); };
const code = async (fn: () => Promise<unknown>) => { try { await fn(); return 200; } catch (e) { return (e as { status?: number }).status ?? 500; } };
const vis = async (table: "collections" | "items", id: string) =>
  (await c.query(`SELECT visibility, effective_visibility e FROM ${table} WHERE id=$1`, [id])).rows[0] as { visibility: string; e: string };

const tag = Date.now().toString(36);
const mk = async (ws: string, role: "admin" | "member", name: string): Promise<Ctx> => {
  const id = uuidv7();
  await c.query("INSERT INTO users (id,workspace_id,email,display_name,role) VALUES ($1,$2,$3,$4,$5)", [id, ws, `cascade-${name}-${tag}@example.test`, name, role]);
  return { userId: id, workspaceId: ws, role };
};
const ws = uuidv7(), ws2 = uuidv7();
for (const [id, s] of [[ws, "a"], [ws2, "b"]]) await c.query("INSERT INTO workspaces (id,name,slug) VALUES ($1,$2,$3)", [id, `cascade ${tag}${s}`, `cascade-${tag}${s}`]);
const A = await mk(ws, "member", "owner"), B = await mk(ws, "member", "other"), D = await mk(ws, "admin", "admin"), E = await mk(ws2, "admin", "outsider");

const note = (title: string) => ({ title, summary: "", body: "x", kinds: ["note" as const], tags: [] });
// โครง: root(A, ทีมแก้ไขได้) › sub(A, ส่วนตัว) › subsub(A, inherit) ; รายการในหลายชั้น ของ A และ B
const root = await createCollection(A, { name: "root", visibility: "workspace_edit" }, null);
const sub = await createCollection(A, { name: "sub", parentId: root, visibility: "private" }, null);
const subsub = await createCollection(A, { name: "subsub", parentId: sub }, null);
const aPrivInRoot = await createItem(A, { ...note("A private in root"), collectionId: root, visibility: "private" }, null);
const aEditInSub = await createItem(A, { ...note("A edit in sub"), collectionId: sub, visibility: "workspace_edit" }, null);
const aInheritInSubsub = await createItem(A, { ...note("A inherit in subsub"), collectionId: subsub }, null);
const bEditInRoot = await createItem(B, { ...note("B edit in root"), collectionId: root, visibility: "workspace_edit" }, null);
const bPrivInRoot = await createItem(B, { ...note("B private in root"), collectionId: root, visibility: "private" }, null);

// 1) ไม่เลือก cascade: ชั้นย่อยที่ตั้งเองคงเดิม
await updateCollection(A, root, { visibility: "workspace_view" }, null);
ok("no-cascade: sub ยังเป็น private", (await vis("collections", sub)).visibility === "private");
ok("no-cascade: item ตั้งเองคงเดิม", (await vis("items", aPrivInRoot)).visibility === "private");

// 2) สิทธิ์: member อื่น 403, คนละ workspace 404, ไม่ใช่ UUID 404, admin เปิด Collection ส่วนตัวของคนอื่น 404
ok("member อื่น (ดูได้แต่จัดการไม่ได้) = 403", (await code(() => updateCollection(B, root, { visibility: "private", applyToChildren: true }, null))) === 403);
ok("คนละ workspace = 404", (await code(() => updateCollection(E, root, { visibility: "private", applyToChildren: true }, null))) === 404);
ok("id ไม่ใช่ UUID = 404", (await code(() => updateCollection(A, "nope", { applyToChildren: true }, null))) === 404);
ok("Admin กับ Collection ส่วนตัวของคนอื่น = 404", (await code(() => updateCollection(D, sub, { visibility: "workspace_view", applyToChildren: true }, null))) === 404);
ok("403 แล้วไม่มีอะไรเปลี่ยน", (await vis("items", bPrivInRoot)).visibility === "private" && (await vis("collections", root)).visibility === "workspace_view");

// 3) เจ้าของ cascade: ของตัวเองเป็น inherit ทั้งหมด, ของ B ไม่แตะ, นับข้ามเฉพาะที่มองเห็น (B private ไม่นับ)
const r = await updateCollection(A, root, { visibility: "workspace_edit", applyToChildren: true }, null);
ok("owner: ผล = 1 collection + 2 items, ข้าม 1", JSON.stringify(r.cascade) === JSON.stringify({ collections: 1, items: 2, skipped: 1 }), JSON.stringify(r.cascade));
ok("owner: sub → inherit / workspace_edit", JSON.stringify(await vis("collections", sub)) === JSON.stringify({ visibility: "inherit", e: "workspace_edit" }));
ok("owner: subsub ตามมา (effective คำนวณใหม่)", (await vis("collections", subsub)).e === "workspace_edit");
ok("owner: item private ของตัวเอง → inherit", JSON.stringify(await vis("items", aPrivInRoot)) === JSON.stringify({ visibility: "inherit", e: "workspace_edit" }));
ok("owner: item ชั้น 2 → inherit", (await vis("items", aEditInSub)).visibility === "inherit");
ok("owner: item ชั้น 3 ที่ inherit อยู่แล้วได้ค่าใหม่", (await vis("items", aInheritInSubsub)).e === "workspace_edit");
ok("owner: item ของ B (ทีมแก้ไขได้) ไม่ถูกแตะ", JSON.stringify(await vis("items", bEditInRoot)) === JSON.stringify({ visibility: "workspace_edit", e: "workspace_edit" }));
ok("owner: item ส่วนตัวของ B ไม่ถูกแตะ", JSON.stringify(await vis("items", bPrivInRoot)) === JSON.stringify({ visibility: "private", e: "private" }));

// 4) Admin cascade: เปลี่ยนของ B ที่ไม่ใช่ส่วนตัวได้ แต่ส่วนตัวของ B ไม่แตะและไม่นับ
const r2 = await updateCollection(D, root, { visibility: "private", applyToChildren: true }, null);
ok("admin: เปลี่ยนเฉพาะ item ทีมของ B, ข้าม 0", JSON.stringify(r2.cascade) === JSON.stringify({ collections: 0, items: 1, skipped: 0 }), JSON.stringify(r2.cascade));
ok("admin: item ทีมของ B → inherit/private", JSON.stringify(await vis("items", bEditInRoot)) === JSON.stringify({ visibility: "inherit", e: "private" }));
ok("admin: item ส่วนตัวของ B ยังเป็นของ B เดิม", (await vis("items", bPrivInRoot)).visibility === "private");

// 5) audit: ทุกชิ้นที่เปลี่ยนมี audit พร้อม cascadeFrom
const au = await c.query("SELECT count(*)::int n FROM audit_logs WHERE workspace_id=$1 AND after->>'cascadeFrom'=$2", [ws, root]);
ok("audit ต่อชิ้นพร้อม cascadeFrom = 4", au.rows[0].n === 4, String(au.rows[0].n));

await c.end();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
