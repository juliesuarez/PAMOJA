export type Theme = "system" | "light" | "dark";

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme === "system" ? "" : theme;
  try {
    localStorage.setItem("pamoja:theme", theme);
  } catch {
    /* theme remains in memory */
  }
}
