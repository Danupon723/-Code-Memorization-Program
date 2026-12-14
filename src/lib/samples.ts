import type { SnippetInput } from "./types";

/** Starter snippets shown on first visit in local mode. */
export const SAMPLE_SNIPPETS: SnippetInput[] = [
  {
    title: "Counter component",
    language: "vue",
    difficulty: "easy",
    tags: ["vue3", "composition-api"],
    code: `<template>
  <button @click="count++">
    Clicked {{ count }} times
  </button>
</template>

<script setup>
import { ref } from 'vue'
const count = ref(0)
</script>`,
    noteMd: "คอมโพเนนต์ Vue 3 แบบ `<script setup>` นับจำนวนคลิกด้วย `ref()`",
    lineNotes: [
      { fromLine: 1, toLine: 1, text: "@click คือ v-on:click เขียนนิพจน์สั้นๆ ได้เลย" },
      { fromLine: 2, toLine: 2, text: "{{ }} แสดงค่าใน template ไม่ต้องใส่ .value" },
      { fromLine: 6, toLine: 9, text: "script setup: ตัวแปรที่ประกาศใช้ใน template ได้ทันที" },
    ],
  },
  {
    title: "Profile card + mdi icon",
    language: "vuetify",
    difficulty: "medium",
    tags: ["vuetify", "mdi", "ui"],
    code: `<v-card class="pa-4" elevation="2">
  <v-card-title>
    <v-icon icon="mdi-account" class="mr-2" />
    Profile
  </v-card-title>
  <v-card-text>Hello Vuetify</v-card-text>
  <v-card-actions>
    <v-btn color="primary" prepend-icon="mdi-check">
      Save
    </v-btn>
  </v-card-actions>
</v-card>`,
    noteMd:
      "การ์ด Vuetify 3 พร้อมไอคอนจาก @mdi/font (ต้อง `import '@mdi/font/css/materialdesignicons.css'`)",
    lineNotes: [
      { fromLine: 0, toLine: 0, text: "pa-4 = padding ทุกด้าน 16px, elevation = เงา 0-24" },
      { fromLine: 2, toLine: 2, text: 'icon="mdi-ชื่อไอคอน" ใช้ได้เมื่อตั้ง iconfont เป็น mdi' },
      { fromLine: 7, toLine: 9, text: "prepend-icon วางไอคอนหน้าข้อความในปุ่ม" },
    ],
  },
  {
    title: "Binary Search",
    language: "python",
    difficulty: "medium",
    tags: ["algorithm", "interview"],
    code: `def binary_search(arr, target):
    lo, hi = 0, len(arr) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if arr[mid] == target:
            return mid
        if arr[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
    noteMd: "ค้นหาค่าในอาร์เรย์ที่เรียงแล้ว โดยตัดช่วงค้นหาทีละครึ่ง\n\nความเร็ว **O(log n)**",
    lineNotes: [
      { fromLine: 0, toLine: 1, text: "ตั้งขอบซ้าย lo และขวา hi ให้ครอบทั้งอาร์เรย์" },
      { fromLine: 2, toLine: 3, text: "วนจนกว่าช่วงจะว่าง แล้วหาจุดกึ่งกลาง mid" },
      { fromLine: 4, toLine: 9, text: "เจอแล้วคืน index ถ้าไม่เจอ ตัดครึ่งที่ไม่มีคำตอบทิ้ง" },
      { fromLine: 10, toLine: 10, text: "ไม่เจอเลย คืนค่า -1" },
    ],
  },
  {
    title: "Debounce function",
    language: "javascript",
    difficulty: "easy",
    tags: ["frontend", "performance"],
    code: `function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}`,
    noteMd: "หน่วงการเรียกฟังก์ชันจนกว่าผู้ใช้จะหยุดพิมพ์หรือหยุดเลื่อนครบ delay มิลลิวินาที",
    lineNotes: [
      { fromLine: 1, toLine: 1, text: "timer เก็บไว้ใน closure ข้ามการเรียกแต่ละครั้ง" },
      { fromLine: 3, toLine: 4, text: "ยกเลิกตัวเดิมก่อน แล้วตั้งเวลาใหม่ทุกครั้งที่ถูกเรียก" },
    ],
  },
  {
    title: "useFetch hook",
    language: "react",
    difficulty: "hard",
    tags: ["react", "hooks"],
    code: `function useFetch(url) {
  const [data, setData] = useState(null);
  useEffect(() => {
    fetch(url)
      .then((res) => res.json())
      .then(setData);
  }, [url]);
  return data;
}`,
    noteMd: "React hook ดึงข้อมูลจาก URL และดึงใหม่เมื่อ url เปลี่ยน",
    lineNotes: [
      { fromLine: 1, toLine: 1, text: "state เก็บผลลัพธ์ เริ่มต้นเป็น null" },
      { fromLine: 2, toLine: 6, text: "useEffect ทำงานเมื่อ url เปลี่ยน (ดู dependency array)" },
    ],
  },
  {
    title: "Top customers query",
    language: "sql",
    difficulty: "easy",
    tags: ["database"],
    code: `SELECT name, COUNT(*) AS total
FROM orders
GROUP BY name
HAVING COUNT(*) > 5
ORDER BY total DESC;`,
    noteMd: "หาลูกค้าที่สั่งซื้อมากกว่า 5 ครั้ง เรียงจากมากไปน้อย",
    lineNotes: [
      { fromLine: 2, toLine: 3, text: "GROUP BY รวมกลุ่มก่อน แล้ว HAVING กรองหลังรวม (ต่างจาก WHERE)" },
    ],
  },
];
