"use client";

import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    setTheme(current);
  }, []);

  function flip() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("afterword-theme", next);
    setTheme(next);
  }

  return (
    <button className="btn btn-ghost" type="button" onClick={flip} aria-pressed={theme === "dark"}>
      {theme === "dark" ? "Light paper" : "Dark paper"}
    </button>
  );
}
