import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Counter Flame — Competitive Arena",
  description: "A new competitive home. Find your rivals, build your squad and earn your place.",
  applicationName: "Counter Flame",
  themeColor: "#08090b",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
