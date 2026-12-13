// Unit conversion. Linear units store their factor to the category's base unit;
// temperature uses explicit formulas.

export interface Unit {
  id: string;
  label: string;
  symbol: string;
  /** How many base units one of this unit is. */
  factor?: number;
}

export interface UnitCategory {
  id: string;
  label: string;
  units: Unit[];
}

export const CATEGORIES: UnitCategory[] = [
  {
    id: "length",
    label: "الطول",
    units: [
      { id: "mm", label: "مليمتر", symbol: "mm", factor: 0.001 },
      { id: "cm", label: "سنتيمتر", symbol: "cm", factor: 0.01 },
      { id: "m", label: "متر", symbol: "m", factor: 1 },
      { id: "km", label: "كيلومتر", symbol: "km", factor: 1000 },
      { id: "in", label: "بوصة", symbol: "in", factor: 0.0254 },
      { id: "ft", label: "قدم", symbol: "ft", factor: 0.3048 },
      { id: "yd", label: "ياردة", symbol: "yd", factor: 0.9144 },
      { id: "mi", label: "ميل", symbol: "mi", factor: 1609.344 },
    ],
  },
  {
    id: "mass",
    label: "الوزن",
    units: [
      { id: "mg", label: "مليغرام", symbol: "mg", factor: 0.000001 },
      { id: "g", label: "غرام", symbol: "g", factor: 0.001 },
      { id: "kg", label: "كيلوغرام", symbol: "kg", factor: 1 },
      { id: "t", label: "طن", symbol: "t", factor: 1000 },
      { id: "oz", label: "أونصة", symbol: "oz", factor: 0.028349523125 },
      { id: "lb", label: "رطل", symbol: "lb", factor: 0.45359237 },
    ],
  },
  {
    id: "temperature",
    label: "الحرارة",
    units: [
      { id: "c", label: "مئوية", symbol: "°C" },
      { id: "f", label: "فهرنهايت", symbol: "°F" },
      { id: "k", label: "كلفن", symbol: "K" },
    ],
  },
  {
    id: "area",
    label: "المساحة",
    units: [
      { id: "cm2", label: "سنتيمتر مربع", symbol: "cm²", factor: 0.0001 },
      { id: "m2", label: "متر مربع", symbol: "m²", factor: 1 },
      { id: "ha", label: "هكتار", symbol: "ha", factor: 10000 },
      { id: "km2", label: "كيلومتر مربع", symbol: "km²", factor: 1_000_000 },
      { id: "ft2", label: "قدم مربع", symbol: "ft²", factor: 0.09290304 },
      { id: "acre", label: "فدان إنجليزي", symbol: "ac", factor: 4046.8564224 },
    ],
  },
  {
    id: "volume",
    label: "الحجم",
    units: [
      { id: "ml", label: "مليلتر", symbol: "mL", factor: 0.001 },
      { id: "l", label: "لتر", symbol: "L", factor: 1 },
      { id: "m3", label: "متر مكعب", symbol: "m³", factor: 1000 },
      { id: "tsp", label: "ملعقة صغيرة", symbol: "tsp", factor: 0.00492892159375 },
      { id: "cup", label: "كوب", symbol: "cup", factor: 0.2365882365 },
      { id: "gal", label: "غالون أمريكي", symbol: "gal", factor: 3.785411784 },
    ],
  },
  {
    id: "speed",
    label: "السرعة",
    units: [
      { id: "mps", label: "متر/ثانية", symbol: "m/s", factor: 1 },
      { id: "kmh", label: "كيلومتر/ساعة", symbol: "km/h", factor: 1 / 3.6 },
      { id: "mph", label: "ميل/ساعة", symbol: "mph", factor: 0.44704 },
      { id: "kn", label: "عقدة", symbol: "kn", factor: 1852 / 3600 },
    ],
  },
  {
    id: "data",
    label: "البيانات",
    units: [
      { id: "b", label: "بايت", symbol: "B", factor: 1 },
      { id: "kb", label: "كيلوبايت", symbol: "KB", factor: 1024 },
      { id: "mb", label: "ميغابايت", symbol: "MB", factor: 1024 ** 2 },
      { id: "gb", label: "غيغابايت", symbol: "GB", factor: 1024 ** 3 },
      { id: "tb", label: "تيرابايت", symbol: "TB", factor: 1024 ** 4 },
    ],
  },
];

function toCelsius(value: number, unit: string): number {
  if (unit === "f") return ((value - 32) * 5) / 9;
  if (unit === "k") return value - 273.15;
  return value;
}

function fromCelsius(value: number, unit: string): number {
  if (unit === "f") return (value * 9) / 5 + 32;
  if (unit === "k") return value + 273.15;
  return value;
}

export function convert(
  value: number,
  categoryId: string,
  fromId: string,
  toId: string,
): number {
  const category = CATEGORIES.find((c) => c.id === categoryId);
  if (!category) throw new Error(`Unknown category ${categoryId}`);
  if (categoryId === "temperature") {
    return round(fromCelsius(toCelsius(value, fromId), toId));
  }
  const from = category.units.find((u) => u.id === fromId);
  const to = category.units.find((u) => u.id === toId);
  if (!from?.factor || !to?.factor) throw new Error("Unknown unit");
  return round((value * from.factor) / to.factor);
}

function round(n: number): number {
  return n === 0 ? 0 : Number.parseFloat(n.toPrecision(12));
}
