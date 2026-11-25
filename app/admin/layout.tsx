import type { Metadata } from "next";
import { slamDunk } from "../fonts";
import "./icons.css";
import "./admin.css";

export const metadata: Metadata = {
  title: { default: "Admin ABC", template: "%s · Admin ABC" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr-FR" className={slamDunk.variable} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/abc.svg" type="image/svg+xml" />
      </head>
      <body className="admin-body" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
