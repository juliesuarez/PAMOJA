"use client";

import { MessageSquare } from "lucide-react";
import { useApp } from "@/components/shell/app-provider";

export default function MessagesPage() {
  const app = useApp();
  const messages = app.service.listMessages(app.ownerKey);
  return (
    <div className="container fan page">
      <div className="page-head">
        <div>
          <h1>{app.t("messages")}</h1>
          <p>{app.t("sendConfirmText")}</p>
        </div>
      </div>
      {messages.length ? (
        <ul className="message-list">
          {messages.map((entry) => (
            <li className="panel" key={`${entry.broadcastId}-${entry.registrationId}`}>
              <div className="toolbar">
                <span className="status safe">
                  <MessageSquare size={16} aria-hidden="true" />
                  {entry.state}
                </span>
                <time className="muted" dateTime={entry.broadcast.createdAt}>
                  {new Intl.DateTimeFormat(app.locale === "sw" ? "sw-KE" : "en-KE", {
                    dateStyle: "medium",
                    timeStyle: "short",
                    timeZone: "Africa/Kampala",
                  }).format(new Date(entry.broadcast.createdAt))}
                </time>
              </div>
              <p>{entry.broadcast.body}</p>
            </li>
          ))}
        </ul>
      ) : (
        <div className="panel empty">{app.t("noMessages")}</div>
      )}
    </div>
  );
}
