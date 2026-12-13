"use client";

import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Menu,
  MenuPopup,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "@/components/ui/menu";

const subscribe = () => () => {};

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  // Theme is only known on the client; avoid a hydration mismatch.
  const mounted = React.useSyncExternalStore(subscribe, () => true, () => false);
  const current = mounted ? theme : undefined;
  const Icon = current === "dark" ? MoonIcon : current === "light" ? SunIcon : MonitorIcon;

  return (
    <Menu>
      <MenuTrigger
        render={<Button variant="outline" size="icon" aria-label="تغيير المظهر" />}
      >
        <Icon key={current} className="animate-in fade-in-0 spin-in-45 duration-300" />
      </MenuTrigger>
      <MenuPopup align="end" className="min-w-36">
        <MenuRadioGroup value={current ?? "system"} onValueChange={(v) => setTheme(String(v))}>
          <MenuRadioItem value="light">
            <span className="flex items-center gap-2">
              <SunIcon className="size-4" /> فاتح
            </span>
          </MenuRadioItem>
          <MenuRadioItem value="dark">
            <span className="flex items-center gap-2">
              <MoonIcon className="size-4" /> داكن
            </span>
          </MenuRadioItem>
          <MenuRadioItem value="system">
            <span className="flex items-center gap-2">
              <MonitorIcon className="size-4" /> حسب النظام
            </span>
          </MenuRadioItem>
        </MenuRadioGroup>
      </MenuPopup>
    </Menu>
  );
}
