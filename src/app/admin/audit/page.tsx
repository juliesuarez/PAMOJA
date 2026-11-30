"use client";

import { useState } from "react";
import { useApp } from "@/components/shell/app-provider";

export default function AdminAuditPage() {
  const app = useApp();
  const [action, setAction] = useState("");
  const [actorId, setActorId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const entries =
    app.session?.role === "admin"
      ? app.service.listAudit(app.session, {
          action: action || undefined,
          actorId: actorId || undefined,
          from: from || undefined,
          to: to || undefined,
        })
      : [];
  const actions = [...new Set(app.data.audit.map((entry) => entry.action))];
  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <h1>{app.t("audit")}</h1>
          <p>{app.t("adminRoleText")}</p>
        </div>
      </div>
      <div className="toolbar">
        <div className="field">
          <label htmlFor="audit-action">{app.t("status")}</label>
          <select
            id="audit-action"
            value={action}
            onChange={(event) => setAction(event.target.value)}
          >
            <option value="">{app.t("allMatches")}</option>
            {actions.map((entry) => (
              <option key={entry} value={entry}>
                {entry}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="audit-actor">{app.t("users")}</label>
          <select
            id="audit-actor"
            value={actorId}
            onChange={(event) => setActorId(event.target.value)}
          >
            <option value="">{app.t("allCountries")}</option>
            {app.data.users.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="audit-from">From</label>
          <input
            id="audit-from"
            type="date"
            value={from}
            onChange={(event) => setFrom(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="audit-to">To</label>
          <input
            id="audit-to"
            type="date"
            value={to}
            onChange={(event) => setTo(event.target.value)}
          />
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
                <td data-label={app.t("note")}>
                  {entry.targetType} · {entry.targetId}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!entries.length && <p className="empty">{app.t("noResults")}</p>}
      </div>
    </div>
  );
}
