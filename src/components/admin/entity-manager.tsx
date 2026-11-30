"use client";

import { useState } from "react";
import { useApp } from "@/components/shell/app-provider";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { TextKey } from "@/lib/i18n";
import type { Match, Organization, Stadium, User } from "@/types";

type Collection = "organizations" | "stadiums" | "matches" | "users";
type Draft = Record<string, string | boolean>;
type Entity = Organization | Stadium | Match | User;

function makeDraft(collection: Collection, row?: Entity): Draft {
  if (!row)
    return {
      id: crypto.randomUUID(),
      name: "",
      label: "",
      countryCode: "UG",
      city: "",
      stadiumId: "",
      kickoffAt: "2027-06-19T19:00",
      status: "scheduled",
      role: "fan",
      orgId: "",
      active: true,
      isPlaceholder: true,
    };
  return { ...row, kickoffAt: "kickoffAt" in row ? row.kickoffAt.slice(0, 16) : "" };
}

function displayName(row: Entity): string {
  return "label" in row ? row.label : row.name;
}

export function EntityManager({ collection, title }: { collection: Collection; title: TextKey }) {
  const app = useApp();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [assigned, setAssigned] = useState<string[]>([]);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const rows = app.data[collection];

  function field(key: string, label: TextKey, type = "text") {
    return (
      <div className="field">
        <label htmlFor={`admin-${key}`}>{app.t(label)}</label>
        <input
          id={`admin-${key}`}
          type={type}
          value={String(draft?.[key] ?? "")}
          onChange={(event) => setDraft((current) => ({ ...current, [key]: event.target.value }))}
          required
        />
      </div>
    );
  }

  function select(key: string, label: TextKey, options: Array<{ value: string; label: string }>) {
    return (
      <div className="field">
        <label htmlFor={`admin-${key}`}>{app.t(label)}</label>
        <select
          id={`admin-${key}`}
          value={String(draft?.[key] ?? "")}
          onChange={(event) => setDraft((current) => ({ ...current, [key]: event.target.value }))}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    );
  }

  function checkbox(key: string, label: TextKey) {
    return (
      <label className="check-row">
        <input
          type="checkbox"
          checked={Boolean(draft?.[key])}
          onChange={(event) => setDraft((current) => ({ ...current, [key]: event.target.checked }))}
        />
        {app.t(label)}
      </label>
    );
  }

  function startEdit(row?: Entity) {
    setDraft(makeDraft(collection, row));
    setAssigned(
      row && collection === "organizations"
        ? (app.data.orgScopes.find((scope) => scope.orgId === row.id)?.stadiumIds ?? [])
        : [],
    );
    setNotice("");
  }

  function save() {
    if (!draft || app.session?.role !== "admin") return;
    const id = String(draft.id);
    let result;
    if (collection === "organizations")
      result = app.service.updateEntity(app.session, collection, {
        id,
        name: String(draft.name).trim(),
        countryCode: String(draft.countryCode),
      } as Organization);
    else if (collection === "stadiums")
      result = app.service.updateEntity(app.session, collection, {
        id,
        name: String(draft.name).trim(),
        city: String(draft.city).trim(),
        countryCode: String(draft.countryCode),
        isPlaceholder: Boolean(draft.isPlaceholder),
      } as Stadium);
    else if (collection === "matches")
      result = app.service.updateEntity(app.session, collection, {
        id,
        label: String(draft.label).trim(),
        stadiumId: String(draft.stadiumId),
        kickoffAt: new Date(String(draft.kickoffAt)).toISOString(),
        status: String(draft.status) as Match["status"],
      } as Match);
    else
      result = app.service.updateEntity(app.session, collection, {
        id,
        name: String(draft.name).trim(),
        role: String(draft.role) as User["role"],
        orgId: draft.role === "org" ? String(draft.orgId) : undefined,
        active: Boolean(draft.active),
      } as User);
    if (!result.ok) {
      setNotice(app.t("errorGeneric"));
      return;
    }
    if (collection === "organizations")
      app.service.updateEntity(app.session, "orgScopes", { orgId: id, stadiumIds: assigned });
    setNotice(app.t("save"));
    setDraft(null);
  }

  function remove() {
    if (!deleteId || app.session?.role !== "admin") return;
    const result = app.service.deleteEntity(app.session, collection, deleteId);
    setNotice(result.ok ? app.t("delete") : app.t("errorGeneric"));
    setDeleteId(null);
  }

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <h1>{app.t(title)}</h1>
          <p>{app.t("adminRoleText")}</p>
        </div>
        <button className="button primary" type="button" onClick={() => startEdit()}>
          {app.t("add")} {app.t(title)}
        </button>
      </div>
      {notice && (
        <div className="alert info" role="status">
          {notice}
        </div>
      )}
      <div className="table-wrap">
        <table className="table responsive-table">
          <thead>
            <tr>
              <th>{app.t("name")}</th>
              <th>{app.t("status")}</th>
              <th>{app.t("edit")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td data-label={app.t("name")}>{displayName(row)}</td>
                <td data-label={app.t("status")}>
                  {"active" in row
                    ? row.active
                      ? app.t("active")
                      : app.t("closed")
                    : "status" in row
                      ? row.status
                      : "countryCode" in row
                        ? row.countryCode
                        : ""}
                </td>
                <td data-label={app.t("edit")}>
                  <div className="chip-row">
                    <button
                      className="button small secondary"
                      type="button"
                      onClick={() => startEdit(row)}
                    >
                      {app.t("edit")}
                    </button>
                    <button
                      className="button small quiet danger-text"
                      type="button"
                      onClick={() => setDeleteId(row.id)}
                    >
                      {app.t("delete")}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ConfirmDialog
        open={Boolean(draft)}
        title={`${app.t("edit")} ${app.t(title)}`}
        description={app.t("adminRoleText")}
        confirmLabel={app.t("save")}
        onClose={() => setDraft(null)}
        onConfirm={save}
      >
        {draft && (
          <div className="form-stack admin-form">
            {field("id", "ticketCode")}
            {collection === "organizations" && (
              <>
                {field("name", "name")}
                {select(
                  "countryCode",
                  "countryCode",
                  ["KE", "TZ", "UG"].map((value) => ({ value, label: value })),
                )}
                <fieldset className="field">
                  <legend>{app.t("assignedStadiums")}</legend>
                  {app.data.stadiums.map((stadium) => (
                    <label className="check-row" key={stadium.id}>
                      <input
                        type="checkbox"
                        checked={assigned.includes(stadium.id)}
                        onChange={(event) =>
                          setAssigned((current) =>
                            event.target.checked
                              ? [...current, stadium.id]
                              : current.filter((id) => id !== stadium.id),
                          )
                        }
                      />
                      {stadium.name}
                    </label>
                  ))}
                </fieldset>
              </>
            )}
            {collection === "stadiums" && (
              <>
                {field("name", "name")}
                {field("city", "city")}
                {select(
                  "countryCode",
                  "countryCode",
                  ["KE", "TZ", "UG"].map((value) => ({ value, label: value })),
                )}
                {checkbox("isPlaceholder", "demo")}
              </>
            )}
            {collection === "matches" && (
              <>
                {field("label", "name")}
                {select(
                  "stadiumId",
                  "stadium",
                  app.data.stadiums.map((entry) => ({ value: entry.id, label: entry.name })),
                )}
                {field("kickoffAt", "kickoffAt", "datetime-local")}
                {select(
                  "status",
                  "status",
                  ["scheduled", "live", "finished", "changed"].map((value) => ({
                    value,
                    label: value,
                  })),
                )}
              </>
            )}
            {collection === "users" && (
              <>
                {field("name", "name")}
                {select(
                  "role",
                  "role",
                  ["fan", "org", "admin"].map((value) => ({ value, label: value })),
                )}
                {draft.role === "org" &&
                  select(
                    "orgId",
                    "organizations",
                    app.data.organizations.map((entry) => ({ value: entry.id, label: entry.name })),
                  )}
                {checkbox("active", "active")}
              </>
            )}
          </div>
        )}
      </ConfirmDialog>
      <ConfirmDialog
        open={Boolean(deleteId)}
        title={`${app.t("delete")} ${app.t(title)}`}
        description={app.t("deleteConfirmText")}
        confirmLabel={app.t("delete")}
        onClose={() => setDeleteId(null)}
        onConfirm={remove}
        danger
      />
    </div>
  );
}
