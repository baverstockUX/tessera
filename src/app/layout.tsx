import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tessera — Mockup Variation Generator",
  description: "Generate multiple high-fidelity UI mockup variations from a single prompt using AI. Pick your favorites, build a project, and share with your team.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
