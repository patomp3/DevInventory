-- ออกแบบหน้าจอใหม่ (ui-design v2.0): ธีมสว่างเป็นค่าเริ่มต้น
-- ผู้ใช้เดิมทุกคนเปลี่ยนเป็น light ครั้งเดียว (ค่า dark เดิมคือค่าเริ่มต้นของแอป ไม่ใช่การเลือก) — สลับกลับได้จากปุ่มธีม
ALTER TABLE users ALTER COLUMN theme SET DEFAULT 'light';
UPDATE users SET theme = 'light' WHERE theme = 'dark';
