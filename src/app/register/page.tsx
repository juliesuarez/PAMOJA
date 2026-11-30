"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { COUNTRIES, HOST_COUNTRIES, AFRICAN_COUNTRIES, OUTSIDE_COUNTRIES } from "@/data/countries";
import { TicketStub } from "@/components/fan/ticket-stub";
import { useApp } from "@/components/shell/app-provider";
import { maskPhone, normalizeTicket } from "@/lib/privacy";
import type { Registration } from "@/types";

const formSchema = z
  .object({
    stadiumId: z.string(),
    matchId: z.string().min(1),
    venue: z.string(),
    date: z.string(),
    country: z.string().min(2),
    dialCode: z.string().regex(/^\d{1,4}$/),
    nationalPhone: z.string().min(6),
    ticketCode: z.string().min(6),
    consent: z.boolean().refine(Boolean),
  })
  .superRefine((values, context) => {
    if (values.matchId === "OTHER" && !values.venue.trim())
      context.addIssue({ code: "custom", path: ["venue"], message: "required" });
    if (values.matchId === "OTHER" && !/^\d{4}-\d{2}-\d{2}$/.test(values.date))
      context.addIssue({ code: "custom", path: ["date"], message: "required" });
    if (!/^[A-Z0-9-]{6,24}$/.test(normalizeTicket(values.ticketCode)))
      context.addIssue({ code: "custom", path: ["ticketCode"], message: "invalidTicket" });
    if (!/^\d{6,12}$/.test(values.nationalPhone.replace(/\D/g, "").replace(/^0+/, "")))
      context.addIssue({ code: "custom", path: ["nationalPhone"], message: "invalidPhone" });
  });
type FormValues = z.infer<typeof formSchema>;

function formatMatchDate(value: string, locale: "en" | "sw"): string {
  return new Intl.DateTimeFormat(locale === "sw" ? "sw-KE" : "en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Kampala",
  }).format(new Date(value));
}

export default function RegisterPage() {
  const app = useApp();
  const [pending, setPending] = useState<Registration | null>(null);
  const [complete, setComplete] = useState<Registration | null>(null);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [formError, setFormError] = useState("");
  const [dialTouched, setDialTouched] = useState(false);
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      stadiumId: "",
      matchId: "",
      venue: "",
      date: "",
      country: "",
      dialCode: "256",
      nationalPhone: "",
      ticketCode: "",
      consent: false,
    },
  });
  const values = watch();
  const stadium = app.data.stadiums.find((entry) => entry.id === values.stadiumId);
  const matches = app.data.matches.filter((entry) => entry.stadiumId === values.stadiumId);
  const match = app.data.matches.find((entry) => entry.id === values.matchId);
  const dial = values.dialCode;
  const digits = values.nationalPhone?.replace(/\D/g, "").replace(/^0+/, "") ?? "";
  const previewPhone = digits.length >= 6 ? maskPhone(`+${dial}${digits}`, dial) : `+${dial} •••`;
  const previewStadium = values.matchId === "OTHER" ? values.venue : stadium?.name;
  const previewDate = values.matchId === "OTHER" ? values.date : match?.kickoffAt;

  function onCountryChange(country: string) {
    if (dialTouched) return;
    const item = COUNTRIES.find((entry) => entry.code === country);
    if (item) setValue("dialCode", item.dialCode);
  }

  function submit(values: FormValues) {
    setFormError("");
    const national = values.nationalPhone.replace(/\D/g, "").replace(/^0+/, "");
    const result = app.service.register({
      ownerKey: app.ownerKey,
      ticketCode: values.ticketCode,
      matchId: values.matchId === "OTHER" ? undefined : values.matchId,
      otherMatch:
        values.matchId === "OTHER" ? { venue: values.venue.trim(), date: values.date } : undefined,
      country: values.country,
      dialCode: values.dialCode,
      phone: `+${values.dialCode}${national}`,
      consent: values.consent,
      locale: app.locale,
    });
    if (result.ok) {
      setPending(result.value);
      return;
    }
    if (result.error === "ticket_already_registered")
      setError("ticketCode", { message: "duplicateTicket" }, { shouldFocus: true });
    else if (result.error === "invalid_phone")
      setError("nationalPhone", { message: "invalidPhone" }, { shouldFocus: true });
    else if (result.error === "invalid_ticket_format")
      setError("ticketCode", { message: "invalidTicket" }, { shouldFocus: true });
    else setFormError(app.t("errorGeneric"));
  }

  function confirmCode() {
    if (!pending) return;
    const result = app.service.verifyDemoCode(pending.id, code, app.ownerKey);
    if (result.ok) {
      setComplete(result.value);
      setPending(null);
      setCodeError("");
    } else setCodeError(app.t(result.error === "invalid_code" ? "invalidCode" : "errorGeneric"));
  }

  function changeNumber() {
    if (pending) app.service.deleteRegistration(pending.id, app.ownerKey);
    setPending(null);
    setCode("");
    setCodeError("");
  }

  const saved = complete;
  return (
    <div className="container fan page">
      <div className="page-head">
        <div>
          <p className="eyebrow">{app.t("demoMode")}</p>
          <h1>
            {saved
              ? app.t("registeredTitle")
              : pending
                ? app.t("phoneCodeTitle")
                : app.t("registerTitle")}
          </h1>
          <p>
            {saved
              ? app.t("myTicketsText")
              : pending
                ? app.t("phoneCodeText")
                : app.t("registerText")}
          </p>
        </div>
      </div>
      <div className="ticket">
        <div className="ticket-main">
          {saved ? (
            <div className="form-stack">
              <div className="alert success" role="status">
                {app.t("registeredTitle")}
              </div>
              <Link className="button secondary" href="/tickets/">
                {app.t("tickets")}
              </Link>
              <button
                className="button primary"
                type="button"
                onClick={() => {
                  setComplete(null);
                  reset();
                }}
              >
                {app.t("registerAnother")}
              </button>
            </div>
          ) : pending ? (
            <div className="form-stack">
              <div className="field">
                <label htmlFor="otp">{app.t("code")}</label>
                <input
                  id="otp"
                  name="otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={code}
                  onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
                  aria-describedby="otp-hint otp-error"
                  aria-invalid={Boolean(codeError)}
                />
                <span id="otp-hint" className="field-hint">
                  {app.t("demoCode")}
                </span>
                {codeError && (
                  <span id="otp-error" className="field-error" role="alert">
                    {codeError}
                  </span>
                )}
              </div>
              <button className="button primary" type="button" onClick={confirmCode}>
                {app.t("confirmCode")}
              </button>
              <button className="button quiet" type="button" onClick={changeNumber}>
                {app.t("changeNumber")}
              </button>
              <button className="button secondary" type="button" disabled>
                {app.t("resend")}
              </button>
            </div>
          ) : (
            <form className="form-stack" onSubmit={handleSubmit(submit)} noValidate>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="stadium">{app.t("stadium")}</label>
                  <select
                    id="stadium"
                    {...register("stadiumId", { onChange: () => setValue("matchId", "") })}
                  >
                    <option value="">{app.t("chooseStadium")}</option>
                    {app.data.stadiums.map((entry) => (
                      <option key={entry.id} value={entry.id}>
                        {entry.name} · {entry.city}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="match">{app.t("match")}</label>
                  <select
                    id="match"
                    {...register("matchId")}
                    aria-invalid={Boolean(errors.matchId)}
                    aria-describedby="match-error"
                  >
                    <option value="">{app.t("chooseMatch")}</option>
                    {matches.map((entry) => (
                      <option key={entry.id} value={entry.id}>
                        {entry.label} · {formatMatchDate(entry.kickoffAt, app.locale)}
                      </option>
                    ))}
                    <option value="OTHER">{app.t("otherMatch")}</option>
                  </select>
                  {errors.matchId && (
                    <span className="field-error" id="match-error">
                      {app.t("required")}
                    </span>
                  )}
                </div>
                {values.matchId === "OTHER" && (
                  <>
                    <div className="field">
                      <label htmlFor="venue">{app.t("venueName")}</label>
                      <input
                        id="venue"
                        type="text"
                        maxLength={120}
                        {...register("venue")}
                        aria-invalid={Boolean(errors.venue)}
                        aria-describedby="venue-error"
                      />
                      {errors.venue && (
                        <span className="field-error" id="venue-error">
                          {app.t("required")}
                        </span>
                      )}
                    </div>
                    <div className="field">
                      <label htmlFor="date">{app.t("matchDate")}</label>
                      <input
                        id="date"
                        type="date"
                        {...register("date")}
                        aria-invalid={Boolean(errors.date)}
                        aria-describedby="date-error"
                      />
                      {errors.date && (
                        <span className="field-error" id="date-error">
                          {app.t("required")}
                        </span>
                      )}
                    </div>
                  </>
                )}
                <div className="field">
                  <label htmlFor="country">{app.t("country")}</label>
                  <select
                    id="country"
                    {...register("country", {
                      onChange: (event) => onCountryChange(event.target.value),
                    })}
                    aria-invalid={Boolean(errors.country)}
                    aria-describedby="country-error"
                  >
                    <option value="">{app.t("chooseCountry")}</option>
                    <optgroup label="Host nations">
                      {HOST_COUNTRIES.map((entry) => (
                        <option key={entry.code} value={entry.code}>
                          {entry.name}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Africa">
                      {AFRICAN_COUNTRIES.map((entry) => (
                        <option key={entry.code} value={entry.code}>
                          {entry.name}
                        </option>
                      ))}
                    </optgroup>
                    <option value="OTHER">Outside Africa</option>
                  </select>
                  {errors.country && (
                    <span className="field-error" id="country-error">
                      {app.t("required")}
                    </span>
                  )}
                </div>
                <div className="field">
                  <label htmlFor="ticket-code">{app.t("ticketCode")}</label>
                  <input
                    id="ticket-code"
                    className="mono"
                    type="text"
                    autoCapitalize="characters"
                    autoComplete="off"
                    maxLength={24}
                    {...register("ticketCode")}
                    aria-invalid={Boolean(errors.ticketCode)}
                    aria-describedby="ticket-hint ticket-error"
                  />
                  <span className="field-hint" id="ticket-hint">
                    {app.t("ticketHint")}
                  </span>
                  {errors.ticketCode && (
                    <span className="field-error" id="ticket-error" role="alert">
                      {app.t(
                        errors.ticketCode.message === "duplicateTicket"
                          ? "duplicateTicket"
                          : "invalidTicket",
                      )}
                    </span>
                  )}
                </div>
                <div className="field">
                  <label htmlFor="dial">{app.t("dialCode")}</label>
                  <select
                    id="dial"
                    value={dial}
                    onChange={(event) => {
                      setDialTouched(true);
                      setValue("dialCode", event.target.value);
                    }}
                  >
                    <optgroup label="Host nations">
                      {HOST_COUNTRIES.map((entry) => (
                        <option key={entry.code} value={entry.dialCode}>
                          +{entry.dialCode} {entry.name}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Africa">
                      {AFRICAN_COUNTRIES.map((entry) => (
                        <option key={entry.code} value={entry.dialCode}>
                          +{entry.dialCode} {entry.name}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Outside Africa">
                      {OUTSIDE_COUNTRIES.map((entry) => (
                        <option key={entry.code} value={entry.dialCode}>
                          +{entry.dialCode} {entry.name}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="phone">{app.t("phone")}</label>
                  <input
                    id="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    {...register("nationalPhone")}
                    aria-invalid={Boolean(errors.nationalPhone)}
                    aria-describedby="phone-hint phone-error"
                  />
                  <span className="field-hint" id="phone-hint">
                    {app.t("phoneHint")}
                  </span>
                  {errors.nationalPhone && (
                    <span className="field-error" id="phone-error" role="alert">
                      {app.t("invalidPhone")}
                    </span>
                  )}
                </div>
              </div>
              <div className="consent-box">
                <label>
                  <input type="checkbox" {...register("consent")} />
                  <span>{app.t("consent")}</span>
                </label>
                <p className="field-hint">{app.t("privacyNote")}</p>
                {errors.consent && (
                  <span className="field-error" role="alert">
                    {app.t("consentRequired")}
                  </span>
                )}
              </div>
              {formError && (
                <div className="alert error" role="alert">
                  {formError}
                </div>
              )}
              <button
                className="button primary"
                type="submit"
                disabled={isSubmitting || !app.ownerKey}
              >
                {isSubmitting ? app.t("saving") : app.t("registerButton")}
              </button>
            </form>
          )}
        </div>
        <TicketStub
          ticketCode={
            saved?.ticketCode ?? pending?.ticketCode ?? normalizeTicket(values.ticketCode ?? "")
          }
          phone={
            saved
              ? maskPhone(saved.phone, saved.dialCode)
              : pending
                ? maskPhone(pending.phone, pending.dialCode)
                : previewPhone
          }
          stadium={
            saved
              ? (app.data.stadiums.find((entry) => entry.id === saved.stadiumId)?.name ??
                saved.otherMatch?.venue)
              : pending
                ? (app.data.stadiums.find((entry) => entry.id === pending.stadiumId)?.name ??
                  pending.otherMatch?.venue)
                : previewStadium
          }
          date={
            saved
              ? (saved.otherMatch?.date ??
                app.data.matches
                  .find((entry) => entry.id === saved.matchId)
                  ?.kickoffAt.slice(0, 10))
              : pending
                ? (pending.otherMatch?.date ??
                  app.data.matches
                    .find((entry) => entry.id === pending.matchId)
                    ?.kickoffAt.slice(0, 10))
                : previewDate
          }
        />
      </div>
    </div>
  );
}
