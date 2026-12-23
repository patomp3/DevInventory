import { describe, expect, it } from "vitest";
import {
  canEdit, canManage, canManageTrashed, canTransfer, canView, cascadeDecision, resolveEffective,
  type Ctx, type Effective, type Resource,
} from "@/lib/permissions";

const WS = "ws-1";
const owner: Ctx = { userId: "u-owner", workspaceId: WS, role: "member" };
const member: Ctx = { userId: "u-member", workspaceId: WS, role: "member" };
const admin: Ctx = { userId: "u-admin", workspaceId: WS, role: "admin" };
const outsider: Ctx = { userId: "u-out", workspaceId: "ws-2", role: "admin" };

const item = (v: Effective, extra: Partial<Resource> = {}): Resource => ({
  workspaceId: WS, ownerId: owner.userId, effectiveVisibility: v, deletedAt: null, ...extra,
});

describe("matrix design.md §4.3", () => {
  // [visibility, ctx, view, edit, manage]
  const rows: [Effective, string, Ctx, boolean, boolean, boolean][] = [
    ["private", "owner", owner, true, true, true],
    ["private", "member", member, false, false, false],
    ["private", "admin", admin, false, false, false],
    ["workspace_view", "owner", owner, true, true, true],
    ["workspace_view", "member", member, true, false, false],
    ["workspace_view", "admin", admin, true, true, true],
    ["workspace_edit", "member", member, true, true, false],
    ["workspace_edit", "admin", admin, true, true, true],
  ];
  for (const [vis, who, ctx, v, e, m] of rows) {
    it(`${vis} / ${who}`, () => {
      expect(canView(ctx, item(vis))).toBe(v);
      expect(canEdit(ctx, item(vis))).toBe(e);
      expect(canManage(ctx, item(vis))).toBe(m);
    });
  }

  it("ข้าม workspace ไม่ได้แม้เป็น admin", () => {
    for (const vis of ["private", "workspace_view", "workspace_edit"] as const) {
      expect(canView(outsider, item(vis))).toBe(false);
      expect(canEdit(outsider, item(vis))).toBe(false);
    }
  });

  it("รายการในถังขยะไม่มีใครเห็น แม้เป็นเจ้าของ", () => {
    const trashed = item("workspace_edit", { deletedAt: new Date() });
    expect(canView(owner, trashed)).toBe(false);
    expect(canEdit(owner, trashed)).toBe(false);
    expect(canManage(admin, trashed)).toBe(false);
  });
});

describe("canTransfer (D6)", () => {
  const ok = { ownerDisabled: false, newOwnerId: "u-member", newOwnerActive: true };
  it("เฉพาะ Admin", () => {
    expect(canTransfer(member, item("workspace_view"), ok)).toBe(false);
    expect(canTransfer(admin, item("workspace_view"), ok)).toBe(true);
  });
  it("รายการส่วนตัวโอนได้เมื่อเจ้าของถูกปิดบัญชีเท่านั้น", () => {
    expect(canTransfer(admin, item("private"), ok)).toBe(false);
    expect(canTransfer(admin, item("private"), { ...ok, ownerDisabled: true })).toBe(true);
  });
  it("Admin โอนรายการส่วนตัวให้ตัวเองไม่ได้", () => {
    expect(canTransfer(admin, item("private"), { ownerDisabled: true, newOwnerId: admin.userId, newOwnerActive: true })).toBe(false);
  });
  it("ผู้รับต้อง active และไม่ใช่เจ้าของเดิม", () => {
    expect(canTransfer(admin, item("workspace_view"), { ...ok, newOwnerActive: false })).toBe(false);
    expect(canTransfer(admin, item("workspace_view"), { ...ok, newOwnerId: owner.userId })).toBe(false);
  });
});

describe("resolveEffective (§4.4)", () => {
  it("ค่าที่ตั้งเองชนะเสมอ", () => {
    expect(resolveEffective("private", "workspace_edit", "workspace_view")).toBe("private");
  });
  it("inherit ใช้ค่า Collection แม่", () => {
    expect(resolveEffective("inherit", "workspace_edit", "workspace_view")).toBe("workspace_edit");
  });
  it("inherit ที่ไม่มี Collection ใช้ default ของ Workspace", () => {
    expect(resolveEffective("inherit", null, "workspace_view")).toBe("workspace_view");
  });
});

describe("ถังขยะ canManageTrashed (§10.3)", () => {
  const gone = (v: Effective, extra: Partial<Resource> = {}) => item(v, { deletedAt: new Date(), ...extra });
  it("เจ้าของจัดการของตัวเองได้ทุกระดับ แม้เป็น private", () => {
    for (const v of ["private", "workspace_view", "workspace_edit"] as const) expect(canManageTrashed(owner, gone(v))).toBe(true);
  });
  it("Admin จัดการได้เฉพาะรายการที่ไม่ใช่ private", () => {
    expect(canManageTrashed(admin, gone("workspace_view"))).toBe(true);
    expect(canManageTrashed(admin, gone("workspace_edit"))).toBe(true);
    expect(canManageTrashed(admin, gone("private"))).toBe(false);
  });
  it("Member คนอื่นจัดการไม่ได้ แม้รายการเปิดให้ทีมแก้ไข", () => {
    expect(canManageTrashed(member, gone("workspace_edit"))).toBe(false);
    expect(canManageTrashed(member, gone("workspace_view"))).toBe(false);
  });
  it("รายการที่ยังไม่ถูกลบไม่ใช่ของถังขยะ", () => expect(canManageTrashed(owner, item("workspace_view"))).toBe(false));
  it("ข้าม workspace ไม่ได้แม้เป็น admin", () => expect(canManageTrashed(outsider, gone("workspace_view"))).toBe(false));
});

describe("cascadeDecision — เปลี่ยนสิทธิ์แบบใช้กับชั้นย่อย (§4.4 ข้อ 8)", () => {
  const r = (v: Effective, setting: "inherit" | Effective, extra: Partial<Resource> = {}) => ({ ...item(v, extra), visibility: setting });
  it("เจ้าของ: ของตัวเองที่ตั้งค่าเองถูกเปลี่ยน, ที่ inherit อยู่แล้วไม่ต้องเปลี่ยน", () => {
    expect(cascadeDecision(owner, r("private", "private"))).toBe("change");
    expect(cascadeDecision(owner, r("workspace_view", "inherit"))).toBe("unchanged");
  });
  it("Member: ของคนอื่นที่เห็นได้ = ข้าม (แม้ทีมแก้ไขได้), ของส่วนตัวคนอื่น = มองไม่เห็น ไม่นับ", () => {
    expect(cascadeDecision(member, r("workspace_edit", "workspace_edit"))).toBe("skip");
    expect(cascadeDecision(member, r("workspace_view", "workspace_view"))).toBe("skip");
    expect(cascadeDecision(member, r("private", "private"))).toBe("hidden");
  });
  it("Admin: เปลี่ยนของคนอื่นที่ไม่ใช่ส่วนตัวได้ แต่ส่วนตัวของคนอื่น = มองไม่เห็น (D6)", () => {
    expect(cascadeDecision(admin, r("workspace_view", "workspace_view"))).toBe("change");
    expect(cascadeDecision(admin, r("private", "private"))).toBe("hidden");
    expect(cascadeDecision(admin, r("private", "inherit"))).toBe("hidden");
  });
  it("ถูกลบแล้ว / คนละ workspace = มองไม่เห็น", () => {
    expect(cascadeDecision(owner, r("workspace_view", "workspace_view", { deletedAt: new Date() }))).toBe("hidden");
    expect(cascadeDecision(outsider, r("workspace_view", "workspace_view"))).toBe("hidden");
  });
});
