import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PDF Previews",
  description: "Portfolio PDF previewer",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}