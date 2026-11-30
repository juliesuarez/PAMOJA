"use client";

import { useState } from "react";
import { Megaphone } from "lucide-react";
import { useApp } from "@/components/shell/app-provider";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

const TEMPLATES = [
  {
    id: "gate",
    en: "Gate C is closed. Please use Gate D.",
    sw: "Lango C limefungwa. Tafadhali tumia Lango D.",
  },
  {
    id: "delay",
    en: "The match start is delayed. Please follow steward instructions.",
    sw: "Mwanzo wa mechi umechelewa. Tafadhali fuata maelekezo ya wasimamizi.",
  },
  {
    id: "safe",
    en: "Please stay calm and follow the nearest steward's directions.",
    sw: "Tafadhali tulia na ufuate maelekezo ya msimamizi aliye karibu.",
  },
];

export default function BroadcastsPage() {
  const app = useApp();
  const actor = app.session;
  const scope = app.data.orgScopes.find((entry) => entry.orgId === actor?.orgId);
  const stadiums = app.data.stadiums.filter((entry) => scope?.stadiumIds.includes(entry.id));
  const [stadiumId, setStadiumId] = useState("");
  const [matchId, setMatchId] = useState("");
  const [templateId, setTemplateId] = useState("");
  const [body, setBody] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const selectedStadium = stadiumId || stadiums[0]?.id || "";
  const recipientCount =
    actor?.role === "org"
      ? app.service.listVisible(actor, {
          stadiumId: selectedStadium,
          matchId: matchId || undefined,
        }).length
      : 0;
  const history = actor?.role === "org" ? app.service.listBroadcasts(actor) : [];

  function chooseTemplate(id: string) {
    setTemplateId(id);
    const item = TEMPLATES.find((entry) => entry.id === id);
    setBody(item ? item[app.locale] : "");
  }

  function send() {
    if (!actor || actor.role !== "org") return;
    const result = app.service.sendBroadcast(actor, {
      audience: { stadiumId: selectedStadium, matchId: matchId || undefined },
      body: body.trim(),
      language: app.locale,
      templateId: templateId || undefined,
    });
    if (!result.ok) {
      setNotice(app.t("errorGeneric"));
      setConfirmOpen(false);
      return;
    }
    setNotice(app.t("sendBroadcast"));
    setConfirmOpen(false);
    setBody("");
    setTemplateId("");
    setTimeout(() => app.service.advanceBroadcast(actor, result.value.id), 400);
    setTimeout(() => app.service.advanceBroadcast(actor, result.value.id), 1200);
  }

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <h1>{app.t("broadcasts")}</h1>
          <p>{app.t("sendConfirmText")}</p>
        </div>
      </div>
      {notice && (
        <div className="alert success" role="status">
          {notice}
        </div>
      )}
      <div className="two-col broadcast-layout">
        <section className="panel form-stack">
          <h2>{app.t("compose")}</h2>
          <div className="field">
            <label htmlFor="broadcast-stadium">{app.t("stadium")}</label>
            <select
              id="broadcast-stadium"
              value={selectedStadium}
              onChange={(event) => {
                setStadiumId(event.target.value);
                setMatchId("");
              }}
            >
              {stadiums.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="broadcast-match">{app.t("match")}</label>
            <select
              id="broadcast-match"
              value={matchId}
              onChange={(event) => setMatchId(event.target.value)}
            >
              <option value="">{app.t("allMatches")}</option>
              {app.data.matches
                .filter((entry) => entry.stadiumId === selectedStadium)
                .map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {entry.label}
                  </option>
                ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="broadcast-template">{app.t("template")}</label>
            <select
              id="broadcast-template"
              value={templateId}
              onChange={(event) => chooseTemplate(event.target.value)}
            >
              <option value="">{app.t("customMessage")}</option>
              {TEMPLATES.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry[app.locale]}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="broadcast-body">{app.t("message")}</label>
            <textarea
              id="broadcast-body"
              maxLength={320}
              value={body}
              onChange={(event) => {
                setBody(event.target.value);
                setTemplateId("");
              }}
              aria-describedby="broadcast-count"
            />
            <small id="broadcast-count">{body.length}/320</small>
          </div>
          <button
            className="button primary"
            type="button"
            disabled={!selectedStadium || !body.trim() || !recipientCount}
            onClick={() => setConfirmOpen(true)}
          >
            {app.t("sendBroadcast")} · {recipientCount} {app.t("fans")}
          </button>
        </section>
        <div className="form-stack">
          <section className="panel">
            <h2 className="panel-title">{app.t("preview")}</h2>
            <div className="phone-preview">
              <span className="eyebrow">PAMOJA</span>
              <p>{body || app.t("message")}</p>
              <small>{app.t("demoBanner")}</small>
            </div>
          </section>
          <section className="panel">
            <h2 className="panel-title">{app.t("history")}</h2>
            {history.length ? (
              <ul className="history-list">
                {history.map((entry) => (
                  <li key={entry.id}>
                    <span className="status info">
                      <Megaphone size={16} aria-hidden="true" />
                      {entry.status}
                    </span>
                    <p>{entry.body}</p>
                    <small>
                      {entry.recipientCount} {app.t("fans")}
                    </small>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">{app.t("noBroadcasts")}</p>
            )}
          </section>
        </div>
      </div>
      <ConfirmDialog
        open={confirmOpen}
        title={app.t("sendBroadcast")}
        description={`${app.t("sendConfirmText")} ${recipientCount} ${app.t("fans")}.`}
        confirmLabel={app.t("sendBroadcast")}
        onClose={() => setConfirmOpen(false)}
        onConfirm={send}
      >
        <blockquote className="message-quote">{body}</blockquote>
      </ConfirmDialog>
    </div>
  );
}
