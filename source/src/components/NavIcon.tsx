/** ไอคอนเส้นของเมนู sidebar (ui-design §4) — ใช้คู่กับข้อความเสมอ สีตามตัวอักษรของแถว */
const PATHS = {
  home: <><path d="M4 11 12 4l8 7" /><path d="M6 9.5V20h12V9.5" /><path d="M10 20v-5h4v5" /></>,
  mine: <><circle cx="12" cy="8" r="4" /><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" /></>,
  inbox: <><path d="M3.5 13 6 5h12l2.5 8v6h-17Z" /><path d="M3.5 13H8l1.5 3h5L16 13h4.5" /></>,
  trash: <><path d="M4 7h16" /><path d="M9 7V4h6v3" /><path d="m6 7 1 13h10l1-13" /></>,
  admin: <><path d="M12 3 5 6v5.5c0 4.5 3 7.5 7 9.5 4-2 7-5 7-9.5V6Z" /><path d="m9 12 2 2 4-4" /></>,
  chevron: <path d="m9 6 6 6-6 6" />,
} as const;

export function NavIcon({ name, size = 18, className = "" }: { name: keyof typeof PATHS; size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden fill="none" stroke="currentColor" strokeWidth={2}
      strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`}>
      {PATHS[name]}
    </svg>
  );
}
