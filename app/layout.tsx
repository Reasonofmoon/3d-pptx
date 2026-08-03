import type { Metadata } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const siteOrigin = new URL(siteUrl).origin;
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const title = "시각적 사고 — 3D Web Presentation";
const description = "관계·근거·설계를 하나의 3D 세계를 통과하며 이해하는 웹 프레젠테이션";

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title,
  description,
  icons: { icon: `${basePath}/favicon.svg`, shortcut: `${basePath}/favicon.svg` },
  openGraph: {
    title,
    description,
    type: "website",
    images: [{ url: `${basePath}/og.png`, width: 1536, height: 1024 }],
  },
  twitter: { card: "summary_large_image", title, description, images: [`${basePath}/og.png`] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
