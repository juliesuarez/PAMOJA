try {
  const theme = localStorage.getItem("pamoja:theme");
  if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
  if (localStorage.getItem("pamoja:locale") === "sw")
    document.documentElement.dataset.pamojaLocale = "sw";
} catch {}
