# PROGRESS — Dev Inventory (สัปดาห์ 4 + D22 เมื่อ 2026-11-05 · สัปดาห์ 5–8 เมื่อ 2026-11-06 · i18n/ธีม เมื่อ 2026-11-13 · ทบทวนเอกสาร 2026-11-23 · ออกแบบหน้าจอใหม่ v2.0 2026-12-21 · สิทธิ์ลงชั้นย่อย/ไอคอน/แผนภาพ 2026-12-23)

> **สถานะปัจจุบัน (2026-12-21):** โค้ดเฟส 1 ครบตามแผน 8 สัปดาห์ + สองภาษา th/en และธีม light/dark + **หน้าตาใหม่ ui-design v2.0** (ตาม `DESIGN-meta.md`, ยังไม่ commit) · ไม่มี blocker · ที่เหลือคือของที่ "ยังไม่เคยรันของจริง" (deploy เซิร์ฟเวอร์จริง, restic รอบแรก) + Playwright + PR ของ Dependabot — ดู Next Steps

> **อัปเดตล่าสุด (D22):** ผู้ใช้ตัดสินให้รายการทุกชิ้นเป็น "Note" ชนิดเดียว เนื้อหาเป็น Markdown ทั้งหมด และเลือก "ป้าย" note/snippet/script/link ได้หลายป้าย ส่วน Snippet/Script แบบหลายไฟล์, ฟอร์ม Script และช่อง URL ที่ทำในสัปดาห์ 4 **ถูกถอดออกแล้ว** (ข้อมูลเดิมแปลงเป็น Markdown) — ส่วนด้านล่างที่พูดถึง code block / script_meta เป็นประวัติก่อน D22

## เป้าหมาย (Objective)

Dev Inventory คือคลังความรู้ภายในทีม dev (ไม่เกิน 10 คน) เก็บโค้ด/snippet/script/note/ลิงก์ ค้นหาได้ (รวมภาษาไทย) และควบคุมสิทธิ์
Session นี้ทำ **สัปดาห์ 4 ตามแผน design.md §17**: เปิดใช้ประเภท **Snippet / Script** (หลาย code block ต่อรายการ, editor CodeMirror 6, แสดงผล Shiki) และ **Tag** (autocomplete ที่กรองตามสิทธิ์ ไม่ให้ tag ของรายการ private รั่ว) แล้วตรวจทั้ง unit test, service, HTTP e2e และหน้าจอจริงในเบราว์เซอร์

แหล่งความจริงหลัก: `docs/design.md` (v1.3) และ `docs/ui-design.md` (v1.4) · กฎการทำงานอยู่ใน `CLAUDE.md`

## สิ่งที่ทำไปแล้ว (Progress / Completed)

**สัปดาห์ 7 (2026-11-06) — ถังขยะ, หน้า Admin, backup/runbook**
- ถังขยะ: `src/lib/trash.ts`, API `GET /trash` / `POST /items/:id/restore` / `DELETE /trash/:id`, หน้า `/trash` (กู้คืน / ลบถาวรพร้อม dialog ยืนยัน, "เหลืออีก N วัน") · สิทธิ์ `canManageTrashed` + `trashedItemsWhere` ใน `permissions/` (เจ้าของของตัวเอง, Admin เฉพาะที่ไม่ใช่ private) · กู้ → Collection เดิม หรือ Inbox ถ้า Collection ถูกลบ · ลบถาวรลบแถวไฟล์แนบ + ไฟล์จริง + audit `item.purged`
- งานรายคืน `npm run job:purge` + compose service `purge` (รายการ/ไฟล์แนบเกิน 30 วัน, audit reason = retention) — e2e รันจริงและพิสูจน์ว่าลบเฉพาะที่เกิน 30 วัน พร้อมไฟล์บนดิสก์
- Admin: `/admin/private-items` (metadata เท่านั้น + `TransferDialog` เฉพาะเจ้าของที่ปิดบัญชี, D6), `/admin/audit` (กรอง action/ผู้กระทำ/ช่วงวันที่ + Export CSV กัน formula injection), `/admin/settings` (ชื่อ + ค่าเริ่มต้นสิทธิ์ D15 + ข้อจำกัดอ่านอย่างเดียว) + เมนูใน sidebar · `adminRoute` helper ใน `api.ts` · `ConfirmDialog` ใน `ui.tsx`
- Operations: `scripts/backup.sh` (pg_dump + restic 7/4/6), `scripts/restore-test.sh`, `scripts/reset-password.ts` (`npm run user:reset-password`), `docs/runbook.md`, ลิงก์ใน README
- ทดสอบ: unit 120/120 (เพิ่ม canManageTrashed, audit-format), `e2e-items.sh` **264/264** (เพิ่มถังขยะ 38 + Admin 63 เช็ก รวมปิดบัญชีเจ้าของจริงแล้วโอน), ข้าม workspace 22/22 ระดับ service (ถังขยะ/รายการส่วนตัว/โอน/audit/ตั้งค่า), typecheck + build ผ่าน, ตรวจในเบราว์เซอร์ (รายการส่วนตัว, Audit log, ตั้งค่า, ถังขยะ + dialog ลบถาวร) · `restore-test.sh` กู้ dump จริงของ dev DB ได้ครบ (26 workspace/179 รายการ/722 audit) และ `reset-password` ทดสอบจริงกับผู้ใช้ทิ้งได้
- **ยังไม่ได้ทดสอบ:** `backup.sh` ขั้น restic (ไม่มี restic ในเครื่อง dev) และ docker compose บนเซิร์ฟเวอร์จริง (service `purge`, `docker compose run migrate npm run …`) — runbook ระบุให้รันครั้งแรกด้วยมือและตรวจผล
- บั๊กที่เจอเองระหว่างทาง: `grep -q` + `set -o pipefail` ทำให้เงื่อนไขใน restore-test.sh ผิด (แก้แล้ว)

**สัปดาห์ 6 (2026-11-06) — ค้นหาเต็มรูปแบบ, Ctrl+K, highlight, facet**
- `src/lib/search/query.ts`: `searchItems` (ผล 20/หน้า + total + facet ป้าย/tag/ภาษา + "คุณหมายถึง…") และ `quickSearch` · `visibleItemsWhere` ใน WHERE ของทุก query (ผล, total, facet, คำแนะนำ, quick) · ไวยากรณ์ `tag: kind:/type: lang: in: owner:me is:private "วลี" -คำ` + ตัวกรองจาก UI รวมเป็นไวยากรณ์เดียว (`mergeQuery`)
- `src/lib/search/snippet.ts` (pure): ไฮไลต์ + ข้อความตัวอย่าง ±80 ตัวอักษร, บรรทัดใน code fence พร้อมเลขบรรทัดภายใน block, เน้นทั้ง identifier เมื่อค้นหลายคำ (`user by id` → `getUserById`) · ส่งเป็นส่วน `{t, m}` ไม่ใช่ HTML
- API: `GET /api/v1/search`, `GET /api/v1/search/quick` · UI: หน้า `/search` (ป้ายพร้อมจำนวน, Tag, ภาษา, กล่องไวยากรณ์, แบ่งหน้า), `CommandPalette` (cmdk: Ctrl/⌘+K, debounce 150 ms, เปิดล่าสุด 5 รายการใน localStorage ตาม user id, Enter/Ctrl+Enter) ปุ่มค้นหาที่แถบบน, เมนู "ค้นหา" ใน sidebar · `/tags/:slug` redirect ไป `/search?tag=`
- **วัดความเร็วที่ 50,000 รายการ (ICU th-TH):** ค้นทั่วไป 3–55 ms, ไม่พบ+คำแนะนำ 135 ms, quick 116 ms, กรณีสุดโต่ง (คำที่อยู่ในทุกแถว) 279 ms — ผ่านเป้า < 300 ms · รอบแรกวัดได้ 868 ms เพราะ `word_similarity` (≈ 390 ms เฉพาะของ `search_text`) จึง **เปลี่ยนสูตรคะแนนจากสเปกเดิม** เป็นชื่อตรง + tag + สัดส่วนที่คำค้นครอบคลุมชื่อ แล้วอัปเดต design §8.4/§8.5 (**ผู้ใช้ควรทราบ/ยืนยัน**)
- ทดสอบ: unit 105/105 (เพิ่ม snippet, mergeQuery), `e2e-items.sh` 163/163 (เพิ่มค้นหา 50 เช็ก: สิทธิ์/ไทย/identifier/วลี/ตัวกรอง/facet/คำแนะนำ/quick), ข้าม workspace 7/7 ระดับ service, typecheck + build ผ่าน, ตรวจในเบราว์เซอร์ (ค้นไทยกลางคำ, ไฮไลต์, facet, Ctrl+K → Enter → เปิดล่าสุด) · แก้ UX: เลือกแถวแรกของ palette ทุกครั้งที่ผลเปลี่ยน
- ข้อควรระวัง: ชื่อภาษาหลัง ``` ไม่อยู่ใน `search_text` (ใช้ `lang:python` ไม่ใช่คำว่า python)

**สัปดาห์ 5 (2026-11-06) — ไฟล์แนบ, History + กู้เวอร์ชัน, dialog 409**
- ไฟล์แนบใต้ Note: `src/lib/attachments.ts` + `attachment-meta.ts`, API `POST/GET /items/:id/attachments`, `GET /attachments/:id/download`, `DELETE /attachments/:id` · เก็บที่ `FILES_DIR/{workspace}/{uuid}` · ตรวจ MIME จากเนื้อไฟล์ (magic bytes), รูปแรสเตอร์ inline / อย่างอื่นบังคับดาวน์โหลด, ≤ 50 MB, ≤ 50 ไฟล์/รายการ · สิทธิ์ผ่านรายการแม่ (ไม่มีสิทธิ์ = 404) · soft delete · `search_text` รวมชื่อไฟล์ · audit
- UI: `AttachmentPanel` (Dropzone ในคอลัมน์ขวาของ Editor; รายการใหม่เก็บไฟล์ไว้ก่อนแล้วอัปโหลดหลังบันทึก; ปุ่ม "ลิงก์" คัดลอก Markdown) และ `AttachmentList` ในหน้า Detail (รูปแสดงตัวอย่าง)
- History: `src/lib/versions.ts`, `item-history.ts` (แปลง snapshot เก่า/ใหม่, diff ด้วยไลบรารี `diff`), API `GET /items/:id/versions[/:v]` และ `POST …/restore`, หน้า `/i/:id/history` (รายการเวอร์ชัน + diff side-by-side + ปุ่มกู้พร้อม dialog ยืนยัน), ปุ่ม "ประวัติ" ในหน้า Detail · กู้ = เวอร์ชันใหม่เสมอ ไม่ merge
- Dialog 409 แบบ 3 ทาง (`ConflictDialog`) พร้อม diff ย่อ, คนแก้ล่าสุด/เวลา · `updateItem` ส่ง `current` ครบ (tags, editedBy, editedAt)
- ทดสอบ: unit 80/80, `e2e-items.sh` 113/113 (เพิ่มไฟล์แนบ 33 เช็ก + History 25 เช็ก), เทสต์ข้าม workspace ของไฟล์แนบ 9/9 ระดับ service (สคริปต์ชั่วคราว), typecheck + `npm run build` ผ่าน, ตรวจในเบราว์เซอร์ (อัปโหลดรูปชื่อไทย, dialog 409 ทางที่ 1, History ของรายการที่ snapshot เก่า)
- เปลี่ยนค่าในเครื่อง: `.env` → `FILES_DIR=./data/files` (ไม่ commit) ; `.gitignore` เพิ่ม `data/`
- เอกสาร: CLAUDE.md (สถานะ + หัวข้อสัปดาห์ 5), design §10.1 (กู้ไม่ merge), ui-design (dialog 409 กว้าง 720 — ผู้ใช้ยืนยันให้คงไว้)

**D22 — Note ชนิดเดียว + ป้าย (ทำหลังสัปดาห์ 4 ในวันเดียวกัน)**
- `source/drizzle/0003_note_kinds.sql` (รันแล้ว): เพิ่ม `items.kinds text[]` (CHECK ⊆ note/snippet/script/link, ≥ 1) + GIN index `items_kinds`; แปลงข้อมูลเก่าเป็น Markdown ใน `body` (URL → `<url>`, script_meta → หัวข้อ "วิธีรัน" + ตาราง parameter, code blocks → `**ชื่อไฟล์**` + code fence) แล้วลบ `items.type/url/script_meta`, ตาราง `item_code_blocks`, enum `item_type` · สำรอง DB ก่อนรันไว้ที่ `before-0003.dump` (scratchpad)
- Service/API: `prepareContent` ไม่มีประเภทแล้ว, `kinds` ใน create/update/snapshot/409, `GET /items?kind=`, `buildSearchText` ใช้เฉพาะ body (ตัดที่ 200 KB, แตก identifier จาก body)
- UI: Editor เดียว (ป้ายเป็น checkbox 2×2, เนื้อหา Markdown ใน CodeMirror พร้อม highlight code fence), ปุ่ม "+ สร้างใหม่" ไปที่ `/new` ตรง ๆ, หน้า Detail render Markdown ด้วย `MarkdownAsync` → rehype-sanitize → `@shikijs/rehype` + `CodePre` (ภาษา · N บรรทัด + Copy + เลขบรรทัด), `KindChips` ในรายการ/Detail
- ลบ: `CodeBlock.tsx`, `CreateMenu.tsx`, ฟอร์ม Script, `LANGUAGES`/`guessLanguage`/`scriptMetaSchema`
- เทสต์: unit 54/54, e2e-items.sh 56/56 (ปรับเป็นป้าย/Markdown), typecheck ผ่าน, ตรวจในเบราว์เซอร์: สร้าง Note 3 ป้าย + code fence 2 block, Copy ใช้ได้, รายการที่แปลงจากข้อมูลเก่าแสดงถูก
- เอกสาร: design.md v1.3 (D22, §3, §6, §8, §12, §13, §17), ui-design.md v1.4, CLAUDE.md
- อื่น ๆ วันเดียวกัน: รีเซ็ตรหัส `admin@example.com` (เคยตั้งด้วยแป้นไทย) และล้างการล็อก — บันทึก audit `user.password_reset`; สร้าง `run.txt`

**สัปดาห์ 4 (ก่อน D22)**

**ฐานข้อมูล**
- `source/drizzle/0002_code_tags.sql` (รันแล้วบน dev DB): index `item_code_blocks_item (item_id, sort_order)`, `item_code_blocks_lang (language)`, `item_tags_tag (tag_id)` และ CHECK `tags_slug_format` (slug ตัวเล็ก ไม่มีช่องว่าง 1–40 ตัว) — `schema.ts` ปรับให้ตรงแล้ว (ตารางเดิมมีตั้งแต่ 0000 ไม่ต้องสร้างใหม่)

**Service / logic**
- `src/lib/item-content.ts` (ใหม่, pure ไม่ import db): `AVAILABLE_TYPES` = note/snippet/script/link, รายการภาษา `LANGUAGES` (Shiki id ↔ ชื่อใน CodeMirror ↔ นามสกุลไฟล์), `guessLanguage`, `LIMITS`, `normalizeTag(s)`, `codeBlockSchema`, `scriptMetaSchema` (`{shell, os[], params[{name,desc,required,default}], run_example}`), `prepareContent()` (ตรวจ/จัดรูปตามประเภท แทน `validateContent` เดิม), `downloadName`
- `src/lib/item-schema.ts` (ใหม่): zod body ของ POST/PUT items
- `src/lib/tags.ts` (ใหม่): `replaceItemTags` (upsert tag + ผูกใหม่ใน transaction เดียวกับรายการ), `tagsForItems`, `listTags` (ผ่าน `visibleItemsWhere` นับเฉพาะรายการที่มองเห็น, prefix match ขึ้นก่อน)
- `src/lib/items.ts`: create/update เขียน code blocks + tags + `script_meta`; `search_text` รวมโค้ด/ชื่อไฟล์/tag/run_example/params; snapshot ใน `item_versions` มี `scriptMeta`, `codeBlocks`, `tags`; `getItemDetail` คืน `codeBlocks`, `tags` (และไม่คืน `searchText` แล้ว); `listItems` รองรับ filter `type`, `tag` และคืน `tags` ต่อแถว
- `src/lib/highlight.ts` (ใหม่): Shiki ฝั่ง server, JS regex engine (ไม่ใช้ WASM), ธีมเองตามสี ui-design §3.1, โหลดภาษาเฉพาะที่ใช้

**API**
- `POST /api/v1/items`, `PUT /api/v1/items/:id` รับ `codeBlocks`, `scriptMeta`, `tags`
- `GET /api/v1/items` เพิ่ม `?type=` และ `?tag=`
- `GET /api/v1/tags?prefix=&limit=` (ใหม่) — autocomplete / tag ยอดนิยม กรองตามสิทธิ์
- ข้อความ error ภาษาไทยของโค้ดใหม่เพิ่มใน `API_ERR` (`src/components/PermissionDialog.tsx`)

**UI**
- `ItemEditor.tsx` เขียนใหม่ตาม ui-design §7.5: เลือกประเภท 4 แบบ, tab หลายไฟล์ (ชื่อไฟล์ + ภาษา + เดาภาษาจากชื่อไฟล์, สูงสุด 20), ฟอร์ม Script (คำสั่งตัวอย่าง, shell, OS, ตาราง parameter), Markdown ด้วย CodeMirror, คอลัมน์ขวา (Collection, สิทธิ์, Tag), Ctrl+S, เตือนก่อนออกถ้ายังไม่บันทึก, dialog 409 แบบง่ายเดิม
- คอมโพเนนต์ใหม่: `CodeEditor` (CodeMirror 6 ธีมเดียวกับ CodeBlock), `CodeBlock` (tab ชื่อไฟล์ + "ภาษา · N บรรทัด" + Copy + Download + เลขบรรทัด), `TagInput` (chip + combobox autocomplete debounce 150ms), `TagChips`, `CreateMenu` (ปุ่ม "+ สร้างใหม่" เลือกประเภท)
- หน้า Detail (`/i/[id]`): tag, ส่วน "วิธีรัน" + ตาราง parameter + shell/OS (Script), CodeBlock, หัวข้อ "วิธีใช้"
- หน้าแรกมี "Tag ที่ใช้บ่อย"; `ItemRow` แสดง tag; หน้าใหม่ `/tags/[slug]` (ลิสต์ชั่วคราว)
- `globals.css` เพิ่มสไตล์ `.code-view` (เลขบรรทัดด้วย CSS counter); `next.config.ts` เพิ่ม `serverExternalPackages: ["shiki"]`
- แพ็กเกจใหม่: `shiki@4.6`, `@codemirror/{state,view,commands,language,language-data,search,autocomplete}`, `@lezer/highlight`

**การทดสอบ (ผลจริง)**
- `npm run typecheck` ผ่าน · `npm test` **58/58 ผ่าน** (เพิ่ม `tests/item-content.test.ts` 20 เคส) · `npm run build` ผ่าน
- ตรวจระดับ service กับ DB จริง (สคริปต์ชั่วคราว ไม่อยู่ใน repo): ผลลัพธ์ถูกทั้งหมด — tag ของรายการ private ไม่โผล่ให้ Admin/คนอื่น, ข้าม workspace = 404, รายการในถังขยะไม่ถูกนับ, 409, ชื่อไฟล์มี path ถูกปฏิเสธ, snapshot/search_text ครบ
- `scripts/e2e-items.sh` เพิ่ม 19 เช็กของสัปดาห์ 4 แล้วรันบน workspace ทดสอบใหม่: **54/54 ผ่าน**
- ตรวจด้วยตาในเบราว์เซอร์ (localhost:3100): สร้าง Script 2 ไฟล์ + tag (เลือกจาก autocomplete + พิมพ์ใหม่) + Ctrl+S, หน้า Detail (highlight, tab, Copy), หน้า Edit — ไม่มี console/server error
- แก้ระหว่างตรวจ: Shiki แสดงบรรทัดว่างเกิน 1 บรรทัดจาก newline ท้ายไฟล์ → ตัด newline ท้ายก่อน highlight

**เอกสาร**
- `CLAUDE.md` อัปเดต: สถานะสัปดาห์ 4 = เสร็จ / สัปดาห์ 5 = ถัดไป, โครงสร้างไฟล์ใหม่, จำนวนเทสต์, วิธีรัน e2e บนเครื่องนี้, ส่วน "สัปดาห์ 4 — สิ่งที่ทำและข้อควรรู้"

### สัปดาห์ 8 — ทดสอบตาม DoD / ความปลอดภัย / deploy (เสร็จ 2026-11-06)

- Permission matrix `npm run e2e:matrix` **690/690** (ผู้ใช้ 6 แบบ × รายการ 7 แบบ × ช่องทาง §16.1 + กรณีเปลี่ยนสิทธิ์ + flow §16.3) · `e2e-items.sh` 267/267 · `e2e-auth.sh` 90/90 (เขียนใหม่ให้ตัดสินผ่าน/ไม่ผ่าน) · unit 123 เคส
- แก้บั๊ก: id ที่ไม่ใช่ UUID ทำให้ 500 บน 23 endpoint/หน้า → 404 (`isUuid` ใน wrapper + loader); Docker build พังเพราะไม่มี env ตอน build → ทั้งแอป `force-dynamic` และเรียก `headers()` ก่อน `getAuth()`
- Hardening: CSP แบบ nonce (`src/middleware.ts`), Permissions-Policy/COOP/CORP, HSTS ที่ Caddy, cookie Secure, role DB `inventory_app` (migration 0004), zod 4.6.7 (npm audit)
- CI (`.github/workflows/ci.yml`): typecheck, unit, audit, build, migrate + role, matrix, e2e, restore test — เขียวบน main · Dependabot
- ตรวจ docker compose + Caddy จริงด้วย stack ชั่วคราว (ลบทิ้งแล้ว): HTTPS/HSTS/CSP/cookie Secure, matrix 690/690 ผ่าน Caddy, อัปโหลด 40 MB ได้ และ 51 MB = 413, purge, restore-test; Caddy เขียนทับ X-Forwarded-For
- เอกสาร: DoD §16.4 ติ๊กแล้ว (เหลือ backup ส่วน restic), runbook §0 ติดตั้งครั้งแรก, CLAUDE.md, run.txt

### หลังสัปดาห์ 8 — UI, สองภาษา, ธีม (2026-11-09 ถึง 2026-11-13)

- `5d6f745` (11-09): เมนู Admin ชัดขึ้น (หัวข้อไม่ใช่ลิงก์ + เยื้อง), แก้ dialog ดึงโฟกัสทุกครั้งที่ re-render (พิมพ์แล้วโฟกัสกระโดดไปปุ่มปิด), dialog ย้ายรายการใช้ combobox ค้นหาตาม path เต็มของ Collection, เรียง sidebar ใหม่ (หน้าแรก · ของฉัน · Inbox · Collections แล้วค่อย ค้นหา/ถังขยะ/Admin)
- `9672702` (11-11): compose ตรึง `FILES_DIR` ไปที่ volume `files` — ค่า dev `./data/files` ใน `.env` ทำให้ไฟล์แนบไปอยู่ใน container และหายเมื่อ rebuild
- `9bbf439` (11-13): **สองภาษา th/en** (migration 0005 `users.locale`, `PUT /api/v1/me/locale`, ข้อความทั้งหมดใน `src/lib/i18n/messages.ts`, เทสต์บังคับว่า en ไม่มีตัวอักษรไทย) · **ธีม dark/light** (migration 0006 `users.theme`, `PUT /api/v1/me/theme`, สีทั้งหมดเป็น token รวมสีโค้ด `--syn-*`) · ปุ่มธง/ธีมใต้ "ออกจากระบบ" และมุมขวาบนของหน้า login · unit test เพิ่มเป็น 135 เคส
- stack Docker แบบ production รันอยู่บนเครื่องผู้ใช้ที่ https://localhost (วิธีเปิดหลังรีสตาร์ตอยู่ใน `me_run.txt`)
- 2026-11-23: ทบทวนเอกสาร — `docs/design.md` v1.5 (ติ๊ก §19.8 ตามที่ทำจริง, i18n ทำเองไม่ใช้ next-intl, light mode), `docs/ui-design.md` v1.5 (ชุดสี light ใน §3.1, §9 i18n)

### ตรวจทวน phase 1 + ทดสอบรอบใหม่ (2026-11-23)

- รันทุกชุดบน **Postgres ชั่วคราวแยก** (container `di-test-db` พอร์ต 5434, ลบทิ้งแล้ว) ไม่แตะ stack จริงที่ https://localhost · เซิร์ฟเวอร์ `next start` ต่อด้วย role `inventory_app` แบบ CI
- ผล: typecheck ✓ · unit 135/135 · build ✓ (ทุกหน้า dynamic) · `npm audit` เหลือแค่ postcss ใน Next (ยอมรับไว้แล้ว) · matrix 690/690 · e2e-items 267/267 · e2e-auth **97/97** (+7 เคสใหม่) · restore-test ผ่าน
- เดินหน้าจอในเบราว์เซอร์: login ผิด/ถูก → บังคับเปลี่ยนรหัส → สร้าง Collection/Note ไทย + code fence + tag → ค้นไทย (Ctrl+K + หน้าเต็ม + facet) → เชิญ → รับคำเชิญ → member ดูได้แต่แก้ไม่ได้ / Admin = 404 → สลับ en + light → Admin (ผู้ใช้, รายการส่วนตัว, audit, ตั้งค่า) → ถังขยะ
- **แก้บั๊กที่เจอ:** (1) ไม่มีการบันทึก `auth.login_failed` / `auth.logout` ตาม design §11 → บันทึกแล้ว (login ผิดผูกกับบัญชีที่ถูกพยายามเข้า, อีเมลที่ไม่มีในระบบไม่บันทึก, ไม่มีรหัสผ่าน) · (2) หน้า 404 เป็นของ Next ภาษาอังกฤษ → `src/app/not-found.tsx` ข้อความเดียว "ไม่พบรายการ หรือคุณไม่มีสิทธิ์เข้าถึง" + กลับหน้าแรก, และ `src/app/(app)/error.tsx` แถบ error + "ลองใหม่" (ui-design §1.1) · (3) "เปิดล่าสุด" ใน Ctrl+K ไม่ได้ตรวจสิทธิ์ซ้ำ → ตรวจกับ API ทุกครั้งที่เปิด ตัดรายการที่ได้ 404 ออก
- **stack Docker บนเครื่องยังเป็นโค้ดเก่า** จนกว่าจะ `docker compose up -d --build app`

### ออกแบบหน้าจอใหม่ ui-design v2.0 (2026-12-21)

- ตามไฟล์อ้างอิง `DESIGN-meta.md` ที่ผู้ใช้ให้มา ผู้ใช้เลือก: **light เป็นค่าเริ่มต้น + dark ที่ดัดแปลง**, **ปุ่มหลักสีโคบอลต์**, **ทำทั้งแอป**
- `globals.css`: token ชุดใหม่ (light `:root`, dark `[data-theme="dark"]`) + component classes (`.btn*`, `.input`, `.card*`, `.chip*`, `.option*`, `.badge`, `.search-pill`, `.page-title`, `.section-title`) · แยก `--accent` (พื้นปุ่ม) กับ `--accent-text`/`text-link` (ตัวอักษร) · คอนทราสต์คำนวณแล้ว ≥ 4.5:1 ทุกระดับ (ยกเว้น faint บน surface — ห้ามใช้)
- ไล่เปลี่ยน 36 ไฟล์ (สคริปต์แทนที่สตริงแบบตรงตัว + แก้มือ): AppShell (header 64 sticky, ช่องค้นหาแคปซูล, โลโก้วงกลม, เมนูแคปซูล), AuthCard, ui.tsx (Button/Field/Alert/Dialog), ItemRow (ลิสต์ในการ์ดเดียว), ค้นหา (แท็บ/facet แคปซูลสีหมึก), ตัวเลือกแบบการ์ด (สิทธิ์, ป้าย, ตั้งค่า, โอนเจ้าของ), tag/kind/kbd, dialog/palette
- `DEFAULT_THEME = "light"` + migration **`0007_theme_light_default.sql`** (default ของ `users.theme` = light และเปลี่ยนผู้ใช้เดิมทุกคนเป็น light ครั้งเดียว — สลับกลับได้จากปุ่มธีม) · โหลดฟอนต์ไทยน้ำหนัก 700 เพิ่ม
- ตรวจ: typecheck ✓ · unit 135/135 · build ✓ (ไม่มีหน้า static) · เดินในเบราว์เซอร์ทั้ง light/dark บน DB ชั่วคราว (login, หน้าแรก, รายละเอียด + code, ค้นหา, Editor, dialog สิทธิ์, Ctrl+K, ถังขยะ, Admin ผู้ใช้/ตั้งค่า) · ไม่ได้รัน e2e ใหม่ (ไม่ได้แตะ API/สิทธิ์ — เปลี่ยนแค่ class/CSS + default ธีม)
- เอกสาร: ui-design.md v2.0 (§2–§5), CLAUDE.md หัวข้อ "ธีมสี / หน้าตา" · mockup canvas เดิมเป็นหน้าตาก่อน v2.0
- **stack Docker บนเครื่อง** ยังเป็นหน้าตาเก่า: `docker compose up -d --build` (service `migrate` รัน 0007 ให้เอง) จึงจะเห็นหน้าตาใหม่

### หลัง v2.0 — ไอคอนสิทธิ์, เปลี่ยนสิทธิ์ลงชั้นย่อย, sidebar อัปเดต, แผนภาพ (2026-12-21 ถึง 12-23)

> **งานทั้งหมดตั้งแต่ commit `9bbf439` ยังไม่ได้ commit** (phase-1 fixes, redesign v2.0, งานในหัวข้อนี้ — 62 ไฟล์แก้ + ไฟล์ใหม่) · รอผู้ใช้สั่ง commit · **อย่ารวม** `AGENTS.md`, `me_run.txt` (ไม่ใช่ของ Claude) — `DESIGN-meta.md` เป็นไฟล์อ้างอิงของผู้ใช้ ถามก่อนว่าจะ commit ไหม

- **`.env` ของผู้ใช้ตั้งเป็นโหมด dev แล้ว**: `APP_BASE_URL=http://localhost:3100`, `DATABASE_URL=…@localhost:5433/…` (มีคอมเมนต์บอกวิธีสลับกลับเป็น Docker: `https://localhost` + `db:5432` — service `migrate` ของ compose อ่าน `DATABASE_URL` จาก `.env` จึงต้องสลับก่อน `docker compose up`) · ผู้ใช้รีเซ็ตรหัส Admin ด้วย `npm run user:reset-password` แล้ว · เปิดเว็บที่ http://localhost:3100 (dev server ผ่าน `.claude/launch.json` "dev-inventory")
- **ไอคอนระดับสิทธิ์** `src/components/VisIcon.tsx`: `VisIcon` (SVG กุญแจ=ส่วนตัว / ตา=ทีมดูได้ / ดินสอ=ทีมแก้ได้ / ลูกศร=ตาม Collection, สีจาก `--vis-*`) และ `VisTile` (ไทล์พื้นอ่อน + อีโมจิของ Collection) ใช้ใน CollectionTree, VisibilityBadge, PermissionDialog, SettingsClient · ลบ `VIS_ICON` (อีโมจิ) ออกจาก `visibility-labels.ts` · ผู้ใช้ลองแบบ bullet ตามระดับแล้ว **ขอกลับเป็นไทล์แบบเดิม** (ห้ามเปลี่ยนเป็น bullet อีก)
- **เปลี่ยนสิทธิ์ Collection แบบ "ใช้กับชั้นย่อยด้วย" (เลือกได้)** — design §4.4 ข้อ 8:
  - permission engine: `cascadeDecision(ctx, r)` → `change | unchanged | skip | hidden` (+ unit test 4 เคส → รวม **139**)
  - `src/lib/collections.ts`: `updateCollection(..., { applyToChildren })` → `cascadeInherit` ตั้ง Collection ย่อยทุกชั้น + รายการข้างในเป็น `inherit` เฉพาะที่ผู้ทำ `canManage` (ข้ามของที่จัดการไม่ได้และนับใน `skipped`; ของที่มองไม่เห็น เช่น รายการส่วนตัวคนอื่น ไม่แตะไม่นับ แม้เป็น Admin) ใน transaction เดียวกับ `recomputeSubtree` + audit ทีละชิ้นพร้อม `cascadeFrom`
  - API `PATCH /collections/:id` รับ `applyToChildren` คืน `cascade: {collections, items, skipped}`
  - UI: checkbox ใน `PermissionDialog` (prop `cascade`), dialog สรุปผลใน `CollectionActions` · i18n `coll.applyChildren*`, `coll.cascade*` ทั้ง th/en · `Dialog` ใน `ui.tsx` เลื่อนได้เมื่อสูงเกินจอ
  - ทดสอบ: **`npm run e2e:cascade`** (`scripts/e2e-cascade.ts`, 19/19 บน Postgres ชั่วคราว, เพิ่มใน CI แล้ว) · ตรวจ dialog ในเบราว์เซอร์ด้วยหน้าชั่วคราว (ลบแล้ว) — **ยังไม่ได้กดจริงบนหน้า Collection ด้วยบัญชีผู้ใช้**
- **บั๊ก: สร้าง Collection แล้ว sidebar ไม่อัปเดต** — สาเหตุ `router.push(); router.refresh()` ติดกันทำให้ refresh ถูกทิ้ง · แก้ด้วย `src/lib/nav-refresh.ts` (`pushFresh(router, url)`; `AppShell` เรียก `refreshIfPending` เมื่อ pathname เปลี่ยน) ใช้ใน CollectionDialog, CollectionActions (ลบ), ItemActions (ลบ), RestoreButton, ItemEditor · ตรวจในเบราว์เซอร์บนเซิร์ฟเวอร์ทดสอบแยก (พอร์ต 3200 + DB ชั่วคราว ลบแล้ว): สร้าง Collection และ Collection ย่อยขึ้น sidebar ทันที · ปุ่มลบ/กู้/บันทึกยังไม่ได้กดทดสอบ
- **แผนภาพ flow ของระบบ** `docs/diagrams/system-flow.html` + `.png` (2560×1440): เบราว์เซอร์ → Caddy → หน้าเว็บ/REST API → Permission engine → PostgreSQL, ไฟล์แนบ, งาน purge/backup · ทำด้วย skill diagram-design (ธีมของแอป, IBM Plex Sans Thai) · export PNG ด้วย Edge headless (เครื่องไม่มี Playwright)
- ตรวจรวม: typecheck ✓ · unit 139/139 · (build และ e2e ทุกชุดรันผ่านแล้ววันเดียวกัน ดูหัวข้อถัดไป) — build ชนกับ dev server ที่ใช้ `.next` เดียวกัน ต้องปิด dev ก่อน หรือ build ในสำเนาโฟลเดอร์

### ปรับ sidebar ให้ใช้ง่ายขึ้น ชุดที่ 1 (2026-12-23)

- sidebar ติดหน้าจอ เลื่อนเฉพาะ Collection tree · tree พับ/กางได้และจำสถานะ · เน้น Collection/Inbox ของรายการที่เปิดอยู่ · ไอคอนเมนูหลัก · ถังขยะ + ผู้ดูแลระบบ (พับได้) ติดด้านล่าง · ตัดเมนู "ค้นหา" ออก แล้วเพิ่มทางเข้าหน้า `/search` ใน Ctrl+K
- ไฟล์ใหม่: `src/lib/nav-tree.ts` (+ `tests/nav-tree.test.ts`), `src/components/ActiveLocation.tsx`, `src/components/NavIcon.tsx` · ไม่แตะ API/สิทธิ์/DB
- ตรวจในเบราว์เซอร์บน DB ชั่วคราว (ลบแล้ว) ด้วย Collection 22 อัน 3 ชั้น
- **ทดสอบครบทุกชุดกับโค้ดล่าสุดทั้งหมด (2026-12-23):** build ✓ · matrix 690/690 · items 267/267 · auth 97/97 · cascade 19/19 · unit 144/144 · restore-test ✓ — รันในสำเนาโฟลเดอร์ + Postgres ชั่วคราว (ลบแล้ว) แยก DB/เซิร์ฟเวอร์ต่อชุดจึงรันพร้อมกันได้ (< 1 นาที)
- **ชุดที่ 2 ยังไม่ทำ:** เปลี่ยนชื่อ Inbox เป็น "ยังไม่จัดหมวด", ปุ่มเปิด/ปิดเมนูบนจอแคบ

## Decision ที่ตกลงกันแล้ว (Key Decisions)

- **D22: รายการทุกชิ้นเป็น Note + ป้าย kinds หลายป้าย** — ผู้ใช้ต้องการลดความซับซ้อน ให้ใส่ทุกอย่างในเนื้อหาเอง · ไฟล์แนบ (สัปดาห์ 5) อยู่ใต้ Note ไม่มีประเภท File
- **ป้าย = ชุดตายตัว 4 ค่า แยกจาก tag** (เลือก ≥ 1, ค่าเริ่มต้น note) — กรอง/ค้นด้วย `kind:` ได้แน่นอน ไม่ปนกับ tag อิสระ
- **แปลงข้อมูลเก่าเป็น Markdown แทนการลบ** และ **อัปเดต design.md/ui-design.md ให้ตรงกับโค้ด** (ผู้ใช้เลือกเอง)
- **render Markdown ฝั่ง server: sanitize ก่อน แล้วค่อย Shiki** — ไม่ให้ HTML ดิบผ่าน แต่คง style ของ Shiki
- (การตัดสินใจด้านล่างที่เกี่ยวกับ code block หลายไฟล์ / script_meta / ข้อจำกัดต่อไฟล์ ถูกแทนด้วย D22)

- **แยก logic เนื้อหาเป็น pure module (`item-content.ts`)** — ใช้ร่วม server/client/unit test ได้โดยไม่ต้องต่อ DB
- **`PUT /items/:id` = แทนที่ทั้งก้อน** — code blocks และ tag ถูกลบแล้วเขียนใหม่ทุกครั้ง ง่ายและสอดคล้องกับ snapshot ต่อเวอร์ชัน (ข้อเสีย: ไม่ส่ง `tags` = ลบ tag ทั้งหมด, Snippet/Script ต้องส่ง `codeBlocks` เสมอ)
- **Tag ใช้ร่วมทั้ง workspace** (unique `workspace_id + slug`), ชื่อที่แสดง = ชื่อที่พิมพ์ครั้งแรก; tag กำพร้าไม่ลบ แต่ `listTags` แสดงเฉพาะที่ผูกกับรายการที่มองเห็น — ตาม design §8.7
- **slug ของ tag**: ตัวเล็ก, ช่องว่าง → `-`, คงตัวอักษรไทย/สระ/วรรณยุกต์ และ `- _ . + #`, ≤ 40 ตัว, ≤ 20 tag ต่อรายการ (บังคับซ้ำด้วย CHECK ใน DB)
- **Shiki render ฝั่ง server + JS regex engine** — ไม่ต้องจัดการ WASM ใน webpack, ไม่ส่ง grammar ไปฝั่ง client; HTML ที่ได้ escape แล้ว
- **ข้อจำกัด**: ≤ 20 ไฟล์/รายการ, ≤ 500,000 ตัวอักษร/ไฟล์, รวม ≤ 1,000,000; ชื่อไฟล์ห้ามมี `/` `\` และอักขระควบคุม; `search_text` ตัดโค้ดที่ 200 KB (ของเดิม)
- **Download ทำฝั่ง client ด้วย Blob** — ไม่ต้องเพิ่ม endpoint
- **ทดสอบโดยไม่ใช้รหัส admin ของผู้ใช้**: สร้าง workspace + ผู้ใช้ทดสอบแยกใน dev DB (ผู้ใช้ตกลงให้รัน e2e เอง)
- **dev server รันพอร์ต 3100** เพราะพอร์ต 3000 ถูกบริการอื่น (Gotenberg) ใช้อยู่
- **i18n ทำเอง** (`src/lib/i18n`) แทน `next-intl` ตามที่ design เดิมเขียน — พจนานุกรม TypeScript ตรวจ key ครบด้วย typecheck ไม่ต้องพึ่ง library
- **light mode ทำตามคำขอผู้ใช้** (เดิมเลื่อนไปหลังเฟส 1) — ~~dark ยังเป็นค่าเริ่มต้น~~ ตั้งแต่ v2.0 (2026-12-21) light เป็นค่าเริ่มต้น
- **เปลี่ยนสิทธิ์ลงชั้นย่อย = ตั้งเป็น `inherit`** (ไม่ใช่คัดลอกค่าเดียวกันลงไป) ชั้นย่อยจึงเปลี่ยนตามแม่ต่อไป · ค่าเริ่มต้น = ไม่ติ๊ก · เปลี่ยนเฉพาะสิ่งที่ผู้ทำจัดการได้ ของที่มองไม่เห็นไม่แตะไม่นับ
- **ไอคอน Collection ใน sidebar = ไทล์ `VisTile`** (ผู้ใช้เลือกกลับมาแบบเดิมหลังลอง bullet)
- **หน้าตา v2.0 ตาม `DESIGN-meta.md`** (ผู้ใช้เลือก light default + dark, ปุ่มโคบอลต์, ทั้งแอป) — ไม่ใช้ชื่อ/โลโก้/ฟอนต์ของเจ้าของต้นฉบับ ใช้ IBM Plex Sans Thai ต่อ, ไม่ใช้ letter-spacing ติดลบกับไทย

## สิ่งที่ยังค้างอยู่ / ปัญหาที่เจอ (Open Issues / Blockers)

- ไม่มี blocker
- repo GitHub **`patomp3/DevInventory` เป็น public** — ระวังอย่า commit ข้อมูลลับ (`.env`, dump, cookie jar); `Claude outputs/` ถูก ignore
- (แก้แล้วในสัปดาห์ 8) CSP แบบ strict ยังไม่ได้ใส่: Shiki ใช้ `style` inline และ CodeMirror inject `<style>` → ตอนใส่ CSP ต้องอนุญาต `style-src 'unsafe-inline'` หรือใช้ `EditorView.cspNonce`/class
- ยังไม่มี "กำลังแก้ไขโดย …" (heartbeat) ตาม design §10.2 (best-effort) · (แก้แล้วสัปดาห์ 7) purge ไฟล์แนบจริงจากดิสก์
- ข้อมูลทดสอบค้างใน dev DB: workspace "W4 test" (3 ผู้ใช้) และ workspace `e2e-*` หลายชุด — ลบไม่ได้ง่ายเพราะ `audit_logs` เป็น append-only (FK) ถ้าต้องการสะอาดให้ `docker compose … down -v` แล้ว migrate/seed ใหม่
- หน้า Login/Admin/Collection ของสัปดาห์ 2–3 ยังไม่ได้ไล่ตรวจด้วยตาเทียบ ui-design
- ข้อจำกัดเครื่อง Windows: Git Bash ทำ argv ภาษาไทยเพี้ยน และ Python อ่าน stdin ไม่ใช่ UTF-8 (แก้ใน e2e-items.sh แล้ว; e2e-auth.sh เขียนใหม่ในสัปดาห์ 8 แล้ว)
- **ยังไม่เคยรันของจริง:** restic (DoD §16.4 ข้อ backup ยังไม่ติ๊ก) และ deploy บนเซิร์ฟเวอร์จริงที่มีโดเมน HTTPS
- PR ของ Dependabot ค้าง 8 ตัว (ณ 2026-11-23): #1 #2 actions/checkout, setup-node → v7 · #9 minor/patch 3 ตัว · #4 @types/node 26 · #5 vitest 5 · #7 TypeScript 7 · #10 Next 16 (แก้ postcss advisory) · #11 node 26-alpine — ตัวใหญ่ (Next/TS/Vitest/Node) ต้องทำทีละตัวและรันชุดทดสอบครบก่อน merge
- ช่องว่างฟีเจอร์ที่รู้อยู่: dialog ย้ายยังไม่แยกกรณี "สิทธิ์เปิดกว้างขึ้น" (§4.4.4) · ลบหลายรายการ/ล้างถังขยะทั้งหมดยังไม่มี · ลบ Collection ยังต้องว่างก่อน (design §10.3 บอกให้ soft delete รายการข้างในไปด้วย) · ยังไม่มี `/me`, `/auth/methods` (§19.8) · ไม่มี loading skeleton (`loading.tsx`) · "กำลังแก้ไขโดย…" (§10.2 best-effort)
- ชื่อ action ใน audit ไม่ตรงเอกสาร: โค้ดใช้ `invite.created/accepted/revoked`, `user.password_changed` ส่วน design §11 เขียน `user.invited/invite_accepted/invite_revoked` และโค้ดมี action ที่เอกสารไม่ได้ระบุ (`collection.*`, `attachment.*`, `item.created`, `item.version_restored`) — ยังไม่ได้แก้เอกสาร รอผู้ใช้ตัดสิน
- UX เล็ก: หน้า Admin › ผู้ใช้ แสดงปุ่ม "เปลี่ยนบทบาท/รีเซ็ตรหัสผ่าน" ที่แถวของตัวเอง (server กันลดบทบาทตัวเองแล้ว)
- `AGENTS.md` (สำเนา CLAUDE.md สำหรับ Codex) และ `me_run.txt` ยังไม่ได้ commit — `me_run.txt` เป็นโน้ตส่วนตัววิธีรันหลังรีสตาร์ต

## Next Steps

0. (หลัง D22) ไม่มีงานค้างของการเปลี่ยนนี้ — งานถัดไปตามลำดับด้านล่าง; ตอนทำหน้า History ต้องรองรับ snapshot รูปแบบเก่า

1. (เสร็จ 2026-11-06) ต่อโฟลเดอร์เข้ากับ git `https://github.com/patomp3/DevInventory` (branch `main`) และ push งานสัปดาห์ 4 + D22
2. (เสร็จ 2026-11-06) สัปดาห์ 5: ไฟล์แนบ, History + กู้เวอร์ชัน, dialog 409
3. (เสร็จ สัปดาห์ 8) `scripts/e2e-auth.sh` เขียนใหม่ให้รับตัวแปร env และตัดสินผ่าน/ไม่ผ่าน — 90/90
4. ไล่ตรวจหน้าจอสัปดาห์ 2–3 ในเบราว์เซอร์เทียบ ui-design
2b. (เสร็จ 2026-11-06) สัปดาห์ 7 และ 8 — งานที่เหลือดูข้อ 7 ด้านล่าง
6. (เสร็จ สัปดาห์ 8) CSP strict ใส่แล้ว โดยอนุญาต `style-src 'unsafe-inline'` สำหรับ Shiki/CodeMirror
7. (แทนด้วยรายการด้านล่าง)

**ลำดับงานที่เหลือ (ณ 2026-12-23):**
0. **ปิดงานชุดล่าสุดก่อน:** (ก) (เสร็จ 2026-12-23) build + e2e ทุกชุดผ่าน · (ข) ทดสอบด้วยมือ: ติ๊ก "ใช้กับชั้นย่อย" บน Collection จริง, ลบ Collection/รายการ, กู้เวอร์ชัน, บันทึก Editor → sidebar อัปเดต · (ค) เขียน dialog ใหม่ใน `docs/ui-design.md` §7.6 (checkbox + dialog สรุป) · (ง) ถามผู้ใช้แล้ว commit (ไม่รวม `AGENTS.md`/`me_run.txt`) · (จ) `docker compose up -d --build` เพื่อให้ stack Docker เป็นโค้ดใหม่ (สลับ `.env` เป็นค่า Docker ก่อน)
1. Deploy เซิร์ฟเวอร์จริงตาม `docs/runbook.md` §0 — โดเมนจริง + HTTPS, ห้ามเปิดพอร์ต service `app` ออกนอก compose
2. ติดตั้ง restic แล้วรัน `backup.sh` รอบแรก + ทดสอบกู้ตาม runbook §2.3 → ติ๊ก DoD §16.4
3. PR ของ Dependabot: merge ตัวเล็ก (#1 #2 #9) ก่อน แล้วทำ Next 16 / TypeScript 7 / Vitest 5 / Node 26 ทีละตัวเป็นงานแยก
4. Playwright สำหรับ flow §16.3 (ต้องดาวน์โหลดเบราว์เซอร์ — รออนุมัติ)
5. ไล่ตรวจหน้า Login/Admin/Collection (สัปดาห์ 2–3) ในเบราว์เซอร์เทียบ ui-design ทั้งสองธีม/สองภาษา
6. ช่องว่างฟีเจอร์ (ดู Open Issues) และของเตรียมเฟส 2 ใน design §19.8 (`/auth/methods`, จุดสร้าง session กลางที่ตรวจ `login_methods`)
7. ตัดสินใจว่าจะ commit หรือ ignore `AGENTS.md` / `me_run.txt`

## Context สำคัญอื่นๆ (Notes)

- **ห้ามรัน `next dev` สองตัวพร้อมกันในโฟลเดอร์ `source/`** — ใช้ `.next` ร่วมกันแล้ว chunk 404 (เกิดขึ้นจริงใน session นี้) แก้โดยปิดทุกตัว `rm -rf .next` แล้วเปิดใหม่
- สำรอง DB ก่อน migration 0003: `C:\Users\PATOMP~1\AppData\Local\Temp\claude\a73355957480c67d\300e579c-0852-4c8d-9c9c-4acb0ee91fd2\scratchpad\before-0003.dump` (กู้ด้วย `pg_restore`; ไฟล์ชั่วคราว)

- **โครงสร้าง**: โค้ดทั้งหมดใน `source/` (รัน npm จากที่นั่น) · เอกสารออกแบบอยู่ใน `docs/` (`docs/design.md`, `docs/ui-design.md`) · `CLAUDE.md`, `PROGRESS.md`, `run.txt`, `README.md` อยู่ที่ root · git remote `origin` = https://github.com/patomp3/DevInventory (branch `main`) · `.claude/launch.json` ที่ root รัน `npm --prefix source run dev -- -p 3100`
- **DB dev**: container `source-db-1`, พอร์ต 5433, user/db = `inventory`/`inventory`; เครื่องนี้ไม่มี `psql` → `docker exec -i source-db-1 psql -U inventory inventory`
- **รัน e2e-items.sh บนเครื่องนี้**: ต้องมี server ที่ 3100 + workspace ใหม่ที่มี admin คนเดียว แล้วตั้ง `B=http://localhost:3100 PY=python PSQL="docker exec -i source-db-1 psql -U inventory inventory" ADMIN_EMAIL=… ADMIN_PW=… MEMBER_EMAIL=<อีเมลที่ไม่เคยใช้>`; ข้อความไทยใน curl ต้องเป็น `\uXXXX` / `%XX`
- **บัญชีทดสอบสำหรับเปิดดู UI** (workspace "W4 test"): อีเมลและรหัสผ่านอยู่ในไฟล์ scratchpad `C:\Users\PATOMP~1\AppData\Local\Temp\claude\a73355957480c67d\300e579c-0852-4c8d-9c9c-4acb0ee91fd2\scratchpad\w4-test-login.txt` (ไฟล์ชั่วคราว อาจหายเมื่อ session ถูกล้าง — ถ้าหายให้สร้างผู้ใช้ทดสอบใหม่)
- **ลำดับ tag** เรียงด้วย collation th-TH → ภาษาไทยมาก่อนอังกฤษ (ตั้งใจ ไม่ใช่บั๊ก)
- `npm install` ต้องใช้ `.npmrc` legacy-peer-deps เดิม; npm เตือน `allow-scripts` ของ esbuild (ไม่กระทบการทำงาน)
- กฎสำคัญยังเหมือนเดิม (ดู CLAUDE.md): สิทธิ์ตัดสินที่ `src/lib/permissions` + `visibleItemsWhere` ใน SQL เท่านั้น, ไม่มีสิทธิ์ = 404, migration ที่ merge แล้วห้ามแก้ (เพิ่ม `0003_*.sql` ใหม่), ทุก endpoint ใหม่ต้องมีเทส "ไม่มีสิทธิ์ → 404" และ "ข้าม workspace", ตอบผู้ใช้เป็นภาษาไทย
