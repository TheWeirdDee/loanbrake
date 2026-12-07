import type { Metadata, Viewport } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";
import { copy, REPO_URL } from "@/lib/copy";
import { SmoothPage } from "@/components/SmoothPage";

export const metadata: Metadata = {
  title: copy.browserTitle,
  description: copy.oneLiner,
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header>
          <div className="bar">
            <Link className="brand" href="/">
              {copy.name}
            </Link>
            <nav aria-label="Main">
              <ul>
                <li><Link href="/proof">{copy.landing.footerLinks.proof}</Link></li>
                <li><Link href="/status">{copy.landing.footerLinks.status}</Link></li>
                <li><a href={REPO_URL}>{copy.landing.footerLinks.github}</a></li>
              </ul>
            </nav>
          </div>
        </header>
        <SmoothPage><main>{children}</main>
        <footer>
          <div className="bar">
            <span className="brand">{copy.name}</span>
            <p>{copy.landing.footer}</p>
            <ul>
              <li>
                <Link href="/proof">{copy.landing.footerLinks.proof}</Link>
              </li>
              <li>
                <Link href="/status">{copy.landing.footerLinks.status}</Link>
              </li>
              <li>
                <a href={REPO_URL}>{copy.landing.footerLinks.github}</a>
              </li>
            </ul>
          </div>
        </footer></SmoothPage>
      </body>
    </html>
  );
}
