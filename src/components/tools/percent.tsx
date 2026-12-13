"use client";

import { BadgePercentIcon, PercentIcon, TagIcon, TrendingDownIcon, TrendingUpIcon } from "lucide-react";
import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardPanel, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import {
  discount,
  percentChange,
  percentOf,
  priceForMargin,
  profitMargin,
  whatPercent,
} from "@/lib/finance";
import { fmt, ModeSwitch, NumInput, Stat } from "./shared";

type Mode = "percent" | "discount" | "margin";

export function PercentTool() {
  const [mode, setMode] = React.useState<Mode>("percent");

  return (
    <Card>
      <CardHeader className="gap-4">
        <div className="flex flex-col gap-1">
          <CardTitle>النسب والخصومات</CardTitle>
          <CardDescription>احسب النسبة المئوية والتغيّر، وسعر الخصم، وهامش الربح.</CardDescription>
        </div>
        <ModeSwitch
          label="نوع الحساب"
          value={mode}
          onChange={setMode}
          className="w-full sm:w-fit"
          options={[
            { value: "percent", label: "نسبة مئوية", icon: <PercentIcon /> },
            { value: "discount", label: "خصم", icon: <TagIcon /> },
            { value: "margin", label: "هامش ربح", icon: <BadgePercentIcon /> },
          ]}
        />
      </CardHeader>
      <CardPanel>
        <div key={mode} className="panel-enter">
          {mode === "percent" && <PercentMode />}
          {mode === "discount" && <DiscountMode />}
          {mode === "margin" && <MarginMode />}
        </div>
      </CardPanel>
    </Card>
  );
}

function Row({ title, children, result }: { title: string; children: React.ReactNode; result: React.ReactNode }) {
  return (
    <section className="grid gap-3 rounded-xl border p-4 sm:grid-cols-[minmax(0,1fr)_14rem] sm:items-end">
      <div className="flex flex-col gap-3">
        <h3 className="font-medium text-sm">{title}</h3>
        <div className="grid grid-cols-2 gap-3">{children}</div>
      </div>
      {result}
    </section>
  );
}

function PercentMode() {
  const [p1, setP1] = React.useState<number | null>(15);
  const [b1, setB1] = React.useState<number | null>(200);
  const [part, setPart] = React.useState<number | null>(30);
  const [whole, setWhole] = React.useState<number | null>(120);
  const [from, setFrom] = React.useState<number | null>(80);
  const [to, setTo] = React.useState<number | null>(100);

  const r1 = p1 !== null && b1 !== null ? percentOf(p1, b1) : null;
  const r2 = part !== null && whole !== null ? whatPercent(part, whole) : null;
  const r3 = from !== null && to !== null ? percentChange(from, to) : null;

  return (
    <div className="flex flex-col gap-3">
      <Row
        title="كم يساوي ٪ من رقم؟"
        result={<Stat label="النتيجة" value={fmt(r1, 4)} tone="primary" />}
      >
        <NumInput label="النسبة (٪)" value={p1} onChange={setP1} />
        <NumInput label="من الرقم" value={b1} onChange={setB1} step={10} />
      </Row>
      <Row
        title="الرقم الأول يمثّل كم ٪ من الثاني؟"
        result={<Stat label="النسبة" value={r2 === null ? "—" : `${fmt(r2, 2)}%`} tone="primary" />}
      >
        <NumInput label="الجزء" value={part} onChange={setPart} />
        <NumInput label="الكل" value={whole} onChange={setWhole} step={10} />
      </Row>
      <Row
        title="نسبة التغيّر بين قيمتين"
        result={
          <div className="flex flex-col gap-2">
            <Stat
              label="التغيّر"
              value={r3 === null ? "—" : `${r3 > 0 ? "+" : ""}${fmt(r3, 2)}%`}
              tone={r3 === null || r3 === 0 ? "primary" : r3 > 0 ? "success" : "destructive"}
            />
            {r3 !== null && r3 !== 0 && (
              <Badge variant={r3 > 0 ? "success" : "error"} className="w-fit animate-in fade-in-0">
                {r3 > 0 ? <TrendingUpIcon /> : <TrendingDownIcon />}
                {r3 > 0 ? "زيادة" : "انخفاض"}
              </Badge>
            )}
          </div>
        }
      >
        <NumInput label="من" value={from} onChange={setFrom} step={10} />
        <NumInput label="إلى" value={to} onChange={setTo} step={10} />
      </Row>
    </div>
  );
}

function DiscountMode() {
  const [price, setPrice] = React.useState<number | null>(250);
  const [pct, setPct] = React.useState<number | null>(20);
  const r = price !== null && pct !== null ? discount(price, pct) : null;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="flex flex-col gap-5">
        <NumInput label="السعر الأصلي" value={price} onChange={setPrice} step={10} min={0} />
        <div className="flex flex-col gap-3">
          <NumInput label="نسبة الخصم (٪)" value={pct} onChange={setPct} min={0} max={100} />
          <Slider
            value={pct ?? 0}
            onValueChange={(v) => setPct(Array.isArray(v) ? v[0] : v)}
            min={0}
            max={100}
            step={1}
            getAriaLabel={() => "نسبة الخصم"}
          />
          <div className="flex flex-wrap gap-1.5">
            {[10, 15, 25, 50, 70].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setPct(v)}
                className="rounded-full border px-2.5 py-0.5 text-muted-foreground text-xs transition-colors hover:bg-accent hover:text-foreground data-active:border-primary/40 data-active:text-foreground"
                data-active={pct === v ? "" : undefined}
              >
                <bdi dir="ltr">{v}%</bdi>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <Stat label="السعر بعد الخصم" value={fmt(r?.final)} tone="primary" className="py-5" />
        <Stat label="قيمة التوفير" value={fmt(r?.saved)} tone="success" />
        {price !== null && price > 0 && r && (
          <div className="flex flex-col gap-1.5">
            <div className="flex h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full bg-primary transition-[width] duration-500 ease-out"
                style={{ width: `${Math.min(100, Math.max(0, (r.final / price) * 100))}%` }}
              />
              <div className="h-full flex-1 bg-success/60" />
            </div>
            <div className="flex justify-between text-muted-foreground text-xs">
              <span>ما تدفعه</span>
              <span>ما توفّره</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MarginMode() {
  const [cost, setCost] = React.useState<number | null>(60);
  const [price, setPrice] = React.useState<number | null>(100);
  const [target, setTarget] = React.useState<number | null>(30);

  const r = cost !== null && price !== null ? profitMargin(cost, price) : null;
  const suggested = cost !== null && target !== null ? priceForMargin(cost, target) : null;
  const loss = r !== null && r.profit < 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="grid grid-cols-2 gap-3 self-start">
          <NumInput label="التكلفة" value={cost} onChange={setCost} step={5} min={0} />
          <NumInput label="سعر البيع" value={price} onChange={setPrice} step={5} min={0} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Stat
            label={loss ? "الخسارة" : "الربح"}
            value={fmt(r ? Math.abs(r.profit) : null)}
            tone={loss ? "destructive" : "primary"}
            className="col-span-2"
          />
          <Stat label="هامش الربح" value={r?.margin == null ? "—" : `${fmt(r.margin, 2)}%`} />
          <Stat label="نسبة الإضافة (Markup)" value={r?.markup == null ? "—" : `${fmt(r.markup, 2)}%`} />
        </div>
      </div>
      <Separator />
      <div className="grid gap-3 md:grid-cols-2 md:items-end">
        <NumInput label="ما سعر البيع لتحقيق هامش (٪)؟" value={target} onChange={setTarget} min={0} max={99} />
        <Stat label="سعر البيع المقترح" value={fmt(suggested)} tone="primary" />
      </div>
    </div>
  );
}
