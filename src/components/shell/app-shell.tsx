"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  ClipboardList,
  Home,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  Settings,
  ShieldCheck,
  Ticket,
  Users,
} from "lucide-react";
import { useApp } from "./app-provider";
import type { TextKey } from "@/lib/i18n";

type NavItem = { href: string; label: TextKey; icon: typeof Home };
const FAN_NAV: NavItem[] = [
  { href: "/register/", label: "register", icon: ClipboardList },
  { href: "/tickets/", label: "tickets", icon: Ticket },
  { href: "/messages/", label: "messages", icon: MessageSquare },
  { href: "/settings/", label: "settings", icon: Settings },
];
const ORG_NAV: NavItem[] = [
  { href: "/org/", label: "dashboard", icon: LayoutDashboard },
  { href: "/org/fans/", label: "fans", icon: Users },
  { href: "/org/broadcasts/", label: "broadcasts", icon: Megaphone },
  { href: "/org/incidents/", label: "incidents", icon: Activity },
  { href: "/org/audit/", label: "audit", icon: ShieldCheck },
];
const ADMIN_NAV: NavItem[] = [
  { href: "/admin/", label: "admin", icon: LayoutDashboard },
  { href: "/admin/organizations/", label: "organizations", icon: Users },
  { href: "/admin/stadiums/", label: "stadiums", icon: Home },
  { href: "/admin/matches/", label: "matches", icon: Ticket },
  { href: "/admin/users/", label: "users", icon: Users },
  { href: "/admin/audit/", label: "audit", icon: ShieldCheck },
  { href: "/admin/retention/", label: "retention", icon: Activity },
];
const ADMIN_MOBILE_NAV: NavItem[] = [
  ADMIN_NAV[0],
  ADMIN_NAV[1],
  ADMIN_NAV[2],
  ADMIN_NAV[5],
  { href: "/admin/more/", label: "more", icon: Settings },
];

function NavLinks({ items, pathname }: { items: NavItem[]; pathname: string }) {
  const { t } = useApp();
  return (
    <ul className="nav-list">
      {items.map(({ href, label, icon: Icon }) => (
        <li key={href}>
          <Link
            className="nav-link"
            href={href}
            aria-label={t(label)}
            title={t(label)}
            aria-current={pathname === href ? "page" : undefined}
          >
            <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
            <span>{t(label)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function ThemeControl() {
  const { t, theme, setTheme } = useApp();
  return (
    <fieldset className="theme-control" aria-label={t("theme")}>
      <legend className="sr-only">{t("theme")}</legend>
      {(["system", "light", "dark"] as const).map((choice) => (
        <label key={choice}>
          <input
            type="radio"
            name="theme"
            checked={theme === choice}
            onChange={() => setTheme(choice)}
          />
          <span>{t(choice)}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const app = useApp();
  const pathname = usePathname();
  const router = useRouter();
  const [offline, setOffline] = useState(false);
  const [updateReady, setUpdateReady] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<Event | null>(null);
  const [isDemoFrame, setIsDemoFrame] = useState(false);
  const nav = pathname.startsWith("/org/")
    ? ORG_NAV
    : pathname.startsWith("/admin/")
      ? ADMIN_NAV
      : FAN_NAV;
  const management = pathname.startsWith("/org/") || pathname.startsWith("/admin/");

  useEffect(() => {
    setIsDemoFrame(
      window.parent !== window && (window.name === "pamoja-fan" || window.name === "pamoja-org"),
    );
    const updateOnline = () => setOffline(!navigator.onLine);
    updateOnline();
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);
    const prompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    window.addEventListener("beforeinstallprompt", prompt);
    const ready = (event: MessageEvent) => {
      if (event.data?.type === "PAMOJA_UPDATE_READY") setUpdateReady(true);
    };
    navigator.serviceWorker?.addEventListener("message", ready);
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production")
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    return () => {
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
      window.removeEventListener("beforeinstallprompt", prompt);
      navigator.serviceWorker?.removeEventListener("message", ready);
    };
  }, []);

  function chooseRole(userId: string) {
    if (userId === "") {
      app.logout();
      router.push("/");
      return;
    }
    if (app.login(userId))
      router.push(userId === "fan" ? "/tickets/" : userId === "admin" ? "/admin/" : "/org/");
  }

  return (
    <>
      <a className="skip" href="#main">
        {app.t("skipContent")}
      </a>
      <div className="demo-banner">{app.t("demoBanner")}</div>
      {offline && (
        <div className="offline-banner" role="status">
          {app.t("offline")}
        </div>
      )}
      {updateReady && (
        <div className="offline-banner" role="status">
          {app.t("updateReady")}{" "}
          <button className="button small quiet" onClick={() => location.reload()}>
            {app.t("reload")}
          </button>
        </div>
      )}
      {app.invalidData && (
        <div className="alert error container" role="alert">
          {app.t("invalidData")}{" "}
          <button className="button small secondary" onClick={app.resetInvalidData}>
            {app.t("resetData")}
          </button>
        </div>
      )}
      {app.store.hasStorageError() && (
        <div className="alert error container" role="alert">
          {app.t("storageError")}
        </div>
      )}
      <header className="app-header">
        <Link href="/" className="brand">
          <span className="brand-mark" aria-hidden="true">
            P
          </span>
          <span>PAMOJA</span>
        </Link>
        <div className="header-actions">
          <ThemeControl />
          {!isDemoFrame && (
            <label className="role-control">
              <span className="sr-only">{app.t("role")}</span>
              <select
                value={app.session?.userId ?? ""}
                onChange={(event) => chooseRole(event.target.value)}
                aria-label={app.t("role")}
              >
                <option value="">{app.t("signedOut")}</option>
                {app.data.users
                  .filter((user) => user.active)
                  .map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name}
                    </option>
                  ))}
              </select>
            </label>
          )}
          {installPrompt && (
            <button
              className="button small secondary"
              onClick={() => {
                (installPrompt as Event & { prompt: () => Promise<void> }).prompt();
                setInstallPrompt(null);
              }}
            >
              {app.t("install")}
            </button>
          )}
        </div>
      </header>
      {management ? (
        <div className="shell-layout">
          <nav className="side-nav" aria-label={app.t("mainNavigation")}>
            <NavLinks items={nav} pathname={pathname} />
          </nav>
          <div className="shell-main">
            <main id="main">{children}</main>
          </div>
        </div>
      ) : (
        <>
          <nav className="fan-top-nav container fan" aria-label={app.t("mainNavigation")}>
            <NavLinks items={nav} pathname={pathname} />
          </nav>
          <main id="main">{children}</main>
        </>
      )}
      <nav className="bottom-nav" aria-label={app.t("mobileNavigation")}>
        <NavLinks
          items={
            pathname.startsWith("/admin/")
              ? ADMIN_MOBILE_NAV
              : pathname.startsWith("/org/")
                ? ORG_NAV
                : FAN_NAV
          }
          pathname={pathname}
        />
      </nav>
      <footer className="footer">{app.t("independent")}</footer>
    </>
  );
}
