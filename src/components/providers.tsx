"use client";

import * as React from "react";
import { DirectionProvider } from "@base-ui/react/direction-provider";
import { ThemeProvider } from "next-themes";
import { ToastProvider } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";

type Direction = "rtl" | "ltr";

const DirectionContext = React.createContext<{
  dir: Direction;
  setDir: (dir: Direction) => void;
}>({ dir: "rtl", setDir: () => {} });

export function useDirection() {
  return React.useContext(DirectionContext);
}

export function Providers({
  children,
  defaultDir = "rtl",
}: {
  children: React.ReactNode;
  defaultDir?: Direction;
}) {
  const [dir, setDirState] = React.useState<Direction>(defaultDir);

  const setDir = React.useCallback((next: Direction) => {
    setDirState(next);
    document.documentElement.dir = next;
    document.documentElement.lang = next === "rtl" ? "ar" : "en";
  }, []);

  const value = React.useMemo(() => ({ dir, setDir }), [dir, setDir]);

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {/* Base UI needs the direction for keyboard navigation and popup placement */}
      <DirectionProvider direction={dir}>
        <DirectionContext.Provider value={value}>
          <TooltipProvider delay={300}>
            {/* With "rtl": true in components.json, left/right positions are logical
                (start/end), so "bottom-right" means bottom-end: left in RTL, right in LTR. */}
            <ToastProvider position="bottom-right">
              {children}
            </ToastProvider>
          </TooltipProvider>
        </DirectionContext.Provider>
      </DirectionProvider>
    </ThemeProvider>
  );
}
