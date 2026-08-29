import type { Metadata } from "next";
import "./globals.css";
import { Nav } from "@/components/Nav";

export const metadata: Metadata = {
  title: "AI Media Studio",
  description: "Generate images and video from a prompt.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-body min-h-screen">
        <div className="flex min-h-screen">
          <Nav />
          <main className="flex-1 px-6 py-8 md:px-12 md:py-10">{children}</main>
        </div>
      </body>
    </html>
  );
}
