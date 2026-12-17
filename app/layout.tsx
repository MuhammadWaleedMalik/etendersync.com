import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "./site-content";
import "./site.css";

export const metadata: Metadata = { title: site.name, description: site.description, icons: { icon: site.icon } };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className={site.style}>
        <header className="top">
          <Link className="wordmark" href="/"><img src={site.icon} width="36" height="36" alt="" />{site.name}</Link>
          <nav aria-label="Main navigation"><Link href="/#examples">Examples</Link><Link href="/account">Account</Link></nav>
        </header>
        {children}
        <footer className="bottom"><span>{site.domain}</span><Link href="/site-admin/">Administration</Link></footer>
      <aside data-deployment-contacts="" aria-label="Demo phone and admin sign-in" style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0.5rem 1.5rem", padding: "0.75rem 1rem", borderTop: "1px solid #d8e0e7", background: "#f5f7f9", color: "#1e293b", fontSize: "0.875rem", lineHeight: 1.6 }}>
        <span><strong>Mock phone</strong> 12345678</span>
        <span><strong>Admin sign-in email</strong> admin@livecattleauct.com</span>
      </aside>
      </body>
    </html>
  );
}
