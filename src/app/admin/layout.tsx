"use client";

import Link from "next/link";
import { useApp } from "@/components/shell/app-provider";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { session, t } = useApp();
  if (session?.role !== "admin")
    return (
      <div className="container page">
        <div className="panel empty">
          <h1>{t("signInAdmin")}</h1>
          <p>{t("forbidden")}</p>
          <Link className="button primary" href="/">
            {t("home")}
          </Link>
        </div>
      </div>
    );
  return children;
}
