// เปิดให้ Better Auth ตอบเฉพาะ get-session และ sign-out
// ส่วน login/สมัคร/เปลี่ยนรหัสผ่านผ่าน /api/v1/auth/* ที่เรา throttle และบันทึก audit เอง
import { audit } from "@/lib/audit";
import { getAuth } from "@/lib/auth";
import { getSessionUser } from "@/lib/auth/session";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const ALLOWED = new Set(["GET /api/auth/get-session", "POST /api/auth/sign-out"]);

async function handle(req: Request) {
  const key = `${req.method} ${new URL(req.url).pathname}`;
  if (!ALLOWED.has(key)) return new Response("Not Found", { status: 404 });
  if (key !== "POST /api/auth/sign-out") return getAuth().handler(req);

  // design §11: บันทึก auth.logout — อ่านผู้ใช้ก่อน เพราะหลัง sign-out session หายแล้ว
  const u = await getSessionUser().catch(() => null);
  const res = await getAuth().handler(req);
  if (u && res.ok) {
    await audit(db(), req, {
      workspaceId: u.workspaceId, actorId: u.id, action: "auth.logout", targetType: "user", targetId: u.id, after: { method: "password" },
    });
  }
  return res;
}

export { handle as GET, handle as POST };
