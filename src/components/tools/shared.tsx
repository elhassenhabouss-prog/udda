"use client";

import { CheckIcon, CopyIcon } from "lucide-react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/components/ui/number-field";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";
import { Tooltip, TooltipPopup, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

// Arabic text with Latin digits: they match what people type in the inputs.
const LOCALE = "ar-u-nu-latn";

export function fmt(n: number | null | undefined, maxFractionDigits = 2): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return "—";
  return new Intl.NumberFormat(LOCALE, { maximumFractionDigits: maxFractionDigits }).format(n);
}

export function fmtInt(n: number): string {
  return new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 }).format(n);
}

export const dateFormatter = new Intl.DateTimeFormat(LOCALE, {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export const weekdayFormatter = new Intl.DateTimeFormat(LOCALE, { weekday: "long" });

/** Parses user input ("1,250.5", "١٢٣", "") into a number or null. */
export function parseNum(value: string): number | null {
  const ascii = value
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[٫]/g, ".")
    .replace(/[,،\s]/g, "");
  if (ascii === "" || ascii === "-" || ascii === ".") return null;
  const n = Number(ascii);
  return Number.isFinite(n) ? n : null;
}

/** A labelled result number. `tone` highlights the main answer. */
export function Stat({
  label,
  value,
  unit,
  tone = "default",
  className,
}: {
  label: React.ReactNode;
  value: string;
  unit?: React.ReactNode;
  tone?: "default" | "primary" | "success" | "destructive";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-1 rounded-xl border bg-background/60 p-3 transition-colors dark:bg-input/16",
        tone === "primary" && "border-primary/16 bg-primary/[0.03] dark:bg-primary/[0.05]",
        className,
      )}
    >
      <span className="text-muted-foreground text-xs">{label}</span>
      <span className="flex items-baseline gap-1.5">
        <bdi
          key={value}
          dir="ltr"
          className={cn(
            "value-pop truncate font-heading font-semibold text-xl tabular-nums sm:text-2xl",
            tone === "success" && "text-success-foreground",
            tone === "destructive" && "text-destructive-foreground",
          )}
        >
          {value}
        </bdi>
        {unit && <span className="text-muted-foreground text-sm">{unit}</span>}
      </span>
    </div>
  );
}

/** Labelled number input with steppers (coss NumberField inside a Field). */
export function NumInput({
  label,
  value,
  onChange,
  step = 1,
  min,
  max,
  className,
  size = "default",
}: {
  label: React.ReactNode;
  value: number | null;
  onChange: (value: number | null) => void;
  step?: number;
  min?: number;
  max?: number;
  className?: string;
  size?: "sm" | "default" | "lg";
}) {
  return (
    <Field className={cn("min-w-0", className)}>
      <FieldLabel className="text-muted-foreground">{label}</FieldLabel>
      <NumberField
        value={value}
        onValueChange={(v) => onChange(v)}
        step={step}
        min={min}
        max={max}
        locale="en-US"
        format={{ maximumFractionDigits: 6 }}
        size={size}
      >
        <NumberFieldGroup>
          <NumberFieldDecrement aria-label="إنقاص" />
          <NumberFieldInput dir="ltr" />
          <NumberFieldIncrement aria-label="زيادة" />
        </NumberFieldGroup>
      </NumberField>
    </Field>
  );
}

/** Mode switcher built on coss SegmentedControl, with radio semantics. */
export function ModeSwitch<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string; icon?: React.ReactNode }[];
  label: string;
  className?: string;
}) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(e: React.KeyboardEvent, index: number) {
    // Arrow keys follow the reading direction (RTL: ArrowLeft = next).
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const nextKey = rtl ? "ArrowLeft" : "ArrowRight";
    const prevKey = rtl ? "ArrowRight" : "ArrowLeft";
    let to = -1;
    if (e.key === nextKey) to = (index + 1) % options.length;
    if (e.key === prevKey) to = (index - 1 + options.length) % options.length;
    if (to < 0) return;
    e.preventDefault();
    onChange(options[to].value);
    refs.current[to]?.focus();
  }

  return (
    <SegmentedControl role="radiogroup" aria-label={label} className={className}>
      {options.map((o, i) => {
        const checked = o.value === value;
        return (
          <SegmentedControlItem
            key={o.value}
            ref={(el: HTMLButtonElement | null) => {
              refs.current[i] = el;
            }}
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            data-checked={checked ? "" : undefined}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className="flex-1"
          >
            {o.icon}
            {o.label}
          </SegmentedControlItem>
        );
      })}
    </SegmentedControl>
  );
}

export function CopyButton({ value, label = "نسخ" }: { value: string; label?: string }) {
  const [copied, setCopied] = React.useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      /* clipboard can be blocked; nothing to do */
    }
  }

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button variant="ghost" size="icon-sm" onClick={copy} aria-label={label} />
        }
      >
        {copied ? (
          <CheckIcon className="animate-in zoom-in-50 text-success-foreground" />
        ) : (
          <CopyIcon />
        )}
      </TooltipTrigger>
      <TooltipPopup>{copied ? "تم النسخ" : label}</TooltipPopup>
    </Tooltip>
  );
}
