"use client";

import {
  CalculatorIcon,
  CalendarHeartIcon,
  PercentIcon,
  RulerIcon,
  TextCursorInputIcon,
  TimerIcon,
} from "lucide-react";
import * as React from "react";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { ThemeToggle } from "@/components/theme-toggle";
import { Calculator } from "@/components/tools/calculator";
import { DatesTool } from "@/components/tools/dates";
import { PercentTool } from "@/components/tools/percent";
import { TextCounter } from "@/components/tools/text-counter";
import { TimerTool } from "@/components/tools/timer";
import { UnitsTool } from "@/components/tools/units";

const TOOLS = [
  { id: "calculator", label: "الحاسبة", icon: CalculatorIcon },
  { id: "percent", label: "النسب", icon: PercentIcon },
  { id: "units", label: "الوحدات", icon: RulerIcon },
  { id: "dates", label: "التواريخ", icon: CalendarHeartIcon },
  { id: "text", label: "الكلمات", icon: TextCursorInputIcon },
  { id: "timer", label: "المؤقّت", icon: TimerIcon },
] as const;

type ToolId = (typeof TOOLS)[number]["id"];

function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div className="relative grid size-10 place-items-center overflow-hidden rounded-xl bg-primary text-primary-foreground shadow-sm/5">
        <span className="font-heading font-bold text-lg leading-none">ع</span>
        <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-white/10 to-transparent" />
      </div>
      <div className="flex flex-col">
        <span className="font-heading font-bold text-lg leading-tight">عُدّة</span>
        <span className="font-mono text-[0.65rem] text-muted-foreground uppercase tracking-[0.3em]" dir="ltr">
          UDDA
        </span>
      </div>
    </div>
  );
}

export function AppShell() {
  const [tool, setTool] = React.useState<ToolId>("calculator");

  // Keep the chosen tool in the URL hash so it survives reloads and can be linked.
  React.useEffect(() => {
    function sync() {
      const fromHash = window.location.hash.slice(1);
      if (TOOLS.some((t) => t.id === fromHash)) setTool(fromHash as ToolId);
    }
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  function select(value: ToolId) {
    setTool(value);
    window.history.replaceState(null, "", `#${value}`);
  }

  return (
    <>
      <header className="sticky top-0 z-20 border-b bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/64">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-10">
        <div className="flex flex-col gap-2">
          <h1 className="font-heading font-bold text-2xl tracking-tight sm:text-3xl">أدواتك اليومية في مكان واحد</h1>
          <p className="text-muted-foreground">حسابات سريعة ودقيقة، دون إعلانات ولا تسجيل، وكل شيء يعمل على جهازك.</p>
        </div>

        <Tabs value={tool} onValueChange={(v) => select(v as ToolId)} className="gap-6">
          <TabsList className="grid h-auto w-full grid-cols-3 sm:grid-cols-6" aria-label="الأدوات">
            {TOOLS.map(({ id, label, icon: Icon }) => (
              <TabsTab
                key={id}
                value={id}
                className="h-auto flex-col gap-1 py-2 sm:h-9 sm:flex-row sm:gap-2 sm:py-0"
              >
                <Icon />
                {label}
              </TabsTab>
            ))}
          </TabsList>

          {TOOLS.map(({ id }) => (
            <TabsPanel key={id} value={id} keepMounted className="panel-enter data-hidden:hidden">
              {id === "calculator" && <Calculator active={tool === "calculator"} />}
              {id === "percent" && <PercentTool />}
              {id === "units" && <UnitsTool />}
              {id === "dates" && <DatesTool />}
              {id === "text" && <TextCounter />}
              {id === "timer" && <TimerTool />}
            </TabsPanel>
          ))}
        </Tabs>
      </main>

      <footer className="mx-auto w-full max-w-5xl px-4 pb-8 text-center text-muted-foreground text-xs sm:px-6">
        عُدّة · مبنيّة بمكونات Coss UI
      </footer>
    </>
  );
}
