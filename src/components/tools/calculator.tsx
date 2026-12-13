"use client";

import { DeleteIcon, HistoryIcon, Trash2Icon } from "lucide-react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardPanel, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CalcError, evaluate } from "@/lib/calc";
import { cn } from "@/lib/utils";
import { CopyButton, fmt } from "./shared";

type Key = {
  label: React.ReactNode;
  value: string;
  kind: "digit" | "op" | "fn" | "eq";
  aria?: string;
};

const KEYS: Key[] = [
  { label: "AC", value: "clear", kind: "fn", aria: "مسح الكل" },
  { label: <DeleteIcon className="size-5" />, value: "back", kind: "fn", aria: "حذف" },
  { label: "( )", value: "paren", kind: "fn", aria: "أقواس" },
  { label: "÷", value: "÷", kind: "op", aria: "قسمة" },
  { label: "7", value: "7", kind: "digit" },
  { label: "8", value: "8", kind: "digit" },
  { label: "9", value: "9", kind: "digit" },
  { label: "×", value: "×", kind: "op", aria: "ضرب" },
  { label: "4", value: "4", kind: "digit" },
  { label: "5", value: "5", kind: "digit" },
  { label: "6", value: "6", kind: "digit" },
  { label: "−", value: "−", kind: "op", aria: "طرح" },
  { label: "1", value: "1", kind: "digit" },
  { label: "2", value: "2", kind: "digit" },
  { label: "3", value: "3", kind: "digit" },
  { label: "+", value: "+", kind: "op", aria: "جمع" },
  { label: "%", value: "%", kind: "op", aria: "نسبة مئوية" },
  { label: "0", value: "0", kind: "digit" },
  { label: ".", value: ".", kind: "digit", aria: "فاصلة عشرية" },
  { label: "=", value: "=", kind: "eq", aria: "يساوي" },
];

const OPS = "+−×÷";

interface HistoryItem {
  expr: string;
  result: number;
}

function tryEvaluate(expr: string): number | null {
  try {
    return evaluate(expr);
  } catch {
    return null;
  }
}

export function Calculator({ active }: { active: boolean }) {
  const [expr, setExpr] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [fresh, setFresh] = React.useState(false); // last action was "="
  const [history, setHistory] = React.useState<HistoryItem[]>([]);
  const [pressed, setPressed] = React.useState<string | null>(null);

  // Live preview while typing (hidden when it would just repeat the input).
  const preview = React.useMemo(() => {
    if (!expr || fresh || !/[+−×÷%(]/.test(expr.slice(1))) return null;
    const trimmed = expr.replace(/[+−×÷.]+$/, "");
    return trimmed ? tryEvaluate(trimmed) : null;
  }, [expr, fresh]);

  const press = React.useCallback(
    (value: string) => {
      setError(null);
      if (value === "clear") {
        setExpr("");
        setFresh(false);
        return;
      }
      if (value === "back") {
        setExpr((e) => (fresh ? "" : e.slice(0, -1)));
        setFresh(false);
        return;
      }
      if (value === "=") {
        if (!expr) return;
        try {
          const result = evaluate(expr);
          setHistory((h) => [{ expr, result }, ...h].slice(0, 12));
          setExpr(String(result));
          setFresh(true);
        } catch (e) {
          setError(e instanceof CalcError ? e.message : "تعبير غير صالح");
        }
        return;
      }

      setExpr((prev) => {
        // After "=", a digit starts a new calculation; an operator continues it.
        let e = fresh && !OPS.includes(value) && value !== "%" ? "" : prev;
        const last = e.slice(-1);

        if (value === "paren") {
          const open = (e.match(/\(/g) ?? []).length - (e.match(/\)/g) ?? []).length;
          const closeIt = open > 0 && /[0-9.)%]/.test(last);
          if (closeIt) return `${e})`;
          return /[0-9.)%]/.test(last) ? `${e}×(` : `${e}(`;
        }
        if (OPS.includes(value)) {
          if (e === "" || e === "(") return value === "−" ? `${e}−` : e;
          // Replace a trailing operator instead of stacking them (but allow "×−").
          if (OPS.includes(last)) {
            if (value === "−" && (last === "×" || last === "÷")) return `${e}−`;
            e = e.replace(/[+−×÷]+$/, "");
          }
          return e + value;
        }
        if (value === "%") {
          return /[0-9)]/.test(last) ? `${e}%` : e;
        }
        if (value === ".") {
          const lastNumber = e.split(/[+−×÷()%]/).pop() ?? "";
          if (lastNumber.includes(".")) return e;
          return lastNumber === "" ? `${e}0.` : `${e}.`;
        }
        // digit
        if (last === ")" || last === "%") return `${e}×${value}`;
        if (/(^|[+−×÷(])0$/.test(e) && value !== ".") return e.slice(0, -1) + value;
        return e + value;
      });
      setFresh(false);
    },
    [expr, fresh],
  );

  // Keyboard support while the calculator is the visible tool.
  React.useEffect(() => {
    if (!active) return;
    const map: Record<string, string> = {
      "*": "×",
      x: "×",
      "/": "÷",
      "-": "−",
      "+": "+",
      Enter: "=",
      "=": "=",
      Backspace: "back",
      Escape: "clear",
      Delete: "clear",
      "%": "%",
      ".": ".",
      ",": ".",
      "(": "paren",
      ")": "paren",
    };
    function onKey(e: KeyboardEvent) {
      const target = e.target instanceof Element ? e.target : null;
      if (target?.closest("input, textarea, [contenteditable], [role=menu], [role=listbox]")) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      let value: string | undefined;
      if (/^[0-9]$/.test(e.key)) value = e.key;
      else if (/^[٠-٩]$/.test(e.key)) value = String("٠١٢٣٤٥٦٧٨٩".indexOf(e.key));
      else value = map[e.key];
      if (!value) return;
      // Let Enter activate a focused button normally (e.g. a history entry).
      if (e.key === "Enter" && target?.closest("button")) return;
      e.preventDefault();
      press(value);
      setPressed(value);
      window.setTimeout(() => setPressed(null), 120);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, press]);

  const display = expr || "0";
  const resultText = fresh && expr ? fmt(Number(expr), 10) : null;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>آلة حاسبة</CardTitle>
          <CardDescription>
            تدعم الأقواس والنسب المئوية ولوحة المفاتيح.
          </CardDescription>
        </CardHeader>
        <CardPanel className="flex flex-col gap-4">
          {/* Display */}
          <div
            dir="ltr"
            className="relative flex min-h-32 flex-col items-end justify-end gap-1 overflow-hidden rounded-xl border bg-muted/48 px-4 py-3 dark:bg-input/24"
            aria-live="polite"
          >
            <div className="absolute start-2 top-2">
              <CopyButton value={fresh ? expr : String(preview ?? (tryEvaluate(expr) ?? display))} label="نسخ النتيجة" />
            </div>
            <div className="h-5 max-w-full truncate font-mono text-muted-foreground text-sm">
              {fresh ? history[0]?.expr : preview !== null ? `= ${fmt(preview, 10)}` : ""}
            </div>
            <div
              key={fresh ? `r-${expr}` : "typing"}
              className={cn(
                "max-w-full truncate font-heading font-semibold tabular-nums tracking-tight transition-[font-size] duration-200",
                display.length > 14 ? "text-2xl sm:text-3xl" : "text-4xl sm:text-5xl",
                fresh && "value-pop",
              )}
            >
              {resultText ?? display}
            </div>
            <div className="h-5 text-destructive-foreground text-sm" dir="rtl">
              {error && <span className="animate-in fade-in-0">{error}</span>}
            </div>
          </div>

          {/* Keypad: kept left-to-right like every numeric keypad */}
          <div dir="ltr" className="grid grid-cols-4 gap-2">
            {KEYS.map((k) => (
              <Button
                key={k.value}
                aria-label={k.aria}
                variant={k.kind === "eq" ? "default" : k.kind === "digit" ? "outline" : "secondary"}
                onClick={() => press(k.value)}
                data-flash={pressed === k.value ? "" : undefined}
                className={cn(
                  "h-14 rounded-xl text-xl transition-[transform,background-color,box-shadow] duration-150 active:scale-[0.96] data-flash:scale-[0.96] sm:h-14",
                  k.kind === "op" && "text-2xl",
                  k.value === "clear" && "text-destructive-foreground",
                )}
              >
                {k.label}
              </Button>
            ))}
          </div>
        </CardPanel>
      </Card>

      <Card className="lg:max-h-[38rem]">
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <HistoryIcon className="size-4 text-muted-foreground" />
            السجلّ
          </CardTitle>
          {history.length > 0 && (
            <Button variant="ghost" size="xs" onClick={() => setHistory([])}>
              <Trash2Icon />
              مسح
            </Button>
          )}
        </CardHeader>
        <CardPanel className="min-h-0 flex-1 pt-0">
          {history.length === 0 ? (
            <Empty className="py-6">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <HistoryIcon />
                </EmptyMedia>
                <EmptyTitle className="text-base">لا عمليات بعد</EmptyTitle>
                <EmptyDescription>ستظهر هنا آخر العمليات، واضغط أيًّا منها لاستعادتها.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <ScrollArea className="max-h-72 lg:max-h-[28rem]">
              <ul className="flex flex-col gap-1">
                {history.map((h, i) => (
                  <li key={`${history.length - i}`} className="animate-in fade-in-0 slide-in-from-top-1 duration-300">
                    <button
                      type="button"
                      onClick={() => {
                        setExpr(h.expr);
                        setFresh(false);
                        setError(null);
                      }}
                      dir="ltr"
                      className="flex w-full flex-col items-end rounded-lg px-3 py-2 text-end outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="max-w-full truncate font-mono text-muted-foreground text-xs">{h.expr}</span>
                      <span className="font-semibold tabular-nums">= {fmt(h.result, 10)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </ScrollArea>
          )}
        </CardPanel>
      </Card>
    </div>
  );
}
