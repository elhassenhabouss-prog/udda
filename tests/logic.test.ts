import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { evaluate } from "../src/lib/calc.ts";
import {
  discount,
  percentChange,
  percentOf,
  priceForMargin,
  profitMargin,
  whatPercent,
} from "../src/lib/finance.ts";
import { convert } from "../src/lib/units.ts";
import { age, diff } from "../src/lib/dates.ts";
import { textStats } from "../src/lib/text.ts";
import { formatClock, toMs } from "../src/lib/time.ts";

const close = (a: number | null, b: number, eps = 1e-9) =>
  assert.ok(a !== null && Math.abs(a - b) < eps, `${a} ≈ ${b}`);

describe("calculator", () => {
  it("respects operator precedence", () => {
    assert.equal(evaluate("2+3×4"), 14);
    assert.equal(evaluate("(2+3)×4"), 20);
    assert.equal(evaluate("10−4−3"), 3);
    assert.equal(evaluate("100÷4÷5"), 5);
  });
  it("handles decimals without float noise", () => {
    assert.equal(evaluate("0.1+0.2"), 0.3);
    assert.equal(evaluate("1.5×4"), 6);
  });
  it("handles unary minus and percent", () => {
    assert.equal(evaluate("-5+2"), -3);
    assert.equal(evaluate("3×-2"), -6);
    assert.equal(evaluate("50%"), 0.5);
    assert.equal(evaluate("200×15%"), 30);
    assert.equal(evaluate("200+10%"), 220);
    assert.equal(evaluate("200−25%"), 150);
  });
  it("accepts Arabic-Indic digits", () => {
    assert.equal(evaluate("١٢+٣"), 15);
  });
  it("closes open parentheses", () => {
    assert.equal(evaluate("2×(3+4"), 14);
  });
  it("rejects bad input", () => {
    assert.throws(() => evaluate("5÷0"), /صفر/);
    assert.throws(() => evaluate("2++"));
    assert.throws(() => evaluate("1..2"));
    assert.throws(() => evaluate(""));
  });
});

describe("percentages, discount and margin", () => {
  it("percent of / what percent / change", () => {
    assert.equal(percentOf(15, 200), 30);
    assert.equal(whatPercent(30, 120), 25);
    assert.equal(whatPercent(5, 0), null);
    assert.equal(percentChange(80, 100), 25);
    assert.equal(percentChange(100, 80), -20);
    assert.equal(percentChange(0, 5), null);
  });
  it("discount", () => {
    assert.deepEqual(discount(250, 20), { saved: 50, final: 200 });
  });
  it("profit margin and markup", () => {
    const r = profitMargin(60, 100);
    assert.equal(r.profit, 40);
    assert.equal(r.margin, 40);
    close(r.markup, 66.66666666666667);
    close(priceForMargin(60, 40), 100);
    assert.equal(priceForMargin(60, 100), null);
  });
});

describe("units", () => {
  it("length, mass, data", () => {
    assert.equal(convert(1, "length", "km", "m"), 1000);
    assert.equal(convert(1, "length", "mi", "km"), 1.609344);
    assert.equal(convert(12, "length", "in", "ft"), 1);
    assert.equal(convert(1, "mass", "kg", "lb"), 2.20462262185);
    assert.equal(convert(1, "data", "gb", "mb"), 1024);
  });
  it("temperature", () => {
    assert.equal(convert(100, "temperature", "c", "f"), 212);
    assert.equal(convert(32, "temperature", "f", "c"), 0);
    assert.equal(convert(0, "temperature", "c", "k"), 273.15);
    assert.equal(convert(-40, "temperature", "f", "c"), -40);
  });
  it("speed and area", () => {
    assert.equal(convert(36, "speed", "kmh", "mps"), 10);
    assert.equal(convert(1, "area", "ha", "m2"), 10000);
  });
});

describe("dates", () => {
  it("diff in years/months/days", () => {
    const d = diff(new Date(2000, 0, 31), new Date(2000, 2, 1));
    assert.deepEqual([d.years, d.months, d.days, d.totalDays], [0, 1, 1, 30]);
    const e = diff(new Date(2020, 4, 15), new Date(2026, 11, 13));
    assert.deepEqual([e.years, e.months, e.days], [6, 6, 28]);
  });
  it("diff backwards is flagged", () => {
    const d = diff(new Date(2026, 0, 10), new Date(2026, 0, 1));
    assert.equal(d.negative, true);
    assert.equal(d.totalDays, 9);
  });
  it("age and next birthday", () => {
    const a = age(new Date(1990, 5, 15), new Date(2026, 11, 13));
    assert.ok(a);
    assert.deepEqual([a.years, a.months, a.days], [36, 5, 28]);
    assert.equal(a.nextAge, 37);
    assert.equal(a.daysToBirthday, 184);
    assert.equal(age(new Date(2030, 0, 1), new Date(2026, 0, 1)), null);
  });
  it("birthday today and leap-day birthdays", () => {
    assert.equal(age(new Date(2000, 11, 13), new Date(2026, 11, 13))?.daysToBirthday, 0);
    const leap = age(new Date(2000, 1, 29), new Date(2027, 1, 1));
    assert.equal(leap?.daysToBirthday, 27); // Feb 28, 2027
  });
});

describe("text stats", () => {
  it("counts Arabic text", () => {
    const s = textStats("مرحبًا بالعالم. كيف حالك؟\n\nفقرة ثانية هنا!");
    assert.equal(s.words, 7);
    assert.equal(s.sentences, 3);
    assert.equal(s.paragraphs, 2);
    assert.equal(s.readingMinutes, 1);
  });
  it("counts characters", () => {
    const s = textStats("ab c");
    assert.equal(s.characters, 4);
    assert.equal(s.charactersNoSpaces, 3);
    assert.equal(textStats("   ").words, 0);
    assert.equal(textStats("👍🏽").characters, 1);
  });
});

describe("time", () => {
  it("formats clocks", () => {
    assert.equal(formatClock(toMs(0, 5, 0)), "05:00");
    assert.equal(formatClock(toMs(1, 2, 3)), "1:02:03");
    assert.equal(formatClock(4001), "00:05");
    assert.equal(formatClock(61_230, true), "01:01.23");
  });
});
