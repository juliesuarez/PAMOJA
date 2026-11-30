"use client";

import { useState } from "react";
import { useApp } from "@/components/shell/app-provider";

export default function DemoPage() {
  const { t } = useApp();
  const [tab, setTab] = useState<"fan" | "org">("fan");
  return (
    <div className="container page demo-page">
      <div className="page-head">
        <div>
          <h1>{t("demoMode")}</h1>
          <p>{t("sendConfirmText")}</p>
        </div>
      </div>
      <section className="panel demo-steps">
        <h2>{t("demoSteps")}</h2>
        <ol>
          <li>{t("stepOne")}</li>
          <li>{t("stepTwo")}</li>
          <li>{t("stepThree")}</li>
        </ol>
      </section>
      <div className="demo-tabs">
        <button
          className={`button ${tab === "fan" ? "primary" : "secondary"}`}
          type="button"
          onClick={() => setTab("fan")}
        >
          {t("fanView")}
        </button>
        <button
          className={`button ${tab === "org" ? "primary" : "secondary"}`}
          type="button"
          onClick={() => setTab("org")}
        >
          {t("organizerView")}
        </button>
      </div>
      <div className="demo-grid">
        <section className={`demo-pane ${tab === "fan" ? "active" : ""}`}>
          <h2>{t("fanView")}</h2>
          <div className="demo-frame">
            <iframe title={t("fanView")} name="pamoja-fan" src="/tickets/" />
          </div>
        </section>
        <section className={`demo-pane ${tab === "org" ? "active" : ""}`}>
          <h2>{t("organizerView")}</h2>
          <div className="demo-frame">
            <iframe title={t("organizerView")} name="pamoja-org" src="/org/broadcasts/" />
          </div>
        </section>
      </div>
    </div>
  );
}
