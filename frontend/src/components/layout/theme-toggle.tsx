"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useHydrated } from "@/lib/use-hydrated";

export function ThemeToggle({ className, iconClassName = "size-[1.15rem]" }: { className?: string; iconClassName?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const hydrated = useHydrated();
  const dark = hydrated && resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      className={className}
      aria-label={dark ? "Activer le mode clair" : "Activer le mode sombre"}
    >
      {dark ? <Sun className={iconClassName} strokeWidth={1.5} /> : <Moon className={iconClassName} strokeWidth={1.5} />}
    </button>
  );
}
