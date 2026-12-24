import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ผู้ช่วยตอบคำถามด้านสินเชื่อ สหกรณ์ออมทรัพย์ รพ.มหาราชนครราชสีมา",
  description: "ระบบถามตอบระเบียบสินเชื่อและข้อบังคับสหกรณ์ ปี 2570"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
