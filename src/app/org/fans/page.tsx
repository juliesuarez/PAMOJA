"use client";

import { FormEvent, useEffect, useState } from "react";
import { Copy, Eye, EyeOff, Search } from "lucide-react";
import { useApp } from "@/components/shell/app-provider";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { countryName } from "@/data/countries";

const PAGE_SIZE = 25;
const REVEAL_MS = 30_000;

function downloadCsv(csv: string): void {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `pamoja-register-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export default function FansPage() {
  const app = useApp();
  const actor = app.session;
  const [searchText, setSearchText] = useState("");
  const [query, setQuery] = useState("");
  const [stadiumId, setStadiumId] = useState("");
  const [country, setCountry] = useState("");
  const [page, setPage] = useState(1);
  const [searchError, setSearchError] = useState("");
  const [notice, setNotice] = useState("");
  const [revealId, setRevealId] = useState<string | null>(null);
  const [revealReason, setRevealReason] = useState("");
  const [revealed, setRevealed] = useState<{ id: string; phone: string; until: number } | null>(
    null,
  );
  const [exportOpen, setExportOpen] = useState(false);
  const [fullNumbers, setFullNumbers] = useState(false);
  const [exportReason, setExportReason] = useState("");
  const [safetyWork, setSafetyWork] = useState(false);
  const filters = {
    stadiumId: stadiumId || undefined,
    country: country || undefined,
    query: query || undefined,
  };
  const rows = actor?.role === "org" ? app.service.listVisible(actor, filters) : [];
  const scope = app.data.orgScopes.find((entry) => entry.orgId === actor?.orgId);
  const stadiums = app.data.stadiums.filter((entry) => scope?.stadiumIds.includes(entry.id));
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const shown = rows.slice(
    (Math.min(page, pages) - 1) * PAGE_SIZE,
    Math.min(page, pages) * PAGE_SIZE,
  );

  useEffect(() => {
    if (!revealed) return;
    const timer = setTimeout(() => setRevealed(null), Math.max(0, revealed.until - Date.now()));
    return () => clearTimeout(timer);
  }, [revealed]);

  function runSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!actor || actor.role !== "org") return;
    const result = app.service.search(actor, searchText, {
      stadiumId: stadiumId || undefined,
      country: country || undefined,
    });
    if (!result.ok) {
      setSearchError(app.t("searchHint"));
      return;
    }
    setQuery(searchText.trim());
    setSearchError("");
    setPage(1);
  }

  function reveal() {
    if (!actor || actor.role !== "org" || !revealId) return;
    const result = app.service.revealPhone(actor, revealId, revealReason);
    if (result.ok)
      setRevealed({ id: revealId, phone: result.value, until: Date.now() + REVEAL_MS });
    else setNotice(app.t("errorGeneric"));
    setRevealId(null);
    setRevealReason("");
  }

  function exportRows() {
    if (!actor || actor.role !== "org") return;
    const result = app.service.exportCsv(actor, filters, {
      includeFullPhone: fullNumbers,
      reason: exportReason,
    });
    if (result.ok) {
      downloadCsv(result.value);
      setNotice(`${app.t("export")}: ${rows.length}`);
      setExportOpen(false);
      setFullNumbers(false);
      setExportReason("");
      setSafetyWork(false);
    } else setNotice(app.t("errorGeneric"));
  }

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <h1>{app.t("fans")}</h1>
          <p>{app.t("searchHint")}</p>
        </div>
        <button className="button secondary" type="button" onClick={() => setExportOpen(true)}>
          {app.t("export")}
        </button>
      </div>
      {notice && (
        <div className="alert info" role="status">
          {notice}
        </div>
      )}
      <form className="toolbar" onSubmit={runSearch}>
        <div className="field search-field">
          <label htmlFor="fan-search">{app.t("searchLabel")}</label>
          <div className="input-with-icon">
            <Search size={18} aria-hidden="true" />
            <input
              className="filter-input"
              id="fan-search"
              type="search"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              aria-describedby="search-error"
            />
          </div>
          {searchError && (
            <span id="search-error" className="field-error" role="alert">
              {searchError}
            </span>
          )}
        </div>
        <div className="field">
          <label htmlFor="fan-stadium">{app.t("stadium")}</label>
          <select
            id="fan-stadium"
            value={stadiumId}
            onChange={(event) => {
              setStadiumId(event.target.value);
              setPage(1);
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
          <label htmlFor="fan-country">{app.t("country")}</label>
          <select
            id="fan-country"
            value={country}
            onChange={(event) => {
              setCountry(event.target.value);
              setPage(1);
            }}
          >
            <option value="">{app.t("allCountries")}</option>
            {[...new Set(app.data.registrations.map((entry) => entry.country))].map((entry) => (
              <option key={entry} value={entry}>
                {countryName(entry)}
              </option>
            ))}
          </select>
        </div>
        <button className="button primary" type="submit">
          {app.t("searchLabel")}
        </button>
        {(query || stadiumId || country) && (
          <button
            className="button quiet"
            type="button"
            onClick={() => {
              setSearchText("");
              setQuery("");
              setStadiumId("");
              setCountry("");
              setPage(1);
            }}
          >
            {app.t("clearFilters")}
          </button>
        )}
      </form>
      <p className="muted result-count">
        {rows.length} {app.t("fans")}
      </p>
      {rows.length ? (
        <>
          <div className="table-wrap">
            <table className="table responsive-table">
              <thead>
                <tr>
                  <th>{app.t("ticketCode")}</th>
                  <th>{app.t("match")}</th>
                  <th>{app.t("country")}</th>
                  <th>{app.t("phone")}</th>
                  <th>{app.t("status")}</th>
                  <th>{app.t("reveal")}</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((row) => {
                  const match = app.data.matches.find((entry) => entry.id === row.matchId);
                  const open = revealed?.id === row.id;
                  return (
                    <tr key={row.id}>
                      <td data-label={app.t("ticketCode")} className="mono">
                        {row.ticketCode}
                      </td>
                      <td data-label={app.t("match")}>
                        {match?.label ?? row.otherMatch?.venue ?? app.t("otherMatch")}
                      </td>
                      <td data-label={app.t("country")}>{countryName(row.country)}</td>
                      <td
                        data-label={app.t("phone")}
                        className="mono"
                        aria-label={open ? undefined : `${app.t("masked")}, ${row.phone.slice(-3)}`}
                      >
                        {open ? revealed.phone : row.phone}
                      </td>
                      <td data-label={app.t("status")}>
                        <span className="status safe">{app.t("registered")}</span>
                      </td>
                      <td data-label={app.t("reveal")}>
                        <div className="chip-row">
                          {open ? (
                            <>
                              <button
                                className="button small secondary"
                                type="button"
                                onClick={() =>
                                  navigator.clipboard
                                    .writeText(revealed.phone)
                                    .then(() => setNotice(app.t("copy")))
                                    .catch(() => setNotice(app.t("errorGeneric")))
                                }
                              >
                                <Copy size={16} aria-hidden="true" />
                                {app.t("copy")}
                              </button>
                              <button
                                className="button small quiet"
                                type="button"
                                onClick={() => setRevealed(null)}
                              >
                                <EyeOff size={16} aria-hidden="true" />
                                {app.t("hide")}
                              </button>
                            </>
                          ) : (
                            <button
                              className="button small secondary"
                              type="button"
                              onClick={() => setRevealId(row.id)}
                            >
                              <Eye size={16} aria-hidden="true" />
                              {app.t("reveal")}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="pagination">
            <button
              className="button small secondary"
              type="button"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </button>
            <span className="mono">
              {page} / {pages}
            </span>
            <button
              className="button small secondary"
              type="button"
              disabled={page >= pages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </button>
          </div>
        </>
      ) : (
        <div className="panel empty">
          <p>{app.t("noResults")}</p>
          <button
            className="button secondary"
            onClick={() => {
              setSearchText("");
              setQuery("");
              setStadiumId("");
              setCountry("");
            }}
          >
            {app.t("clearFilters")}
          </button>
        </div>
      )}
      <ConfirmDialog
        open={Boolean(revealId)}
        title={app.t("reveal")}
        description={app.t("revealConfirmText")}
        confirmLabel={app.t("reveal")}
        onClose={() => setRevealId(null)}
        onConfirm={reveal}
      >
        <div className="field">
          <label htmlFor="reveal-reason">{app.t("reason")}</label>
          <input
            id="reveal-reason"
            type="text"
            maxLength={120}
            value={revealReason}
            onChange={(event) => setRevealReason(event.target.value)}
          />
          <span className="field-hint">Optional</span>
        </div>
      </ConfirmDialog>
      <ConfirmDialog
        open={exportOpen}
        title={app.t("exportTitle")}
        description={`${app.t("exportText")} ${rows.length} ${app.t("fans")}.`}
        confirmLabel={app.t("download")}
        onClose={() => setExportOpen(false)}
        onConfirm={exportRows}
        disabled={fullNumbers && (!safetyWork || !exportReason.trim())}
      >
        <label className="check-row">
          <input
            type="checkbox"
            checked={fullNumbers}
            onChange={(event) => setFullNumbers(event.target.checked)}
          />
          {app.t("fullNumbers")}
        </label>
        {fullNumbers && (
          <>
            <div className="field">
              <label htmlFor="export-reason">{app.t("reason")}</label>
              <input
                id="export-reason"
                type="text"
                maxLength={120}
                value={exportReason}
                onChange={(event) => setExportReason(event.target.value)}
              />
            </div>
            <label className="check-row">
              <input
                type="checkbox"
                checked={safetyWork}
                onChange={(event) => setSafetyWork(event.target.checked)}
              />
              {app.t("safetyWork")}
            </label>
          </>
        )}
      </ConfirmDialog>
    </div>
  );
}
