import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { GoogleGenAI } from "@google/genai";

type ChatMessage = { role: "user" | "assistant"; content: string };
type Chunk = {
  id: string;
  fileName: string;
  pageNumber: number;
  category: string;
  section: string;
  text: string;
};

export const runtime = "nodejs";

function normalize(value: string) {
  return value.toLowerCase().replace(/[^ก-\u0e7fa-z0-9\s]/gi, " ").replace(/\s+/g, " ").trim();
}

function retrieveChunks(question: string, chunks: Chunk[], limit = 8) {
  const terms = normalize(question).split(" ").filter((term) => term.length >= 2);
  return chunks
    .map((chunk) => {
      const haystack = normalize(`${chunk.category} ${chunk.section} ${chunk.text}`);
      let score = 0;
      for (const term of terms) {
        if (haystack.includes(term)) score += term.length >= 5 ? 3 : 1;
      }
      if (/\d/.test(question) && chunk.text.includes(question.match(/\d[\d,.]*/)?.[0] ?? "")) score += 5;
      return { chunk, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .filter((item) => item.score > 0);
}

export async function POST(request: NextRequest) {
  try {
    const { messages } = (await request.json()) as { messages?: ChatMessage[] };
    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "กรุณาส่งข้อความคำถาม" }, { status: 400 });
    }

    const question = messages[messages.length - 1]?.content?.trim();
    if (!question) {
      return NextResponse.json({ error: "กรุณาระบุคำถาม" }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "ยังไม่ได้ตั้งค่า GEMINI_API_KEY กรุณาเพิ่มค่าในไฟล์ .env.local" },
        { status: 500 }
      );
    }

    const chunksPath = path.join(process.cwd(), "data", "chunks.json");
    if (!fs.existsSync(chunksPath)) {
      return NextResponse.json(
        { error: "ยังไม่ได้ประมวลผลเอกสาร กรุณารัน npm run ingest" },
        { status: 500 }
      );
    }

    const chunks = JSON.parse(fs.readFileSync(chunksPath, "utf8")) as Chunk[];
    let relevant = retrieveChunks(question, chunks);
    if (relevant.length === 0) relevant = chunks.slice(0, 8).map((chunk) => ({ chunk, score: 0 }));

    const context = relevant
      .map(({ chunk }, index) =>
        `[[เอกสาร_${index + 1}]] ไฟล์: ${chunk.fileName} | ${chunk.category} | ${chunk.section} | หน้า ${chunk.pageNumber}\n${chunk.text}`
      )
      .join("\n\n");

    const ai = new GoogleGenAI({ apiKey });
    const history = messages
      .slice(-6)
      .map((message) => `${message.role === "user" ? "สมาชิก" : "ผู้ช่วย"}: ${message.content}`)
      .join("\n");

    const prompt = `คุณคือผู้ช่วยตอบคำถามเกี่ยวกับระเบียบสหกรณ์ออมทรัพย์โรงพยาบาลมหาราชนครราชสีมา จำกัด ปี 2570

กฎสำคัญ:
- ตอบจากบริบทที่ให้เท่านั้น ห้ามเดาหรือนำข้อเท็จจริงนอกเอกสารมาเพิ่ม
- ถ้าบริบทไม่พอ ให้ระบุว่าเอกสารนี้ไม่ระบุอย่างชัดเจน
- ใช้ภาษาไทยที่เข้าใจง่าย เป็นมืออาชีพ
- ใช้ Markdown และตารางเปรียบเทียบเมื่อเหมาะสม
- อ้างอิงเฉพาะหมวด ข้อ และหน้า จากบริบททุกครั้งที่สรุปข้อกำหนด
- ห้ามแต่งชื่อผู้มีอำนาจ ภาพลักษณ์ หรืออัตราเงินกู้ที่ไม่ปรากฏในเอกสาร

บริบทอ้างอิง:
${context}

ประวัติบทสนทนา:
${history}

คำถามปัจจุบัน:
${question}

คำตอบสุดท้ายต้องลงท้ายด้วยบรรทัด "อ้างอิง: loan_2570.pdf — [หมวด/ข้อ/หน้า]" โดยเลือกเฉพาะแหล่งที่ใช้อ้างจริง`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt
    });

    const answer = response.text?.trim();
    if (!answer) {
      return NextResponse.json({ error: "ไม่สามารถสร้างคำตอบได้ กรุณาลองใหม่อีกครั้ง" }, { status: 502 });
    }

    return NextResponse.json({ answer });
  } catch (error) {
    console.error("chat route error:", error);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดขณะประมวลผลคำถาม กรุณาลองใหม่อีกครั้ง" },
      { status: 500 }
    );
  }
}
