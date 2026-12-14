import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Media Factory · Multi-Machine Studio Control Center",
  description:
    "Điều phối render đa máy, quản trị nội dung & QA tự động cho hệ sinh thái 8 kênh Media Factory.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap"
        />
      </head>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
