"use client";
// ไปหน้าใหม่แล้ว "รีเฟรชข้อมูลจาก server หลังเปลี่ยนหน้าเสร็จ" — แทน router.push(url); router.refresh();
// เหตุผล: เรียกสองคำสั่งติดกัน refresh จะวิ่งกับ URL เดิม/ถูกทิ้ง (race ใน action queue ของ Next) ทำให้ layout
// (sidebar: Collection tree + จำนวนรายการ) ไม่อัปเดตหลังสร้าง/ลบ Collection หรือรายการ
// วิธี: จำ path ปลายทางไว้ แล้ว AppShell (อยู่ใน layout ไม่ถูก unmount ตอนเปลี่ยนหน้า) เรียก refresh เมื่อ pathname ตรง
import { useRouter } from "next/navigation";

type Router = ReturnType<typeof useRouter>;
let pendingPath: string | null = null;

export function pushFresh(router: Router, url: string) {
  const target = new URL(url, window.location.href).pathname;
  if (target === window.location.pathname) { router.refresh(); return; }
  pendingPath = target;
  router.push(url);
}

/** เรียกจาก AppShell ทุกครั้งที่ pathname เปลี่ยน */
export function refreshIfPending(router: Router, pathname: string) {
  if (pendingPath && pendingPath === pathname) {
    pendingPath = null;
    router.refresh();
  }
}
