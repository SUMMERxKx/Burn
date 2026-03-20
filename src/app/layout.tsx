import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "QuietDesk — Write. Burn. Release.",
  description: "A cinematic, emotionally immersive space where you write your thoughts on paper placed on a warm wooden desk, and burn them to symbolically release what weighs on your mind. Nothing is saved. Nothing is tracked. Just you and this quiet moment.",
  keywords: ["mental health", "journaling", "mindfulness", "writing", "emotional release", "burn", "ritual"],
  openGraph: {
    title: "QuietDesk — Write. Burn. Release.",
    description: "A digital ritual for letting go. Write your thoughts. Watch them burn. Feel lighter.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
