import type { LangId } from "../languages";

/** Languages that have guided lessons, in learning order. */
export const LESSON_LANG_IDS = ["javascript", "vue", "vuetify"] as const satisfies readonly LangId[];
export type LessonLangId = (typeof LESSON_LANG_IDS)[number];

/** One line of the "what this code does" panel for JavaScript lessons: [after line, label, values, isOutput]. */
export type TraceStep = [afterLine: number, label: string, values: string[], output?: 1];

export interface Lesson {
  title: string;
  desc: string;
  lang: LessonLangId;
  /** ASCII only: every character has to be typable on an English keyboard */
  code: string;
  /** one Thai note per code line ("" for blank lines) */
  notes: string[];
  steps?: TraceStep[];
}

export const LESSON_LANGS: Record<
  LessonLangId,
  { badge: string; name: string; blurb: string; file: string; lessons: string[] }
> = {
  javascript: {
    badge: "JS",
    name: "JavaScript",
    blurb: "พื้นฐานที่ Vue ใช้ทุกบรรทัด",
    file: "main.js",
    lessons: ["js1", "js2", "js3", "js4"],
  },
  vue: {
    badge: "VUE",
    name: "Vue 3",
    blurb: "คอมโพเนนต์แบบ script setup",
    file: "App.vue",
    lessons: ["vue1", "vue2", "vue3", "vue4"],
  },
  vuetify: {
    badge: "VTF",
    name: "Vuetify 3",
    blurb: "หน้าสวยเร็วด้วยคอมโพเนนต์สำเร็จรูป",
    file: "App.vue",
    lessons: ["vtf1", "vtf2", "vtf3", "vtf4"],
  },
};

export const LEVELS = [
  { name: "พิมพ์ตามเงา", mode: "ghost", stamp: "พิมพ์ครบแล้ว" },
  { name: "เติมคำที่หาย", mode: "cloze", stamp: "เติมครบแล้ว" },
  { name: "เขียนจากความจำ", mode: "blind", stamp: "จำได้แล้ว" },
] as const;
export type Level = 0 | 1 | 2;

/** Words worth remembering: explained while typing, and hidden at the "fill in" level. */
export const DICT: Record<string, string> = {
  const: "ประกาศค่าที่ไม่กำหนดใหม่",
  let: "ประกาศตัวแปรที่เปลี่ยนค่าได้",
  return: "ส่งค่ากลับจากฟังก์ชัน",
  async: "บอกว่าฟังก์ชันนี้มีงานที่ต้องรอ",
  await: "รอให้งานเสร็จก่อนไปบรรทัดถัดไป",
  function: "ประกาศฟังก์ชัน",
  import: "ดึงของจากไฟล์หรือแพ็กเกจอื่น",
  filter: "คัดเฉพาะตัวที่ผ่านเงื่อนไข",
  map: "แปลงทุกตัวเป็นค่าใหม่",
  log: "พิมพ์ค่าออกทาง console",
  fetch: "ขอข้อมูลจากเซิร์ฟเวอร์",
  json: "แปลงคำตอบเป็นออบเจกต์",
  setup: "เขียน Composition API แบบสั้น",
  ref: "ตัวแปรที่หน้าจออัปเดตตาม",
  computed: "ค่าที่คำนวณใหม่ให้เอง",
  template: "ส่วนที่แสดงบนหน้าจอ",
  "@click": "ทำงานเมื่อถูกคลิก",
  "v-model": "ผูกช่องกรอกกับตัวแปร สองทาง",
  "v-model.number": "v-model ที่แปลงค่าเป็นตัวเลข",
  "v-if": "แสดงเมื่อเงื่อนไขเป็นจริง",
  "v-for": "วนสร้างซ้ำตามรายการ",
  ":key": "รหัสประจำตัวของแต่ละรายการ",
  value: "ค่าข้างใน ref ใช้ใน script",
  "v-btn": "ปุ่ม",
  color: "สีจากธีม",
  variant: "รูปแบบ เช่น outlined, text, tonal",
  icon: "ปุ่มไอคอนทรงกลม",
  "v-card": "การ์ด",
  "v-card-title": "หัวการ์ด",
  "v-card-text": "เนื้อหาในการ์ด",
  "v-card-actions": "แถวปุ่มท้ายการ์ด",
  "max-width": "กว้างไม่เกินกี่พิกเซล",
  "pa-4": "เว้นขอบในทุกด้าน 16px",
  "v-form": "ฟอร์ม ใช้ตรวจข้อมูลรวมกัน",
  "v-text-field": "ช่องกรอกข้อความ",
  label: "ชื่อที่ลอยอยู่บนช่อง",
  "prepend-inner-icon": "ไอคอนหน้าข้อความ ในกรอบ",
  "v-checkbox": "ช่องติ๊ก",
  block: "ปุ่มกว้างเต็มแถว",
  "v-container": "กรอบนอกของกริด",
  "v-row": "แถว แบ่งได้ 12 ส่วน",
  "v-col": "คอลัมน์ในแถว",
  cols: "กินกี่ส่วนบนจอเล็ก",
  md: "กินกี่ส่วนบนจอกลางขึ้นไป",
};

/** The one-line warm-up on the home page. */
export const WARMUP_ID = "warm";

export const LESSONS: Record<string, Lesson> = {
  warm: {
    title: "ลองพิมพ์",
    desc: "",
    lang: "vuetify",
    code: '<v-btn color="primary">Save</v-btn>',
    notes: ["ปุ่มของ Vuetify หนึ่งปุ่ม"],
  },
  js1: {
    title: "ตัวแปรและ template string",
    desc: "const, let และการแทรกค่าลงในข้อความ",
    lang: "javascript",
    code: "const name = 'Mali';\nlet score = 10;\nscore += 5;\nconsole.log(`${name}: ${score}`);",
    notes: [
      "name ไม่ต้องเปลี่ยนค่า จึงใช้ const",
      "score จะเปลี่ยน จึงใช้ let",
      "+= คือบวกเพิ่มแล้วเก็บค่าใหม่",
      "ใช้ backtick แล้วแทรกค่าด้วย ${ }",
    ],
    steps: [
      [0, "name", ["'Mali'"]],
      [1, "score", ["10"]],
      [2, "score หลังบวก 5", ["15"]],
      [3, "console", ["Mali: 15"], 1],
    ],
  },
  js2: {
    title: "Arrow function",
    desc: "ฟังก์ชันสั้นที่เจอบ่อยที่สุด",
    lang: "javascript",
    code: "const add = (a, b) => a + b;\nconst double = (n) => n * 2;\n\nconsole.log(double(add(2, 3)));",
    notes: [
      "ไม่มีปีกกา จึงคืนค่า a + b ให้เลย",
      "รับ n แล้วคืนค่าสองเท่า",
      "",
      "ทำจากวงเล็บในสุดออกมา: add ก่อน แล้วค่อย double",
    ],
    steps: [
      [0, "add(2, 3)", ["5"]],
      [1, "double(5)", ["10"]],
      [3, "console", ["10"], 1],
    ],
  },
  js3: {
    title: "filter และ map",
    desc: "คัดรายการ แล้วแปลงทุกตัว",
    lang: "javascript",
    code: "const nums = [4, 12, 9, 20];\nconst big = nums.filter((n) => n > 9);\nconst half = big.map((n) => n / 2);\nconsole.log(half);",
    notes: [
      "ข้อมูลตั้งต้น 4 ตัว",
      "เก็บเฉพาะตัวที่มากกว่า 9 ของเดิมไม่เปลี่ยน",
      "หารสองทุกตัว ได้อาร์เรย์ใหม่ยาวเท่าเดิม",
      "ดูผลลัพธ์สุดท้าย",
    ],
    steps: [
      [0, "nums", ["4", "12", "9", "20"]],
      [1, "big", ["12", "20"]],
      [2, "half", ["6", "10"]],
      [3, "console", ["[ 6, 10 ]"], 1],
    ],
  },
  js4: {
    title: "async / await",
    desc: "ดึงข้อมูลจาก API แบบอ่านง่าย",
    lang: "javascript",
    code: "async function loadUser(id) {\n  const res = await fetch(`/api/${id}`);\n  const user = await res.json();\n  return user.name;\n}",
    notes: [
      "ใส่ async เพื่อให้ใช้ await ข้างในได้",
      "รอคำตอบจากเซิร์ฟเวอร์",
      "รอแปลงคำตอบเป็นออบเจกต์",
      "ผู้เรียกได้ Promise ของชื่อ",
      "ปิดฟังก์ชัน",
    ],
    steps: [
      [1, "res", ["200 OK"]],
      [2, "user", ['{ id: 7, name: "Mali" }']],
      [4, "await loadUser(7)", ["'Mali'"], 1],
    ],
  },
  vue1: {
    title: "ปุ่มนับเลข",
    desc: "ref และ @click",
    lang: "vue",
    code:
      "<script setup>\nimport { ref } from 'vue'\nconst count = ref(0)\n</script>" +
      '\n\n<template>\n  <button @click="count++">\n    {{ count }}\n  </button>\n</template>',
    notes: [
      "ตัวแปรในนี้ใช้ใน template ได้ทันที",
      "ดึง ref มาจาก vue",
      "ค่าเริ่มต้นเป็น 0",
      "จบส่วน script",
      "",
      "ส่วนที่แสดงผล",
      "คลิกหนึ่งครั้ง count เพิ่มหนึ่ง",
      "ใน template ไม่ต้องใส่ .value",
      "ปิดปุ่ม",
      "เสร็จแล้ว ลองกดปุ่มในหน้าผลลัพธ์ได้",
    ],
  },
  vue2: {
    title: "ช่องกรอกชื่อ",
    desc: "v-model และ v-if",
    lang: "vue",
    code:
      "<script setup>\nimport { ref } from 'vue'\nconst name = ref('')\n</script>" +
      '\n\n<template>\n  <input v-model="name">\n  <p v-if="name">Hi {{ name }}</p>\n</template>',
    notes: [
      "เริ่มส่วน script",
      "ดึง ref มาจาก vue",
      "เริ่มจากข้อความว่าง",
      "จบส่วน script",
      "",
      "ส่วนที่แสดงผล",
      "พิมพ์ในช่อง แล้ว name เปลี่ยนตามทันที",
      "ข้อความว่างนับเป็นเท็จ จึงยังไม่แสดง",
      "เสร็จแล้ว ลองพิมพ์ชื่อในหน้าผลลัพธ์",
    ],
  },
  vue3: {
    title: "แสดงรายการ",
    desc: "v-for และ :key",
    lang: "vue",
    code:
      "<script setup>\nconst langs = ['Vue', 'Vuetify', 'JS']\n</script>" +
      '\n\n<template>\n  <ul>\n    <li v-for="l in langs" :key="l">\n      {{ l }}\n    </li>\n  </ul>\n</template>',
    notes: [
      "เริ่มส่วน script",
      "รายการไม่เปลี่ยน จึงไม่ต้องใช้ ref",
      "จบส่วน script",
      "",
      "ส่วนที่แสดงผล",
      "เปิดลิสต์",
      "สร้าง li หนึ่งอันต่อหนึ่งรายการ",
      "แสดงชื่อของรายการนั้น",
      "ปิดรายการ",
      "ปิดลิสต์",
      "เสร็จแล้ว",
    ],
  },
  vue4: {
    title: "คำนวณราคารวม",
    desc: "computed",
    lang: "vue",
    code:
      "<script setup>\nimport { ref, computed } from 'vue'\nconst qty = ref(2)\nconst total = computed(\n  () => qty.value * 45\n)\n</script>" +
      '\n\n<template>\n  <input v-model.number="qty">\n  <b>{{ total }}</b>\n</template>',
    notes: [
      "เริ่มส่วน script",
      "ดึงสองตัวมาพร้อมกัน",
      "จำนวนเริ่มต้น 2 แก้ว",
      "total คำนวณใหม่เมื่อ qty เปลี่ยน",
      "ใน script ต้องใช้ .value",
      "ปิด computed",
      "จบส่วน script",
      "",
      "ส่วนที่แสดงผล",
      ".number แปลงค่าที่พิมพ์เป็นตัวเลข",
      "แสดงผลรวม",
      "เสร็จแล้ว ลองแก้จำนวนในหน้าผลลัพธ์",
    ],
  },
  vtf1: {
    title: "ปุ่มสามแบบ",
    desc: "v-btn, color, variant และ icon",
    lang: "vuetify",
    code: '<v-btn color="primary">Save</v-btn>\n<v-btn variant="outlined">Edit</v-btn>\n<v-btn\n  icon="mdi-heart"\n  color="pink"\n></v-btn>',
    notes: [
      "ปุ่มทึบสีหลักของธีม",
      "outlined คือมีแต่เส้นขอบ",
      "หลาย prop ก็แยกบรรทัดได้",
      "ชื่อไอคอนขึ้นต้นด้วย mdi-",
      "ใช้ชื่อสีของ Material ได้",
      "ปุ่มไอคอนไม่มีข้อความข้างใน",
    ],
  },
  vtf2: {
    title: "การ์ดร้านกาแฟ",
    desc: "v-card และส่วนย่อย",
    lang: "vuetify",
    code: '<v-card class="pa-4" max-width="320">\n  <v-card-title>Mali Cafe</v-card-title>\n  <v-card-text>Open 8:00</v-card-text>\n  <v-card-actions>\n    <v-btn color="primary">Book</v-btn>\n  </v-card-actions>\n</v-card>',
    notes: [
      "การ์ดกว้างไม่เกิน 320px เว้นขอบใน 16px",
      "หัวการ์ด ตัวใหญ่ขึ้นให้เอง",
      "เนื้อหา สีจางกว่าหัว",
      "แถวปุ่มอยู่ท้ายการ์ด",
      "ในแถวนี้ปุ่มเป็นแบบ text ให้เอง",
      "ปิดแถวปุ่ม",
      "เสร็จแล้ว",
    ],
  },
  vtf3: {
    title: "ฟอร์มเข้าสู่ระบบ",
    desc: "v-text-field, v-checkbox และปุ่มเต็มแถว",
    lang: "vuetify",
    code: '<v-form>\n  <v-text-field\n    v-model="email"\n    label="Email"\n    prepend-inner-icon="mdi-email"\n  />\n  <v-checkbox label="Remember me" />\n  <v-btn block color="primary">Login</v-btn>\n</v-form>',
    notes: [
      "ครอบฟอร์มทั้งหมด",
      "ช่องกรอกข้อความ",
      "ผูกกับตัวแปร email",
      "ชื่อช่อง ลอยขึ้นเมื่อพิมพ์",
      "ไอคอนซองจดหมายในช่อง",
      "แท็กที่ไม่มีเนื้อหา ปิดในตัวได้",
      "ช่องติ๊กพร้อมข้อความ",
      "block ทำให้ปุ่มกว้างเต็มแถว",
      "เสร็จแล้ว",
    ],
  },
  vtf4: {
    title: "กริด 12 ส่วน",
    desc: "v-container, v-row และ v-col",
    lang: "vuetify",
    code: '<v-container>\n  <v-row>\n    <v-col cols="12" md="8">Main</v-col>\n    <v-col cols="12" md="4">Side</v-col>\n  </v-row>\n  <v-row>\n    <v-col v-for="n in 3" :key="n">\n      {{ n }}\n    </v-col>\n  </v-row>\n</v-container>',
    notes: [
      "กรอบนอก",
      "แถวที่หนึ่ง",
      "จอเล็กเต็มแถว จอกลางขึ้นไปกิน 8 ส่วน",
      "อีก 4 ส่วนที่เหลือ",
      "ปิดแถว",
      "แถวที่สอง",
      "ไม่บอกจำนวน กริดแบ่งเท่ากันให้เอง",
      "แสดงเลข 1 ถึง 3",
      "ปิดคอลัมน์",
      "ปิดแถว",
      "เสร็จแล้ว",
    ],
  },
};

export function isLessonLang(id: string): id is LessonLangId {
  return (LESSON_LANG_IDS as readonly string[]).includes(id);
}
