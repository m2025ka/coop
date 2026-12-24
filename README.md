# coop
โครงการถามตอบสมาชิกสหกรณ์ออมทรพย์
# ผู้ช่วยตอบคำถามด้านสินเชื่อ สหกรณ์ออมทรัพย์ รพ.มหาราชนครราชสีมา ปี 2570

เว็บแอปพลิเคชันสำหรับค้นหาและสรุปข้อมูลจากระเบียบสหกรณ์ออมทรัพย์โรงพยาบาลมหาราชนครราชสีมา จำกัด ว่าด้วยการให้เงินกู้แก่สมาชิกและดอกเบี้ยเงินกู้ พ.ศ. 2570 โดยใช้ Next.js และ Google Gemini พร้อมระบบแยกเนื้อหาเป็น Chunk และอ้างอิงไฟล์ หน้า หมวด และข้อในคำตอบ

## โครงสร้างโปรเจกต์

```text
.
├── app/
│   ├── api/
│   │   └── chat/
│   │       └── route.ts
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── data/
│   └── chunks.json
├── documents/
│   └── loan_2570.pdf
├── scripts/
│   └── ingest.ts
├── .env.example
├── .gitignore
├── next-env.d.ts
├── package.json
├── postcss.config.mjs
├── tailwind.config.ts
└── tsconfig.json
```

> ไฟล์ `documents/*.pdf` ถูกตั้งค่าให้ `.gitignore` โดยเริ่มต้นเพื่อป้องกันการเผยแพร่เอกสารภายใน หากต้องการเก็บไฟล์ PDF ใน Git ให้แก้กฎใน `.gitignore`

## ความต้องการของระบบ

- Node.js 20 หรือใหม่กว่า
- บัญชี Google และ Gemini API Key
- ไฟล์ `loan_2570.pdf` วางไว้ที่ `documents/loan_2570.pdf`

## ขอ Gemini API Key

1. เปิด Google AI Studio: https://aistudio.google.com/apikey
2. เข้าสู่ระบบด้วยบัญชี Google
3. สร้าง API Key ใหม่ หรือเลือก API Key ที่มีอยู่
4. เพิ่ม Key ในไฟล์ `.env.local`:

```env
GEMINI_API_KEY=ใส่_GEMINI_API_KEY_ที่นี่
```

ไฟล์ `.env.example` มีตัวแปรไว้สำหรับใช้เป็นแม่แบบ

## การติดตั้งและประมวลผลเอกสาร

```bash
npm install
npm run ingest
npm run dev
```

เปิด http://localhost:3000 ในเบราว์เซอร์

คำสั่ง `npm run ingest` จะอ่านไฟล์ `documents/loan_2570.pdf` แยกเนื้อหาตามหน้าและสร้างหมวด/ข้ออ้างอิง แล้วบันทึกลง `data/chunks.json`

## การทดสอบ

1. ทดสอบคำถามเปรียบเทียบเงินกู้ฉุกเฉิน/สามัญ/พิเศษ
2. ทดสอบคำถามวงเงินและเงื่อนไขผู้ค้ำประกัน
3. ทดสอบคำถามอัตราดอกเบี้ย
4. ทดสอบคำถามเกณฑ์อายุสมาชิกและอายุงาน
5. ตรวจสอบว่าคำตอบมีบรรทัดอ้างอิงพร้อมชื่อไฟล์ หมวด ข้อ และหน้า

สร้าง Build สำหรับตรวจสอบว่าโค้ดพร้อมใช้งาน:

```bash
npm run build
npm start
```

## Deploy บน GitHub และ Vercel

```bash
git init
git add .
git commit -m "Add loan regulation Q&A assistant"
git branch -M main
git remote add origin https://github.com/USER/REPOSITORY.git
git push -u origin main
```

จากนั้น:

1. Import repository ลง Vercel
2. ตั้ง Environment Variable:
   - `GEMINI_API_KEY`
3. Deploy

หากต้องการให้ PDF ติด Deployment ต้องนำ PDF ไว้ใน `documents/` โดยแก้ `.gitignore` ให้อนุญาตไฟล์นี้ก่อน Commit

## การใช้งานข้อมูล

คำตอบมีไว้เพื่อสรุปข้อมูลเบื้องต้น ควรตรวจสอบระเบียบฉบับล่าสุดประกาศของสหกรณ์ และติดต่อเจ้าหน้าที่เมื่อมีข้อสงสัย
