"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ShieldCheck, Ticket, Users } from "lucide-react";
import { useApp } from "@/components/shell/app-provider";
import { TicketStub } from "@/components/fan/ticket-stub";

export default function HomePage() {
  const app = useApp();
  const router = useRouter();
  const roles = [
    {
      id: "fan",
      title: app.t("signInFan"),
      text: app.t("fanRoleText"),
      icon: Ticket,
      href: "/tickets/",
    },
    {
      id: "org-ug",
      title: app.t("signInOrg"),
      text: app.t("orgRoleText"),
      icon: Users,
      href: "/org/",
    },
    {
      id: "admin",
      title: app.t("signInAdmin"),
      text: app.t("adminRoleText"),
      icon: ShieldCheck,
      href: "/admin/",
    },
  ];
  return (
    <div className="container fan page">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">{app.t("heroNote")}</p>
          <h1>{app.t("heroTitle")}</h1>
          <p>{app.t("heroText")}</p>
          <div className="hero-actions">
            <Link className="button primary" href="/register/">
              {app.t("registerButton")} <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link className="button secondary" href="/demo/">
              {app.t("demoMode")}
            </Link>
          </div>
        </div>
        <div className="ticket">
          <div className="ticket-main">
            <p className="eyebrow">Kenya · Tanzania · Uganda</p>
            <h2>{app.t("appName")}</h2>
            <p className="muted">{app.t("privacyNote")}</p>
          </div>
          <TicketStub
            ticketCode="DEMO-00001"
            phone="+256 7** *** 001"
            stadium="Mandela National Stadium"
            date="20 Jun 2027"
          />
        </div>
      </section>
      <section aria-labelledby="roles-title">
        <div className="page-head">
          <div>
            <h2 id="roles-title">{app.t("chooseRole")}</h2>
          </div>
        </div>
        <div className="three-col">
          {roles.map(({ id, title, text, icon: Icon, href }) => (
            <button
              key={id}
              className="panel role-card"
              type="button"
              onClick={() => {
                if (app.login(id)) router.push(href);
              }}
            >
              <Icon size={24} strokeWidth={1.75} aria-hidden="true" />
              <strong>{title}</strong>
              <span className="muted">{text}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
