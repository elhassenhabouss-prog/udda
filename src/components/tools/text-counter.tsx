"use client";

import { EraserIcon } from "lucide-react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardPanel, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { textStats } from "@/lib/text";
import { CopyButton, fmtInt, Stat } from "./shared";

export function TextCounter() {
  const [text, setText] = React.useState("");
  const deferred = React.useDeferredValue(text);
  const s = React.useMemo(() => textStats(deferred), [deferred]);

  return (
    <Card>
      <CardHeader className="flex-row flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <CardTitle>عدّاد الكلمات والحروف</CardTitle>
          <CardDescription>الصق نصّك أو اكتبه، وتظهر الإحصاءات فورًا.</CardDescription>
        </div>
        <div className="flex items-center gap-1">
          <CopyButton value={text} label="نسخ النص" />
          <Button variant="ghost" size="sm" onClick={() => setText("")} disabled={!text}>
            <EraserIcon />
            مسح
          </Button>
        </div>
      </CardHeader>
      <CardPanel className="flex flex-col gap-4">
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="اكتب أو الصق النص هنا…"
          aria-label="النص"
          dir="auto"
          className="min-h-48 text-base leading-relaxed"
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <Stat label="الكلمات" value={fmtInt(s.words)} tone="primary" />
          <Stat label="الحروف" value={fmtInt(s.characters)} />
          <Stat label="بدون مسافات" value={fmtInt(s.charactersNoSpaces)} />
          <Stat label="الجمل" value={fmtInt(s.sentences)} />
          <Stat label="الفقرات" value={fmtInt(s.paragraphs)} />
          <Stat label="وقت القراءة" value={fmtInt(s.readingMinutes)} unit="د" />
        </div>
      </CardPanel>
    </Card>
  );
}
