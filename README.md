# CodeMemo

เว็บจำโค้ดด้วยการพิมพ์ตาม: เก็บโค้ดที่อยากจำไว้ในคลัง แล้วฝึกพิมพ์ทับเงาจนจำได้ พร้อมโน้ตผูกบรรทัดและหน้าสรุปความเข้าใจของแต่ละภาษา

## ฟีเจอร์

- **บทเรียนพร้อมฝึก** หมวด JavaScript, Vue 3, Vuetify 3 รวม 12 บท บทละ 3 ระดับ: พิมพ์ตามเงา เติมคำที่หาย เขียนจากความจำ พร้อมผลลัพธ์ที่ประกอบขึ้นทีละบรรทัด คำอธิบายบรรทัด และคำที่พลาดบ่อย
- **พิมพ์สนุกขึ้น** แอนิเมชันตัวอักษรและไฮไลต์คำสำคัญ แป้นพิมพ์บนจอที่บอกปุ่มถัดไปและนิ้วที่ใช้ เสียงพิมพ์ (เปิดเองได้)
- **คลังโค้ด** ค้นหา/กรองตามภาษา ปักหมุดรายการโปรด แถบระดับความจำ
- **เพิ่มโค้ด** วางโค้ดหรือลากไฟล์ (ไม่เกิน 200 KB) เดาภาษาจากนามสกุลไฟล์ โน้ต Markdown + โน้ตผูกบรรทัด (`#3-5 ข้อความ`)
- **ฝึกพิมพ์ทับเงา** WPM, ความแม่นยำ, คอมโบ, เยื้องอัตโนมัติหลัง Enter, Tab เติมคำ, โหมดหยุดเมื่อพิมพ์ผิด, confetti ตอนจบ
- **ตัวช่วยพิมพ์ตามภาษา** (CodeMirror 6) ปิดวงเล็บ, autocomplete + snippet, auto close tag, auto rename tag, Emmet, Vue directives / composition API, Vuetify components + props, ไอคอน `@mdi/font` พร้อมรูปตัวอย่าง, SQL keyword ตัวพิมพ์ใหญ่
- **หน้าสรุปภาษา** วงแหวนความจำ, เช็กลิสต์แนวคิดหลัก (เพิ่ม/ลบได้), สรุปของฉัน (Markdown), เปิด/ปิดตัวช่วยพิมพ์, รายการโค้ดเรียงจากจำได้น้อยสุด
- **ภาษาที่รองรับ** JavaScript, TypeScript, React, Vue, Vuetify, Nuxt, HTML, CSS, Python, Java, C, C++, C#, Kotlin, Dart, Swift, PHP, Go, Rust, SQL, Bash, JSON, YAML, Markdown
- **เข้าสู่ระบบด้วย Google** (Firebase Auth) ข้อมูลเก็บใน Firestore ซิงก์ทุกเครื่อง หรือ "ลองใช้โดยไม่ล็อกอิน" เก็บในเบราว์เซอร์

## เริ่มใช้งาน

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # unit tests (vitest)
npm run build
```

ถ้าไม่ตั้งค่า Firebase แอปจะทำงานแบบ local (เก็บข้อมูลใน localStorage และไม่มีหน้าล็อกอิน)

## ตั้งค่า Firebase (Google login + Firestore)

1. สร้างโปรเจกต์ที่ [Firebase Console](https://console.firebase.google.com)
2. **Authentication › Sign-in method** เปิด **Google**
3. **Firestore Database** สร้างฐานข้อมูล (แนะนำ region `asia-southeast1`)
4. **Project settings › Your apps** เพิ่ม Web app แล้วคัดลอกค่า config ลง `.env.local` ตาม `.env.example`
5. Deploy security rules: `npx firebase-tools deploy --only firestore` (ใช้ `firestore.rules` ใน repo)
6. **Authentication › Settings › Authorized domains** เพิ่มโดเมนที่ใช้งาน เช่น `your-app.vercel.app` (และโดเมน preview ของ Vercel ถ้าจะล็อกอินบน preview)

## Deploy บน Vercel

นำเข้า repo ที่ vercel.com/new แล้วใส่ env `NEXT_PUBLIC_FIREBASE_*` ชุดเดียวกันใน Project Settings › Environment Variables (Production และ Preview)

## โครงสร้าง

- `src/app` หน้าเว็บ (Next.js App Router)
- `src/components` UI: `PracticeView` (ฝึกพิมพ์), `SnippetForm`, `LanguageSummary`, `CodeEditor`
- `src/components/lessons` หน้าแรก หน้าหมวด และหน้าฝึกของบทเรียน
- `src/lib/lessons` เนื้อหา 12 บท (`content.ts`) และเอนจินพิมพ์ (pure functions + tests)
- `src/lib/typing.ts` เอนจินพิมพ์ทับเงา (pure functions + tests)
- `src/lib/editor` ส่วนขยาย CodeMirror: ภาษา, auto rename tag, completions (Vue/Vuetify/mdi)
- `src/lib/repo` ที่เก็บข้อมูล: `firestore.ts` (เมื่อล็อกอิน) และ `local.ts` (localStorage)
- `scripts/build-mdi-icons.mjs` สร้าง `public/mdi-icons.json` จาก `@mdi/svg` (รัน `npm run icons` เมื่ออัปเกรดไอคอน)
