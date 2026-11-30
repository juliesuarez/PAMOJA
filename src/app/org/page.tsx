"use client";

import Link from "next/link";
import { useState } from "react";
import { useApp } from "@/components/shell/app-provider";
import { BarChart } from "@/components/org/bar-chart";
import { countryName } from "@/data/countries";

export default function OrganizerDashboard() {
  const app = useApp();
  const [stadiumId, setStadiumId] = useState("");
  const [matchId, setMatchId] = useState("");
  const [country, setCountry] = useState("");
  const actor = app.session;
  if (!actor || actor.role !== "org") return null;
  const scope = app.data.orgScopes.find((entry) => entry.orgId === actor.orgId);
  const stadiums = app.data.stadiums.filter((entry) => scope?.stadiumIds.includes(entry.id));
  const visible = app.service.listVisible(actor);
  const filtered = app.service.listVisible(actor, {
    stadiumId: stadiumId || undefined,
    matchId: matchId || undefined,
    country: country || undefined,
  });
  const byStadium: Record<string, number> = {};
  const byCountry: Record<string, number> = {};
  filtered.forEach((entry) => {
    const label =
      app.data.stadiums.find((item) => item.id === entry.stadiumId)?.name ?? app.t("unassigned");
    byStadium[label] = (byStadium[label] ?? 0) + 1;
    const countryLabel = countryName(entry.country);
    byCountry[countryLabel] = (byCountry[countryLabel] ?? 0) + 1;
  });
  const today = new Date().toISOString().slice(0, 10);
  const stats = [
    [app.t("registered"), filtered.length],
    [app.t("today"), filtered.filter((entry) => entry.createdAt.slice(0, 10) === today).length],
    [app.t("countries"), Object.keys(byCountry).length],
    [
      app.t("stadiumsCount"),
      Object.keys(byStadium).filter((item) => item !== app.t("unassigned")).length,
    ],
  ] as const;
  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <p className="eyebrow">{app.t("signInOrg")}</p>
          <h1>{app.t("dashboard")}</h1>
          <p>{app.t("orgRoleText")}</p>
        </div>
        <Link href="/org/broadcasts/" className="button primary">
          {app.t("sendBroadcast")}
        </Link>
      </div>
      <div className="toolbar">
        <div className="chip-row">
          <div className="field">
            <label htmlFor="dash-stadium">{app.t("stadium")}</label>
            <select
              id="dash-stadium"
              value={stadiumId}
              onChange={(event) => {
                setStadiumId(event.target.value);
                setMatchId("");
              }}
            >
              <option value="">{app.t("allStadiums")}</option>
              {stadiums.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.name}
                </option>
              ))}
              <option value="unassigned">{app.t("unassigned")}</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="dash-match">{app.t("match")}</label>
            <select
              id="dash-match"
              value={matchId}
              onChange={(event) => setMatchId(event.target.value)}
            >
              <option value="">{app.t("allMatches")}</option>
              {app.data.matches
                .filter((entry) => !stadiumId || entry.stadiumId === stadiumId)
                .filter((entry) => stadiums.some((stadium) => stadium.id === entry.stadiumId))
                .map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {entry.label}
                  </option>
                ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="dash-country">{app.t("country")}</label>
            <select
              id="dash-country"
              value={country}
              onChange={(event) => setCountry(event.target.value)}
            >
              <option value="">{app.t("allCountries")}</option>
              {[...new Set(visible.map((entry) => entry.country))].map((entry) => (
                <option key={entry} value={entry}>
                  {countryName(entry)}
                </option>
              ))}
            </select>
          </div>
        </div>
        {(stadiumId || matchId || country) && (
          <button
            className="button quiet"
            onClick={() => {
              setStadiumId("");
              setMatchId("");
              setCountry("");
            }}
          >
            {app.t("clearFilters")}
          </button>
        )}
      </div>
      <div className="stats-grid">
        {stats.map(([label, number], index) => (
          <div className={`stat ${index === 0 ? "primary" : ""}`} key={label}>
            <span className="label">{label}</span>
            <strong className="number">{number}</strong>
          </div>
        ))}
      </div>
      <p className="muted dashboard-note">
        {app.t("unassigned")}: {visible.filter((entry) => !entry.stadiumId).length}
      </p>
      {filtered.length ? (
        <div className="two-col">
          <BarChart title={app.t("byStadium")} counts={byStadium} />
          <BarChart title={app.t("byCountry")} counts={byCountry} />
        </div>
      ) : (
        <div className="panel empty">
          <p>{app.t("noResults")}</p>
          <button
            className="button secondary"
            onClick={() => {
              setStadiumId("");
              setMatchId("");
              setCountry("");
            }}
          >
            {app.t("clearFilters")}
          </button>
        </div>
      )}
    </div>
  );
}
