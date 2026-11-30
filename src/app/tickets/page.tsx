"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, LifeBuoy, Trash2 } from "lucide-react";
import { useApp } from "@/components/shell/app-provider";
import { TicketStub } from "@/components/fan/ticket-stub";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { maskPhone } from "@/lib/privacy";

export default function TicketsPage() {
  const app = useApp();
  const tickets = app.service.listMine(app.ownerKey);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [helpReason, setHelpReason] = useState("medical");
  const [notice, setNotice] = useState("");
  const selected = tickets.find((entry) => entry.id === selectedId) ?? tickets[0];
  const stadiumName = selected
    ? (app.data.stadiums.find((entry) => entry.id === selected.stadiumId)?.name ??
      selected.otherMatch?.venue)
    : undefined;
  const matchDate = selected
    ? (app.data.matches.find((entry) => entry.id === selected.matchId)?.kickoffAt.slice(0, 10) ??
      selected.otherMatch?.date)
    : undefined;

  function checkSafe() {
    if (!selected) return;
    const result = app.service.checkIn(selected.id, app.ownerKey, "safe");
    setNotice(result.ok ? app.t("safe") : app.t("errorGeneric"));
  }

  function requestHelp() {
    if (!selected) return;
    const result = app.service.checkIn(selected.id, app.ownerKey, "help", helpReason);
    setNotice(result.ok ? app.t("sendHelp") : app.t("errorGeneric"));
    setHelpOpen(false);
  }

  function removeTicket() {
    if (!selected) return;
    const result = app.service.deleteRegistration(selected.id, app.ownerKey);
    setNotice(result.ok ? app.t("deleteRegistration") : app.t("errorGeneric"));
    setSelectedId(null);
    setDeleteOpen(false);
  }

  return (
    <div className="container fan page">
      <div className="page-head">
        <div>
          <h1>{app.t("myTicketsTitle")}</h1>
          <p>{app.t("myTicketsText")}</p>
        </div>
        <Link className="button primary" href="/register/">
          {app.t("registerButton")}
        </Link>
      </div>
      {notice && (
        <div className="alert success" role="status">
          {notice}
        </div>
      )}
      {!tickets.length ? (
        <div className="panel empty">
          <p>{app.t("noTickets")}</p>
          <Link className="button primary" href="/register/">
            {app.t("registerButton")}
          </Link>
        </div>
      ) : (
        <div className="two-col ticket-layout">
          <div className="panel">
            <h2 className="panel-title">{app.t("tickets")}</h2>
            <ul className="ticket-list">
              {tickets.map((entry) => (
                <li key={entry.id}>
                  <button
                    className={`ticket-row ${selected?.id === entry.id ? "selected" : ""}`}
                    type="button"
                    onClick={() => setSelectedId(entry.id)}
                    aria-current={selected?.id === entry.id ? "true" : undefined}
                  >
                    <span className="mono">{entry.ticketCode}</span>
                    <small>
                      {app.data.stadiums.find((item) => item.id === entry.stadiumId)?.name ??
                        entry.otherMatch?.venue}
                    </small>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="form-stack">
            <div className="ticket ticket-detail">
              <div className="ticket-main">
                <h2>{app.t("viewTicket")}</h2>
                <p className="muted">
                  {selected?.checkIn?.state === "safe"
                    ? app.t("safe")
                    : selected?.checkIn?.state === "help"
                      ? app.t("needHelp")
                      : app.t("privacyNote")}
                </p>
              </div>
              <TicketStub
                ticketCode={selected?.ticketCode}
                phone={selected ? maskPhone(selected.phone, selected.dialCode) : undefined}
                stadium={stadiumName}
                date={matchDate}
              />
            </div>
            <div className="safety-actions">
              <button className="button primary" type="button" onClick={checkSafe}>
                <CheckCircle2 size={20} aria-hidden="true" />
                {app.t("safe")}
              </button>
              <button className="button danger" type="button" onClick={() => setHelpOpen(true)}>
                <LifeBuoy size={20} aria-hidden="true" />
                {app.t("needHelp")}
              </button>
            </div>
            <button
              className="button quiet danger-text"
              type="button"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 size={18} aria-hidden="true" />
              {app.t("deleteRegistration")}
            </button>
          </div>
        </div>
      )}
      <ConfirmDialog
        open={helpOpen}
        title={app.t("needHelp")}
        description={app.t("helpReason")}
        confirmLabel={app.t("sendHelp")}
        onClose={() => setHelpOpen(false)}
        onConfirm={requestHelp}
        danger
      >
        <div className="field">
          <label htmlFor="help-reason">{app.t("helpReason")}</label>
          <select
            id="help-reason"
            value={helpReason}
            onChange={(event) => setHelpReason(event.target.value)}
          >
            <option value="medical">{app.t("medical")}</option>
            <option value="lost child">{app.t("lostChild")}</option>
            <option value="unsafe crowd">{app.t("unsafeCrowd")}</option>
            <option value="other">{app.t("other")}</option>
          </select>
        </div>
      </ConfirmDialog>
      <ConfirmDialog
        open={deleteOpen}
        title={app.t("deleteRegistration")}
        description={app.t("deleteConfirmText")}
        confirmLabel={app.t("deleteButton")}
        onClose={() => setDeleteOpen(false)}
        onConfirm={removeTicket}
        danger
      />
    </div>
  );
}
