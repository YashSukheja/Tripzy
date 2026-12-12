import type { Metadata } from "next";
import { Bricolage_Grotesque, Mukta } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

// Mukta covers Devanagari as well, so Hindi plans use the same typeface.
const body = Mukta({
  variable: "--font-mukta",
  subsets: ["latin", "devanagari"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "Tripzy: group trips, planned and checked",
  description:
    "Describe your group trip in one message. Tripzy plans it, checks budget, weather and travel time, and fixes what doesn't fit.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
