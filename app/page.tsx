"use client";

import { useRef, useState } from "react";
import { ArrowUp, RotateCcw, ShieldCheck, Sparkles, WalletCards } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type Message = {
  role: "user" | "assistant";
  content: string;
};

const quickPrompts = [
  "เปรียบเทียบเงินกู้ฉุกเฉิน เงินกู้สามัญ และเงินกู้พิเศษ",
  "วงเงินกู้สูงสุดและเงื่อนไขผู้ค้ำประกัน",
  "อัตราดอกเบี้ยเงินกู้แต่ละประเภท",
  "เกณฑ์อายุสมาชิกและอายุงานในการยื่นกู้"
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  async function sendMessage(question = input) {
    const trimmed = question.trim();
    if (!trimmed || loading) return;

    const nextMessages: Message[] = [...messages, { role: "user", content: trimmed }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "เกิดข้อผิดพลาด");
      setMessages([...nextMessages, { role: "assistant", content: data.answer }]);
    } catch (error) {
      setMessages([
        ...nextMessages,
        {
          role: "assistant",
          content: `ขออภัย ${error instanceof Error ? error.message : "ไม่สามารถเชื่อมต่อระบบได้"}`
        }
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  function clearChat() {
    setMessages([]);
    setInput("");
  }

  return (
    <main className="h-dvh bg-[#f4f7f8] flex flex-col">
      <header className="border-b border-[#dde9e4] bg-white px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-5xl items-center gap-3">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#087b52] text-white shadow-sm">
            <WalletCards size={23} />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-bold text-[#17372d] sm:text-lg">
              ผู้ช่วยตอบคำถามด้านสินเชื่อ
            </h1>
            <p className="truncate text-xs text-[#648077] sm:text-sm">
              สหกรณ์ออมทรัพย์ รพ.มหาราชนครราชสีมา (ปี 2570)
            </p>
          </div>
          {messages.length > 0 && (
            <button
              onClick={clearChat}
              className="ml-auto flex items-center gap-2 rounded-xl border border-[#d6e4df] px-3 py-2 text-sm font-semibold text-[#356052] transition hover:bg-[#f2f7f5]"
            >
              <RotateCcw size={16} />
              <span className="hidden sm:inline">ล้างแชต</span>
            </button>
          )}
        </div>
      </header>

      <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
          {messages.length === 0 ? (
            <div className="mx-auto flex min-h-full max-w-3xl flex-col justify-center py-8">
              <div className="mb-6 text-center">
                <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-[#dff1e9] text-[#087b52]">
                  <Sparkles size={28} />
                </div>
                <h2 className="text-xl font-bold text-[#17372d] sm:text-2xl">
                  มีอะไรให้ช่วยเกี่ยวกับระเบียบสินเชื่อ?
                </h2>
                <p className="mt-2 text-sm text-[#6b817a]">
                  เลือกคำถามยอดฮิตด้านล่าง หรือพิมพ์คำถามของคุณได้เลย
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => sendMessage(prompt)}
                    className="min-h-20 rounded-2xl border border-[#dfeae5] bg-white p-4 text-left text-sm font-semibold leading-6 text-[#31584b] shadow-[0_4px_16px_rgba(36,82,66,0.04)] transition hover:-translate-y-0.5 hover:border-[#a9cbbb] hover:shadow-md"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-5">
              {messages.map((message, index) => (
                <div key={index} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                  {message.role === "assistant" ? (
                    <div className="max-w-[92%] rounded-2xl rounded-tl-md border border-[#dde8e3] bg-white px-4 py-3 shadow-sm sm:max-w-[88%]">
                      <div className="mb-2 flex items-center gap-2 text-xs font-bold text-[#087b52]">
                        <ShieldCheck size={15} />
                        ผู้ช่วยระเบียบสินเชื่อ
                      </div>
                      <div className="markdown-body text-[15px] leading-7 text-[#2d493f]">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
                      </div>
                    </div>
                  ) : (
                    <div className="max-w-[85%] rounded-2xl rounded-tr-md bg-[#087b52] px-4 py-3 text-[15px] leading-6 text-white shadow-sm">
                      {message.content}
                    </div>
                  )}
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="rounded-2xl rounded-tl-md border border-[#dde8e3] bg-white px-4 py-3 text-sm text-[#6b817a] shadow-sm">
                    กำลังค้นหาและสรุปข้อมูล...
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="border-t border-[#e1ebe7] bg-white px-4 py-3 sm:px-6">
          <div className="mx-auto max-w-3xl">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                sendMessage();
              }}
              className="flex items-end gap-2 rounded-2xl border border-[#cfe0d8] bg-[#fbfdfc] p-2 focus-within:border-[#6bab91] focus-within:ring-2 focus-within:ring-[#b8dccd]"
            >
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder="พิมพ์คำถามของคุณ..."
                className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-3 py-2.5 text-[15px] outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                aria-label="ส่งคำถาม"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#087b52] text-white transition hover:bg-[#066743] disabled:cursor-not-allowed disabled:bg-[#b5c9c0]"
              >
                <ArrowUp size={20} />
              </button>
            </form>
            <p className="mt-2 text-center text-[11px] leading-4 text-[#82958e]">
              ข้อมูลเป็นการสรุปเบื้องต้นจากระเบียบปี 2570 กรุณาตรวจสอบเงื่อนไขและประกาศล่าสุดจากสหกรณ์
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
