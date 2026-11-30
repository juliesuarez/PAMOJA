"use client";

import { useState } from "react";
import { useApp } from "@/components/shell/app-provider";
import type { Incident } from "@/types";

export default function IncidentsPage() {
  const app = useApp();
  const actor = app.session;
  const incidents =
    actor?.role === "org"
      ? app.service
          .listIncidents(actor)
          .slice()
          .sort((a, b) =>
            a.status === "open"
              ? -1
              : b.status === "open"
                ? 1
                : b.createdAt.localeCompare(a.createdAt),
          )
      : [];
  const scope = app.data.orgScopes.find((entry) => entry.orgId === actor?.orgId);
  const stadiums = app.data.stadiums.filter((entry) => scope?.stadiumIds.includes(entry.id));
  const [stadiumId, setStadiumId] = useState("");
  const [kind, setKind] = useState<Incident["kind"]>("other");
  const [note, setNote] = useState("");
  const [notice, setNotice] = useState("");

  function createIncident() {
    if (!actor || actor.role !== "org") return;
    const result = app.service.createIncident(actor, {
      stadiumId: stadiumId || stadiums[0]?.id || "",
      kind,
      note,
    });
    setNotice(result.ok ? app.t("incidents") : app.t("errorGeneric"));
    if (result.ok) setNote("");
  }

  function updateIncident(id: string, status: Incident["status"]) {
    if (!actor || actor.role !== "org") return;
    const result = app.service.updateIncident(actor, id, status);
    setNotice(result.ok ? app.t(status) : app.t("errorGeneric"));
  }

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <h1>{app.t("incidents")}</h1>
          <p>{app.t("orgRoleText")}</p>
        </div>
      </div>
      {notice && (
        <div className="alert info" role="status">
          {notice}
        </div>
      )}
      <div className="two-col incident-layout">
        <section className="panel">
          <h2 className="panel-title">{app.t("incidents")}</h2>
          {incidents.length ? (
            <ul className="incident-list">
              {incidents.map((entry) => (
                <li key={entry.id}>
                  <div className="toolbar">
                    <strong>{entry.kind.replaceAll("_", " ")}</strong>
                    <span className={`status ${entry.status === "open" ? "danger" : "safe"}`}>
                      {app.t(entry.status)}
                    </span>
                  </div>
                  <p>{entry.note}</p>
                  <small>
                    {app.data.stadiums.find((item) => item.id === entry.stadiumId)?.name ??
                      app.t("unassigned")}
                  </small>
                  <div className="field">
                    <label htmlFor={`incident-${entry.id}`}>{app.t("status")}</label>
                    <select
                      id={`incident-${entry.id}`}
                      value={entry.status}
                      onChange={(event) =>
                        updateIncident(entry.id, event.target.value as Incident["status"])
                      }
                    >
                      <option value="open">{app.t("open")}</option>
                      <option value="acknowledged">{app.t("acknowledged")}</option>
                      <option value="closed">{app.t("closed")}</option>
                    </select>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">{app.t("noIncidents")}</p>
          )}
        </section>
        <section className="panel form-stack">
          <h2>
            {app.t("add")} {app.t("incidents")}
          </h2>
          <div className="field">
            <label htmlFor="incident-stadium">{app.t("stadium")}</label>
            <select
              id="incident-stadium"
              value={stadiumId || stadiums[0]?.id || ""}
              onChange={(event) => setStadiumId(event.target.value)}
            >
              {stadiums.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="incident-kind">{app.t("other")}</label>
            <select
              id="incident-kind"
              value={kind}
              onChange={(event) => setKind(event.target.value as Incident["kind"])}
            >
              <option value="other">{app.t("other")}</option>
              <option value="medical">{app.t("medical")}</option>
              <option value="lost_child">{app.t("lostChild")}</option>
              <option value="fixture_change">{app.t("match")}</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="incident-note">{app.t("note")}</label>
            <textarea
              id="incident-note"
              value={note}
              maxLength={500}
              onChange={(event) => setNote(event.target.value)}
            />
          </div>
          <button
            className="button primary"
            type="button"
            disabled={!note.trim()}
            onClick={createIncident}
          >
            {app.t("add")}
          </button>
        </section>
      </div>
    </div>
  );
}
