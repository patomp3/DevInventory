"use client";
import { useEffect, useSyncExternalStore } from "react";

// หน้ารายการ (/i/…, /new) บอก sidebar ว่ารายการอยู่ที่ไหน — sidebar อยู่ใน layout จึงไม่รู้จาก URL เอง
// ค่า = id ของ Collection ที่ผู้ใช้เห็น, "inbox" หรือ null (ไม่เน้นอะไร)
let current: string | null = null;
const subs = new Set<() => void>();
function set(v: string | null) { current = v; subs.forEach((f) => f()); }
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

export function ActiveLocation({ at }: { at: string | null }) {
  useEffect(() => { set(at); return () => set(null); }, [at]);
  return null;
}

export function useActiveLocation() {
  return useSyncExternalStore(subscribe, () => current, () => null);
}
