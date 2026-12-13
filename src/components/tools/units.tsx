"use client";

import { ArrowLeftRightIcon } from "lucide-react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardPanel, CardTitle } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTab } from "@/components/ui/tabs";
import { CATEGORIES, convert } from "@/lib/units";
import { cn } from "@/lib/utils";
import { CopyButton, fmt, parseNum } from "./shared";

const DEFAULTS: Record<string, [string, string]> = {
  length: ["m", "ft"],
  mass: ["kg", "lb"],
  temperature: ["c", "f"],
  area: ["m2", "ft2"],
  volume: ["l", "gal"],
  speed: ["kmh", "mph"],
  data: ["gb", "mb"],
};

export function UnitsTool() {
  const [categoryId, setCategoryId] = React.useState("length");
  const [from, setFrom] = React.useState("m");
  const [to, setTo] = React.useState("ft");
  const [raw, setRaw] = React.useState("1");
  const [spin, setSpin] = React.useState(0);

  const category = CATEGORIES.find((c) => c.id === categoryId) ?? CATEGORIES[0];
  const value = parseNum(raw);
  const result = value === null ? null : convert(value, categoryId, from, to);
  const unitItems = category.units.map((u) => ({ value: u.id, label: `${u.label} (${u.symbol})` }));
  const toUnit = category.units.find((u) => u.id === to);

  function changeCategory(id: string) {
    setCategoryId(id);
    const [f, t] = DEFAULTS[id];
    setFrom(f);
    setTo(t);
  }

  function swap() {
    setFrom(to);
    setTo(from);
    setSpin((s) => s + 1);
  }

  return (
    <Card>
      <CardHeader className="gap-4">
        <div className="flex flex-col gap-1">
          <CardTitle>تحويل الوحدات</CardTitle>
          <CardDescription>الطول والوزن والحرارة والمساحة والحجم والسرعة والبيانات.</CardDescription>
        </div>
        <div className="-mx-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
          <Tabs value={categoryId} onValueChange={(v) => changeCategory(String(v))}>
            <TabsList variant="underline" className="w-max">
              {CATEGORIES.map((c) => (
                <TabsTab key={c.id} value={c.id} className="px-3">
                  {c.label}
                </TabsTab>
              ))}
            </TabsList>
          </Tabs>
        </div>
      </CardHeader>

      <CardPanel className="flex flex-col gap-6">
        <div key={categoryId} className="panel-enter grid items-end gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          {/* From */}
          <div className="flex flex-col gap-3 rounded-xl border p-4">
            <Field>
              <FieldLabel className="text-muted-foreground">القيمة</FieldLabel>
              <Input
                value={raw}
                onChange={(e) => setRaw(e.target.value)}
                inputMode="decimal"
                dir="ltr"
                size="lg"
                className="font-heading text-lg"
                aria-invalid={raw !== "" && value === null ? true : undefined}
              />
            </Field>
            <Select items={unitItems} value={from} onValueChange={(v) => v && setFrom(v)}>
              <SelectTrigger aria-label="من وحدة">
                <SelectValue />
              </SelectTrigger>
              <SelectPopup>
                {unitItems.map((u) => (
                  <SelectItem key={u.value} value={u.value}>
                    {u.label}
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
          </div>

          <div className="flex justify-center md:pb-10">
            <Button variant="outline" size="icon-lg" className="rounded-full" onClick={swap} aria-label="تبديل الوحدتين">
              <ArrowLeftRightIcon
                className="rotate-90 transition-transform duration-500 ease-out md:rotate-0"
                style={{ transform: `rotate(${spin * 180}deg)` }}
              />
            </Button>
          </div>

          {/* To */}
          <div className="flex flex-col gap-3 rounded-xl border border-primary/16 bg-primary/[0.03] p-4 dark:bg-primary/[0.05]">
            <div className="flex flex-col gap-2">
              <span className="font-medium text-muted-foreground text-sm">النتيجة</span>
              <div className="flex h-10 items-center justify-between gap-2">
                <bdi key={`${result}-${to}`} dir="ltr" className="value-pop truncate font-heading font-semibold text-2xl tabular-nums">
                  {fmt(result, 8)}
                  <span className="ms-1.5 font-normal text-base text-muted-foreground">{toUnit?.symbol}</span>
                </bdi>
                {result !== null && <CopyButton value={String(result)} />}
              </div>
            </div>
            <Select items={unitItems} value={to} onValueChange={(v) => v && setTo(v)}>
              <SelectTrigger aria-label="إلى وحدة">
                <SelectValue />
              </SelectTrigger>
              <SelectPopup>
                {unitItems.map((u) => (
                  <SelectItem key={u.value} value={u.value}>
                    {u.label}
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
          </div>
        </div>

        {/* Everything at a glance */}
        <div className="flex flex-col gap-2">
          <h3 className="font-medium text-muted-foreground text-sm">
            <bdi dir="ltr">{fmt(value, 8)}</bdi> {category.units.find((u) => u.id === from)?.label} تساوي:
          </h3>
          <ul className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
            {category.units
              .filter((u) => u.id !== from)
              .map((u) => {
                const v = value === null ? null : convert(value, categoryId, from, u.id);
                return (
                  <li key={u.id}>
                    <button
                      type="button"
                      onClick={() => setTo(u.id)}
                      className={cn(
                        "flex w-full items-center justify-between gap-3 rounded-lg border border-transparent bg-muted/60 px-3 py-2 text-start text-sm outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring dark:bg-input/24",
                        u.id === to && "border-primary/24 bg-background dark:bg-input/48",
                      )}
                    >
                      <span className="text-muted-foreground">{u.label}</span>
                      <bdi dir="ltr" className="truncate font-medium tabular-nums">
                        {fmt(v, 6)} <span className="text-muted-foreground text-xs">{u.symbol}</span>
                      </bdi>
                    </button>
                  </li>
                );
              })}
          </ul>
        </div>
      </CardPanel>
    </Card>
  );
}
