"use client";

import { ar } from "@daypicker/react/locale";
import { CakeIcon, CalendarDaysIcon, CalendarRangeIcon, PartyPopperIcon } from "lucide-react";
import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardDescription, CardHeader, CardPanel, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Popover, PopoverPopup, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { age, diff } from "@/lib/dates";
import { dateFormatter, fmtInt, ModeSwitch, Stat, weekdayFormatter } from "./shared";

type Mode = "age" | "between";

const today = () => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};

function DatePicker({
  label,
  value,
  onChange,
  maxDate,
}: {
  label: string;
  value: Date;
  onChange: (d: Date) => void;
  maxDate?: Date;
}) {
  const [open, setOpen] = React.useState(false);
  const [month, setMonth] = React.useState(value);

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <span className="font-medium text-muted-foreground text-sm">{label}</span>
      <Popover
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          if (o) setMonth(value);
        }}
      >
        <PopoverTrigger
          render={<Button variant="outline" className="w-full justify-start font-normal" size="lg" />}
        >
          <CalendarDaysIcon className="text-muted-foreground" />
          {dateFormatter.format(value)}
        </PopoverTrigger>
        <PopoverPopup align="start" className="w-auto">
          <Calendar
            mode="single"
            required
            locale={ar}
            dir="rtl"
            captionLayout="dropdown"
            className="[--cell-size:--spacing(10)] sm:[--cell-size:--spacing(10)]"
            startMonth={new Date(1900, 0)}
            endMonth={new Date(today().getFullYear() + 50, 11)}
            month={month}
            onMonthChange={setMonth}
            selected={value}
            disabled={maxDate ? { after: maxDate } : undefined}
            onSelect={(d: Date | undefined) => {
              if (!d) return;
              onChange(d);
              setOpen(false);
            }}
          />
        </PopoverPopup>
      </Popover>
    </div>
  );
}

const subscribe = () => () => {};

export function DatesTool() {
  const [mode, setMode] = React.useState<Mode>("age");
  // "Today" belongs to the visitor's clock, so these results render on the client only.
  const mounted = React.useSyncExternalStore(subscribe, () => true, () => false);

  return (
    <Card>
      <CardHeader className="gap-4">
        <div className="flex flex-col gap-1">
          <CardTitle>العمر والتواريخ</CardTitle>
          <CardDescription>احسب عمرك بدقة، أو المدة بين أي تاريخين.</CardDescription>
        </div>
        <ModeSwitch
          label="نوع الحساب"
          value={mode}
          onChange={setMode}
          className="w-full sm:w-fit"
          options={[
            { value: "age", label: "حساب العمر", icon: <CakeIcon /> },
            { value: "between", label: "المدة بين تاريخين", icon: <CalendarRangeIcon /> },
          ]}
        />
      </CardHeader>
      <CardPanel>
        {mounted ? (
          <div key={mode} className="panel-enter">
            {mode === "age" ? <AgeMode /> : <BetweenMode />}
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-[18rem_minmax(0,1fr)]">
            <Skeleton className="h-16" />
            <Skeleton className="h-40" />
          </div>
        )}
      </CardPanel>
    </Card>
  );
}

function AgeMode() {
  const [birth, setBirth] = React.useState(() => new Date(1995, 0, 1));
  const now = today();
  const info = age(birth, now);

  return (
    <div className="grid gap-6 md:grid-cols-[18rem_minmax(0,1fr)]">
      <div className="flex flex-col gap-3">
        <DatePicker label="تاريخ الميلاد" value={birth} onChange={setBirth} maxDate={now} />
        <p className="text-muted-foreground text-sm">
          وُلدتَ يوم <span className="font-medium text-foreground">{weekdayFormatter.format(birth)}</span>.
        </p>
      </div>
      {info && (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-3 gap-3">
            <Stat label="سنة" value={fmtInt(info.years)} tone="primary" />
            <Stat label="شهر" value={fmtInt(info.months)} />
            <Stat label="يوم" value={fmtInt(info.days)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Stat label="مجموع الأيام" value={fmtInt(info.totalDays)} />
            <Stat label="مجموع الأسابيع" value={fmtInt(info.totalWeeks)} />
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-dashed p-3 text-sm">
            {info.daysToBirthday === 0 ? (
              <Badge variant="success" size="lg" className="animate-in zoom-in-90">
                <PartyPopperIcon />
                عيد ميلاد سعيد! أتممت {fmtInt(info.years)} سنة اليوم
              </Badge>
            ) : (
              <>
                <CakeIcon className="size-5 shrink-0 text-muted-foreground" />
                <span>
                  يتبقّى <strong className="font-semibold tabular-nums">{fmtInt(info.daysToBirthday)}</strong> يومًا
                  على عيد ميلادك الـ<span className="tabular-nums">{fmtInt(info.nextAge)}</span>.
                </span>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function BetweenMode() {
  const [start, setStart] = React.useState(() => {
    const d = today();
    return new Date(d.getFullYear(), 0, 1);
  });
  const [end, setEnd] = React.useState(today);
  const [includeEnd, setIncludeEnd] = React.useState(false);
  const span = diff(start, end);
  const totalDays = span.totalDays + (includeEnd ? 1 : 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <DatePicker label="من تاريخ" value={start} onChange={setStart} />
        <DatePicker label="إلى تاريخ" value={end} onChange={setEnd} />
      </div>
      <Label className="w-fit cursor-pointer gap-3">
        <Switch checked={includeEnd} onCheckedChange={setIncludeEnd} />
        احتساب يوم النهاية ضمن المدة
      </Label>
      {span.negative && (
        <p className="animate-in fade-in-0 text-sm text-warning-foreground">
          تاريخ النهاية يسبق تاريخ البداية، وحُسبت المدة بينهما بالعكس.
        </p>
      )}
      <div className="grid grid-cols-3 gap-3">
        <Stat label="سنة" value={fmtInt(span.years)} tone="primary" />
        <Stat label="شهر" value={fmtInt(span.months)} />
        <Stat label="يوم" value={fmtInt(span.days)} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Stat label="مجموع الأيام" value={fmtInt(totalDays)} />
        <Stat label="أسابيع كاملة" value={fmtInt(Math.floor(totalDays / 7))} />
        <Stat label="ساعات" value={fmtInt(totalDays * 24)} className="col-span-2 sm:col-span-1" />
      </div>
    </div>
  );
}
