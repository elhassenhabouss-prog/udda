"use client";

import { FlagIcon, HourglassIcon, PauseIcon, PlayIcon, PlusIcon, RotateCcwIcon, TimerIcon } from "lucide-react";
import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardPanel, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toastManager } from "@/components/ui/toast";
import { formatClock, toMs } from "@/lib/time";
import { cn } from "@/lib/utils";
import { fmtInt, ModeSwitch, NumInput } from "./shared";

type Mode = "countdown" | "stopwatch";

export function TimerTool() {
  const [mode, setMode] = React.useState<Mode>("countdown");
  return (
    <Card>
      <CardHeader className="gap-4">
        <div className="flex flex-col gap-1">
          <CardTitle>المؤقّت</CardTitle>
          <CardDescription>مؤقّت تنازلي بتنبيه صوتي، وساعة إيقاف بلفّات.</CardDescription>
        </div>
        <ModeSwitch
          label="نوع المؤقت"
          value={mode}
          onChange={setMode}
          className="w-full sm:w-fit"
          options={[
            { value: "countdown", label: "مؤقّت تنازلي", icon: <HourglassIcon /> },
            { value: "stopwatch", label: "ساعة إيقاف", icon: <TimerIcon /> },
          ]}
        />
      </CardHeader>
      <CardPanel>
        {/* Both stay mounted so a running timer survives switching modes. */}
        <div hidden={mode !== "countdown"} className="panel-enter">
          <Countdown />
        </div>
        <div hidden={mode !== "stopwatch"} className="panel-enter">
          <Stopwatch />
        </div>
      </CardPanel>
    </Card>
  );
}

/** The current time, refreshed every `ms` while `on`. */
function useNow(on: boolean, ms: number) {
  const [now, setNow] = React.useState(0);
  React.useEffect(() => {
    if (!on) return;
    const id = window.setInterval(() => setNow(Date.now()), ms);
    return () => window.clearInterval(id);
  }, [on, ms]);
  return [now, setNow] as const;
}

function chime() {
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    [0, 0.22, 0.44].forEach((t, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = i === 2 ? 1046.5 : 880;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + t);
      gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.2);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + t);
      osc.stop(ctx.currentTime + t + 0.22);
    });
    window.setTimeout(() => ctx.close(), 1200);
  } catch {
    /* audio unavailable */
  }
}

type Status = "idle" | "running" | "paused" | "done";

function Countdown() {
  const [h, setH] = React.useState<number | null>(0);
  const [m, setM] = React.useState<number | null>(5);
  const [s, setS] = React.useState<number | null>(0);
  const [status, setStatus] = React.useState<Status>("idle");
  const [total, setTotal] = React.useState(toMs(0, 5, 0));
  const [endAt, setEndAt] = React.useState(0);
  const [left, setLeft] = React.useState(toMs(0, 5, 0)); // remaining when paused/idle

  const [now, setNow] = useNow(status === "running", 200);
  const remaining = status === "running" ? Math.max(0, Math.min(total, endAt - now)) : left;

  const finish = React.useCallback(() => {
    setStatus("done");
    setLeft(0);
    chime();
    toastManager.add({ title: "انتهى الوقت", description: "اكتمل المؤقّت التنازلي.", type: "success" });
  }, []);

  React.useEffect(() => {
    if (status !== "running") return;
    const id = window.setTimeout(finish, Math.max(0, endAt - Date.now()));
    return () => window.clearTimeout(id);
  }, [status, endAt, finish]);

  // Show the remaining time in the browser tab while running.
  React.useEffect(() => {
    if (status !== "running") return;
    const original = document.title;
    const id = window.setInterval(() => {
      document.title = `⏳ ${formatClock(endAt - Date.now())} · عُدّة`;
    }, 500);
    return () => {
      window.clearInterval(id);
      document.title = original;
    };
  }, [status, endAt]);

  const inputMs = toMs(h ?? 0, m ?? 0, s ?? 0);

  function setDuration(ms: number) {
    setTotal(ms);
    setLeft(ms);
    setStatus("idle");
  }

  function setFromInputs(nh: number | null, nm: number | null, ns: number | null) {
    setH(nh);
    setM(nm);
    setS(ns);
    setDuration(toMs(nh ?? 0, nm ?? 0, ns ?? 0));
  }

  function start() {
    const base = status === "done" ? total : left;
    if (base <= 0) return;
    const t = Date.now();
    setNow(t);
    setEndAt(t + base);
    setStatus("running");
  }

  function pause() {
    setLeft(Math.max(0, endAt - Date.now()));
    setStatus("paused");
  }

  function reset() {
    setDuration(inputMs);
  }

  function addMinute() {
    if (status === "running") {
      setEndAt((e) => e + 60_000);
      setTotal((t) => t + 60_000);
    } else {
      setLeft((l) => l + 60_000);
      setTotal((t) => (status === "done" ? 60_000 : t + 60_000));
      if (status === "done") setStatus("paused");
    }
  }

  const progress = total > 0 ? Math.min(100, ((total - remaining) / total) * 100) : 0;
  const editing = status === "idle";

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_16rem]">
      <div className="flex flex-col items-center gap-5 rounded-2xl border bg-muted/40 px-4 py-8 dark:bg-input/16">
        <Badge variant={status === "done" ? "success" : status === "running" ? "info" : "outline"} className="transition-colors">
          {status === "running" ? "يعمل" : status === "paused" ? "متوقّف مؤقتًا" : status === "done" ? "انتهى" : "جاهز"}
        </Badge>
        <div
          dir="ltr"
          className={cn(
            "font-heading font-semibold text-6xl tabular-nums tracking-tight transition-colors sm:text-7xl",
            status === "done" && "animate-pulse text-success-foreground",
            status === "paused" && "text-muted-foreground",
          )}
          aria-live="off"
        >
          {formatClock(remaining)}
        </div>
        <Progress value={progress} className="w-full max-w-md" aria-label="التقدّم" />
        <div className="flex flex-wrap items-center justify-center gap-2">
          {status === "running" ? (
            <Button size="lg" onClick={pause} className="min-w-28">
              <PauseIcon /> إيقاف مؤقت
            </Button>
          ) : (
            <Button size="lg" onClick={start} className="min-w-28" disabled={(status === "done" ? total : left) <= 0}>
              <PlayIcon /> {status === "paused" ? "استئناف" : status === "done" ? "إعادة" : "ابدأ"}
            </Button>
          )}
          <Button size="lg" variant="outline" onClick={addMinute} disabled={status === "idle"}>
            <PlusIcon /> دقيقة
          </Button>
          <Button size="lg" variant="ghost" onClick={reset} disabled={status === "idle"} aria-label="إعادة الضبط">
            <RotateCcwIcon />
          </Button>
        </div>
      </div>

      <div className={cn("flex flex-col gap-4 transition-opacity", !editing && "pointer-events-none opacity-50")} aria-disabled={!editing}>
        <div className="grid grid-cols-3 gap-2">
          <NumInput size="sm" label="ساعات" value={h} min={0} max={23} onChange={(v) => setFromInputs(v, m, s)} />
          <NumInput size="sm" label="دقائق" value={m} min={0} max={59} onChange={(v) => setFromInputs(h, v, s)} />
          <NumInput size="sm" label="ثوانٍ" value={s} min={0} max={59} step={5} onChange={(v) => setFromInputs(h, m, v)} />
        </div>
        <div className="flex flex-col gap-2">
          <span className="font-medium text-muted-foreground text-sm">اختيارات سريعة</span>
          <div className="grid grid-cols-3 gap-2">
            {[1, 3, 5, 10, 15, 25].map((min) => (
              <Button
                key={min}
                variant={inputMs === toMs(0, min, 0) ? "secondary" : "outline"}
                size="sm"
                onClick={() => setFromInputs(0, min, 0)}
              >
                {fmtInt(min)} د
              </Button>
            ))}
          </div>
        </div>
        {!editing && <p className="text-muted-foreground text-xs">أعد الضبط لتغيير المدة.</p>}
      </div>
    </div>
  );
}

function Stopwatch() {
  const [running, setRunning] = React.useState(false);
  const [startAt, setStartAt] = React.useState(0);
  const [acc, setAcc] = React.useState(0);
  const [laps, setLaps] = React.useState<number[]>([]);

  const [now, setNow] = useNow(running, 33);
  const elapsed = acc + (running ? Math.max(0, now - startAt) : 0);

  function toggle() {
    const t = Date.now();
    if (running) {
      setAcc((a) => a + t - startAt);
      setRunning(false);
    } else {
      setStartAt(t);
      setNow(t);
      setRunning(true);
    }
  }

  function lap() {
    setLaps((l) => [acc + Date.now() - startAt, ...l]);
  }

  function reset() {
    setRunning(false);
    setAcc(0);
    setLaps([]);
  }

  const splits = laps.map((t, i) => t - (laps[i + 1] ?? 0));
  const fastest = splits.length > 1 ? Math.min(...splits) : null;
  const slowest = splits.length > 1 ? Math.max(...splits) : null;

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_16rem]">
      <div className="flex flex-col items-center gap-6 rounded-2xl border bg-muted/40 px-4 py-10 dark:bg-input/16">
        <div dir="ltr" className="font-heading font-semibold text-6xl tabular-nums tracking-tight sm:text-7xl">
          {formatClock(elapsed, true)}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button size="lg" onClick={toggle} className="min-w-28">
            {running ? <PauseIcon /> : <PlayIcon />}
            {running ? "إيقاف" : elapsed > 0 ? "استئناف" : "ابدأ"}
          </Button>
          <Button size="lg" variant="outline" onClick={lap} disabled={!running}>
            <FlagIcon /> لفّة
          </Button>
          <Button size="lg" variant="ghost" onClick={reset} disabled={elapsed === 0} aria-label="تصفير">
            <RotateCcwIcon />
          </Button>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="font-medium text-muted-foreground text-sm">اللفّات</span>
        {laps.length === 0 ? (
          <p className="rounded-xl border border-dashed p-4 text-center text-muted-foreground text-sm">
            اضغط «لفّة» أثناء التشغيل لتسجيل الأزمنة.
          </p>
        ) : (
          <ScrollArea className="max-h-64">
            <ol className="flex flex-col gap-1">
              {splits.map((split, i) => (
                <li
                  key={laps.length - i}
                  className="flex animate-in items-center justify-between rounded-lg bg-muted/60 px-3 py-2 text-sm fade-in-0 slide-in-from-top-1 duration-300 dark:bg-input/24"
                >
                  <span className="text-muted-foreground">لفّة {fmtInt(laps.length - i)}</span>
                  <bdi
                    dir="ltr"
                    className={cn(
                      "font-medium tabular-nums",
                      split === fastest && "text-success-foreground",
                      split === slowest && "text-destructive-foreground",
                    )}
                  >
                    {formatClock(split, true)}
                  </bdi>
                </li>
              ))}
            </ol>
          </ScrollArea>
        )}
      </div>
    </div>
  );
}
