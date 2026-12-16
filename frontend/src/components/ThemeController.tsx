"use client";

import { useCallback, useEffect } from "react";
import { SiteChrome } from "./SiteChrome";
import { ToastProvider } from "./Toast";

function syncThemeIcon(light: boolean) {
  const sun = document.querySelector(".i-sun") as HTMLElement | null;
  const moon = document.querySelector(".i-moon") as HTMLElement | null;
  if (sun) sun.style.display = light ? "none" : "";
  if (moon) moon.style.display = light ? "" : "none";
}

export function ThemeController({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    syncThemeIcon(document.documentElement.getAttribute("data-theme") === "light");
    console.log(
      "%c[CODELEDGER]%c\nYou read source code for fun. So do we.\nPress Ctrl/⌘ + K and try \"sudo\".",
      "color:#22d3ee;font:700 16px monospace",
      "color:inherit;font:12px monospace"
    );
  }, []);

  const toggleTheme = useCallback(() => {
    const next =
      document.documentElement.getAttribute("data-theme") === "light"
        ? "dark"
        : "light";
    if (next === "light") {
      document.documentElement.setAttribute("data-theme", "light");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    localStorage.setItem("theme", next);
    syncThemeIcon(next === "light");
  }, []);

  return (
    <ToastProvider>
      <SiteChrome onToggleTheme={toggleTheme}>{children}</SiteChrome>
    </ToastProvider>
  );
}
