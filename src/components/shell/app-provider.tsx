"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import seedData from "@/data/seed.json";
import { createAppService, type AppService } from "@/features/service";
import { LocalStore } from "@/lib/store/local-store";
import { readSession, signIn, signOut } from "@/lib/session";
import { applyTheme, type Theme } from "@/lib/theme";
import { textFor, type Locale, type TextKey } from "@/lib/i18n";
import { appDataSchema, type AppData, type Session } from "@/types";

type AppContextValue = {
  data: AppData;
  service: AppService;
  store: LocalStore;
  session: Session | null;
  ownerKey: string;
  login: (userId: string) => boolean;
  logout: () => void;
  locale: Locale;
  setLocale: (locale: Locale) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  t: (key: TextKey) => string;
  invalidData: boolean;
  resetInvalidData: () => void;
};

const AppContext = createContext<AppContextValue | null>(null);
const SEED = appDataSchema.parse(seedData);

function deviceOwnerKey(): string {
  try {
    return localStorage.getItem("pamoja:deviceId") ?? "guest";
  } catch {
    return "guest";
  }
}

function demoSession(data: AppData): Session | null {
  if (window.parent === window) return null;
  const role = window.name === "pamoja-fan" ? "fan" : window.name === "pamoja-org" ? "org" : null;
  const id = role === "fan" ? "fan" : role === "org" ? "org-ug" : role === "admin" ? "admin" : null;
  const user = data.users.find((entry) => entry.id === id && entry.active);
  return user ? { userId: user.id, role: user.role, orgId: user.orgId } : null;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [store] = useState(() => new LocalStore(SEED));
  const data = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  const service = useMemo(() => createAppService(store, SEED), [store]);
  const [session, setSession] = useState<Session | null>(null);
  const [ownerKey, setOwnerKey] = useState("guest");
  const [locale, changeLocale] = useState<Locale>("en");
  const [theme, changeTheme] = useState<Theme>("system");
  const [themeReady, setThemeReady] = useState(false);
  const [invalidData, setInvalidData] = useState(false);

  useEffect(() => {
    const current = demoSession(data) ?? readSession(data);
    setSession(current);
    try {
      let deviceId = localStorage.getItem("pamoja:deviceId");
      if (!deviceId) {
        deviceId = crypto.randomUUID();
        localStorage.setItem("pamoja:deviceId", deviceId);
      }
      setOwnerKey(current?.role === "fan" ? current.userId : deviceId);
      const savedLocale = localStorage.getItem("pamoja:locale");
      if (savedLocale === "sw") changeLocale("sw");
      const savedTheme = localStorage.getItem("pamoja:theme");
      if (savedTheme === "light" || savedTheme === "dark") changeTheme(savedTheme);
      setInvalidData(store.hasInvalidStoredData());
    } catch {
      /* the in-memory demo remains available */
    }
    setThemeReady(true);
    document.documentElement.removeAttribute("data-pamoja-locale");
  }, [data, store]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  useEffect(() => {
    if (themeReady) applyTheme(theme);
  }, [theme, themeReady]);
  useEffect(() => {
    store.start();
    return () => store.close();
  }, [store]);
  useEffect(() => {
    const syncSession = (event: StorageEvent) => {
      if (event.key === "pamoja:session")
        setSession(demoSession(store.getSnapshot()) ?? readSession(store.getSnapshot()));
    };
    window.addEventListener("storage", syncSession);
    return () => window.removeEventListener("storage", syncSession);
  }, [store]);

  const login = useCallback(
    (userId: string): boolean => {
      const result = signIn(store.getSnapshot(), userId);
      if (!result.ok) return false;
      setSession(result.value);
      setOwnerKey(result.value.role === "fan" ? result.value.userId : deviceOwnerKey());
      service.recordAuth(result.value, "login");
      return true;
    },
    [service, store],
  );

  const logout = useCallback(() => {
    if (session) service.recordAuth(session, "logout");
    signOut();
    setSession(null);
    setOwnerKey(deviceOwnerKey());
  }, [service, session]);

  const setLocale = useCallback((next: Locale) => {
    changeLocale(next);
    try {
      localStorage.setItem("pamoja:locale", next);
    } catch {
      /* still changes this view */
    }
  }, []);
  const setTheme = useCallback((next: Theme) => {
    changeTheme(next);
  }, []);
  const t = useCallback((key: TextKey) => textFor(locale, key), [locale]);
  const resetInvalidData = useCallback(() => {
    store.reset(SEED);
    setInvalidData(false);
  }, [store]);

  return (
    <AppContext.Provider
      value={{
        data,
        service,
        store,
        session,
        ownerKey,
        login,
        logout,
        locale,
        setLocale,
        theme,
        setTheme,
        t,
        invalidData,
        resetInvalidData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error("AppProvider is missing");
  return context;
}
