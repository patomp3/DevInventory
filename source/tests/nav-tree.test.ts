import { describe, expect, it } from "vitest";
import { itemLocation, parseOpen, pathTo } from "@/lib/nav-tree";

const nodes = [
  { id: "a", parentId: null }, { id: "b", parentId: "a" }, { id: "c", parentId: "b" }, { id: "x", parentId: null },
];

describe("pathTo", () => {
  it("คืนเส้นทางจากชั้นบนสุดถึงตัวเอง", () => {
    expect(pathTo(nodes, "c")).toEqual(["a", "b", "c"]);
    expect(pathTo(nodes, "x")).toEqual(["x"]);
  });
  it("ไม่อยู่ใน tree หรือไม่ได้เลือก = ว่าง", () => {
    expect(pathTo(nodes, "hidden")).toEqual([]);
    expect(pathTo(nodes, null)).toEqual([]);
  });
  it("ข้อมูลวนซ้ำไม่ทำให้ค้าง", () => {
    expect(pathTo([{ id: "p", parentId: "q" }, { id: "q", parentId: "p" }], "p")).toEqual(["q", "p"]);
  });
});

describe("parseOpen", () => {
  it("อ่านเฉพาะ string และทนค่าเสีย", () => {
    expect(parseOpen('["a",1,null,"b"]')).toEqual(["a", "b"]);
    expect(parseOpen(null)).toEqual([]);
    expect(parseOpen("{bad")).toEqual([]);
    expect(parseOpen('{"a":1}')).toEqual([]);
  });
});

describe("itemLocation", () => {
  it("Inbox / Collection ที่เห็น / Collection ที่มองไม่เห็นต้องไม่ส่ง id", () => {
    expect(itemLocation({ collectionId: null, breadcrumb: [] })).toBe("inbox");
    expect(itemLocation({ collectionId: "b", breadcrumb: [{ id: "a" }, { id: "b" }] })).toBe("b");
    expect(itemLocation({ collectionId: "b", breadcrumb: [] })).toBeNull();
  });
});
