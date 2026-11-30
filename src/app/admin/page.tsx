"use client";

import { useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/shell/app-provider";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

const LINKS = [
  ["organizations", "/admin/organizations/"],
  ["stadiums", "/admin/stadiums/"],
  ["matches", "/admin/matches/"],
  ["users", "/admin/users/"],
  ["audit", "/admin/audit/"],
  ["retention", "/admin/retention/"],
] as const;

export default function AdminPage() {
  const app = useApp();
  const [resetOpen, setResetOpen] = useState(false);
  const [notice, setNotice] = useState("");
  function reset() {
    if (app.session?.role !== "admin") return;
    const result = app.service.reset(app.session);
    setNotice(result.ok ? app.t("resetDemo") : app.t("errorGeneric"));
    setResetOpen(false);
  }
  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <h1>{app.t("admin")}</h1>
          <p>{app.t("adminRoleText")}</p>
        </div>
        <button className="button danger" onClick={() => setResetOpen(true)}>
          {app.t("resetDemo")}
        </button>
      </div>
      {notice && (
        <div className="alert success" role="status">
          {notice}
        </div>
      )}
      <div className="stats-grid">
        <div className="stat primary">
          <span className="label">{app.t("registered")}</span>
          <strong className="number">{app.data.registrations.length}</strong>
        </div>
        <div className="stat">
          <span className="label">{app.t("organizations")}</span>
          <strong className="number">{app.data.organizations.length}</strong>
        </div>
        <div className="stat">
          <span className="label">{app.t("stadiums")}</span>
          <strong className="number">{app.data.stadiums.length}</strong>
        </div>
        <div className="stat">
          <span className="label">{app.t("matches")}</span>
          <strong className="number">{app.data.matches.length}</strong>
        </div>
      </div>
      <div className="three-col admin-links">
        {LINKS.map(([key, href]) => (
          <Link href={href} className="panel role-card" key={href}>
            <h2>{app.t(key)}</h2>
            <span className="muted">{app.t("edit")}</span>
          </Link>
        ))}
      </div>
      <ConfirmDialog
        open={resetOpen}
        title={app.t("resetDemo")}
        description={app.t("resetConfirmText")}
        confirmLabel={app.t("resetDemo")}
        onClose={() => setResetOpen(false)}
        onConfirm={reset}
        danger
      />
    </div>
  );
}
