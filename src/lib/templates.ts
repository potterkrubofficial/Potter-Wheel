export interface WheelTemplate {
  id: string
  icon: string
  title: { th: string; en: string }
  desc: { th: string; en: string }
  labels: string[]
}

const range = (n: number, from = 1) => Array.from({ length: n }, (_, i) => String(i + from))

export const TEMPLATES: WheelTemplate[] = [
  {
    id: 'yesno',
    icon: '✅❌',
    title: { th: 'ใช่หรือไม่', en: 'Yes / No' },
    desc: { th: 'ตัดสินใจง่าย ๆ', en: 'Simple decisions' },
    labels: ['ใช่', 'ไม่'],
  },
  {
    id: 'n1_10',
    icon: '🔢',
    title: { th: 'เลข 1–10', en: 'Numbers 1–10' },
    desc: { th: 'สุ่มตัวเลข', en: 'Random number' },
    labels: range(10),
  },
  {
    id: 'n1_100',
    icon: '💯',
    title: { th: 'เลข 1–100', en: 'Numbers 1–100' },
    desc: { th: 'จับฉลากตัวเลขใหญ่', en: 'Big raffle draw' },
    labels: range(100),
  },
  {
    id: 'food',
    icon: '🍔',
    title: { th: 'มื้อนี้กินอะไร', en: 'Food choice' },
    desc: { th: 'กินอะไรดี?', en: 'What to eat?' },
    labels: ['ข้าวผัด', 'ผัดไทย', 'มาม่า', 'ข้าวมันไก่', 'แกงเขียวหวาน', 'สุกี้', 'พิซซ่า', 'เบอร์เกอร์'],
  },
  {
    id: 'games',
    icon: '🎮',
    title: { th: 'ประเภทเกม', en: 'Game genres' },
    desc: { th: 'เล่นเกมแนวไหนดี?', en: 'What to play?' },
    labels: ['Horror', 'RPG', 'FPS', 'Strategy', 'Platformer', 'Puzzle', 'Racing', 'Fighting'],
  },
  {
    id: 'colors',
    icon: '🌈',
    title: { th: 'เลือกสี', en: 'Colors' },
    desc: { th: 'หยิบสีไหนดี?', en: 'Pick a color' },
    labels: ['แดง', 'ส้ม', 'เหลือง', 'เขียว', 'น้ำเงิน', 'ม่วง', 'ชมพู', 'ดำ'],
  },
  {
    id: 'activities',
    icon: '⚽',
    title: { th: 'กิจกรรม', en: 'Activities' },
    desc: { th: 'วันนี้ทำอะไรดี?', en: 'What to do today?' },
    labels: ['กีฬา', 'เล่นเกม', 'อ่านหนังสือ', 'ดูหนัง', 'ฟังเพลง', 'ทำอาหาร', 'วาดรูป', 'พักผ่อน'],
  },
  {
    id: 'names',
    icon: '👥',
    title: { th: 'ใครเป็นคนทำ', en: 'Whose turn?' },
    desc: { th: 'จับว่าใครลงมือ', en: 'Pick a person' },
    labels: ['มิ้น', 'ปอนด์', 'เจมส์', 'เก๋', 'หญิง', 'เนย', 'ต้น', 'แพร'],
  },
]
