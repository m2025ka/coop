import fs from "node:fs";
import path from "node:path";
import pdf from "pdf-parse";

type Chunk = {
  id: string;
  fileName: string;
  pageNumber: number;
  category: string;
  section: string;
  text: string;
};

const root = process.cwd();
const pdfPath = path.join(root, "documents", "loan_2570.pdf");
const outputPath = path.join(root, "data", "chunks.json");

if (!fs.existsSync(pdfPath)) {
  throw new Error(`ไม่พบไฟล์เอกสาร: ${pdfPath}`);
}

function cleanText(text: string) {
  return text
    .replace(/\r/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function findCategory(text: string) {
  const match = text.match(/หมวด\s*(\d+)[^\n]*\n([^\n]+)/);
  if (match) return `หมวด ${match[1]} ${match[2].trim()}`.trim();
  const fallback = text.match(/หมวด\s*(\d+)/);
  return fallback ? `หมวด ${fallback[1]}` : "ข้อกำหนดทั่วไป";
}

function splitIntoChunks(text: string, maxLength = 2600) {
  const paragraphs = text.split(/\n(?=\s*(?:ข้อ\s*\d|หมวด\s*\d))/);
  const chunks: string[] = [];
  let current = "";

  for (const paragraph of paragraphs) {
    const part = cleanText(paragraph);
    if (!part) continue;
    if (current && (current.length + part.length > maxLength)) {
      chunks.push(current);
      current = part;
    } else {
      current = current ? `${current}\n\n${part}` : part;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

async function main() {
  const buffer = fs.readFileSync(pdfPath);
  const parsed = await pdf(buffer);
  const chunks: Chunk[] = [];

  const pageTexts = parsed.text.split(/\f/);
  for (let index = 0; index < pageTexts.length; index += 1) {
    const pageNumber = index + 1;
    const text = cleanText(pageTexts[index] ?? "");
    if (!text) continue;

    for (const [chunkIndex, content] of splitIntoChunks(text).entries()) {
      const sectionMatch = content.match(/ข้อ\s*(\d+(?:\.\d+)*)/);
      chunks.push({
        id: `${pageNumber}-${chunkIndex}`,
        fileName: "loan_2570.pdf",
        pageNumber,
        category: findCategory(content),
        section: sectionMatch ? `ข้อ ${sectionMatch[1]}` : "ระเบียบทั่วไป",
        text: content
      });
    }
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(chunks, null, 2), "utf8");
  console.log(`สร้างข้อมูลสำเร็จ: ${chunks.length} chunks จาก ${parsed.numpages} หน้า`);
  console.log(`บันทึกที่ ${path.relative(root, outputPath)}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
