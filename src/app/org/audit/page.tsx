"use client";

import { useApp } from "@/components/shell/app-provider";

export default function OrganizerAuditPage() {
  const app = useApp();
  const entries = app.session?.role === "org" ? app.service.listAudit(app.session) : [];
  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <h1>{app.t("audit")}</h1>
          <p>{app.t("orgRoleText")}</p>
        </div>
      </div>
      <div className="table-wrap">
        <table className="table responsive-table">
          <thead>
            <tr>
              <th>{app.t("matchDate")}</th>
              <th>{app.t("users")}</th>
              <th>{app.t("status")}</th>
              <th>{app.t("note")}</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.id}>
                <td data-label={app.t("matchDate")}>{entry.at.slice(0, 16).replace("T", " ")}</td>
                <td data-label={app.t("users")}>{entry.actorId}</td>
                <td data-label={app.t("status")}>{entry.action}</td>
                <td data-label={app.t("note")}>{entry.targetType}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!entries.length && <p className="empty">{app.t("noResults")}</p>}
      </div>
    </div>
  );
}
