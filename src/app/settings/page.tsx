"use client";

import { useState } from "react";
import { useApp } from "@/components/shell/app-provider";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export default function SettingsPage() {
  const app = useApp();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const count = app.service.listMine(app.ownerKey).length;

  function deleteAll() {
    const records = app.service.listMine(app.ownerKey);
    records.forEach((entry) => app.service.deleteRegistration(entry.id, app.ownerKey));
    setNotice(app.t("deleteAll"));
    setDeleteOpen(false);
  }

  return (
    <div className="container fan page">
      <div className="page-head">
        <div>
          <h1>{app.t("settings")}</h1>
          <p>{app.t("privacyNote")}</p>
        </div>
      </div>
      {notice && (
        <div className="alert success" role="status">
          {notice}
        </div>
      )}
      <div className="form-stack">
        <section className="panel">
          <h2 className="panel-title">{app.t("language")}</h2>
          <div className="chip-row">
            <button
              className={`button ${app.locale === "en" ? "primary" : "secondary"}`}
              type="button"
              onClick={() => app.setLocale("en")}
            >
              {app.t("english")}
            </button>
            <button
              className={`button ${app.locale === "sw" ? "primary" : "secondary"}`}
              type="button"
              onClick={() => app.setLocale("sw")}
            >
              {app.t("swahili")}
            </button>
          </div>
        </section>
        <section className="panel">
          <h2 className="panel-title">{app.t("deleteAll")}</h2>
          <p className="muted">{app.t("deleteConfirmText")}</p>
          <button
            className="button danger"
            type="button"
            disabled={!count}
            onClick={() => setDeleteOpen(true)}
          >
            {app.t("deleteAll")} ({count})
          </button>
        </section>
      </div>
      <ConfirmDialog
        open={deleteOpen}
        title={app.t("deleteAll")}
        description={app.t("deleteConfirmText")}
        confirmLabel={app.t("deleteAll")}
        onClose={() => setDeleteOpen(false)}
        onConfirm={deleteAll}
        danger
      />
    </div>
  );
}
