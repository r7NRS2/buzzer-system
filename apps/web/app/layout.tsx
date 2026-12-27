import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Buzzer Arena",
  description: "منصة المسابقات المباشرة"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}
