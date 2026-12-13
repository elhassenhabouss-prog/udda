// Safe arithmetic evaluator for the calculator (no eval).
// Grammar: expr := term (('+'|'-') term)*
//          term := factor (('*'|'/') factor)*
//          factor := ('+'|'-') factor | primary '%'*
//          primary := number | '(' expr ')'

export class CalcError extends Error {}

type Token =
  | { type: "num"; value: number }
  | { type: "op"; value: "+" | "-" | "*" | "/" | "%" }
  | { type: "paren"; value: "(" | ")" };

const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

/** Converts the display symbols and Arabic-Indic digits into plain ASCII. */
export function normalizeExpression(input: string): string {
  let out = "";
  for (const ch of input) {
    const arabic = ARABIC_DIGITS.indexOf(ch);
    if (arabic >= 0) out += String(arabic);
    else if (ch === "×") out += "*";
    else if (ch === "÷") out += "/";
    else if (ch === "−") out += "-";
    else if (ch === "٫" || ch === ",") out += ".";
    else if (ch === "٪") out += "%";
    else out += ch;
  }
  return out.replace(/\s+/g, "");
}

function tokenize(src: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/[0-9.]/.test(ch)) {
      let j = i;
      while (j < src.length && /[0-9.]/.test(src[j])) j++;
      if (src[j] === "e" && /[0-9+-]/.test(src[j + 1] ?? "")) {
        j += 2;
        while (j < src.length && /[0-9]/.test(src[j])) j++;
      }
      const raw = src.slice(i, j);
      if ((raw.match(/\./g) ?? []).length > 1 || raw === ".") {
        throw new CalcError("رقم غير صالح");
      }
      tokens.push({ type: "num", value: Number(raw) });
      i = j;
    } else if ("+-*/%".includes(ch)) {
      tokens.push({ type: "op", value: ch as "+" | "-" | "*" | "/" | "%" });
      i++;
    } else if (ch === "(" || ch === ")") {
      tokens.push({ type: "paren", value: ch });
      i++;
    } else {
      throw new CalcError("رمز غير معروف");
    }
  }
  return tokens;
}

export function evaluate(input: string): number {
  const tokens = tokenize(normalizeExpression(input));
  if (tokens.length === 0) throw new CalcError("التعبير فارغ");
  let pos = 0;

  const peek = () => tokens[pos];
  const isOp = (v: string) => {
    const t = peek();
    return t?.type === "op" && t.value === v;
  };

  function parseExpr(): number {
    let value = parseTerm();
    while (isOp("+") || isOp("-")) {
      const op = (tokens[pos++] as { value: string }).value;
      const rhsStart = pos;
      let rhs = parseTerm();
      // "200 + 10%" means 200 + 10% of 200, as on handheld calculators.
      if (endsWithPercent(rhsStart)) rhs = value * rhs;
      value = op === "+" ? value + rhs : value - rhs;
    }
    return value;
  }

  // True when the term just parsed was a bare "N%" (so it should be relative to the left side).
  function endsWithPercent(start: number): boolean {
    const last = tokens[pos - 1];
    if (!(last?.type === "op" && last.value === "%")) return false;
    // only a single number followed by %, e.g. "10%"
    return pos - start === 2 && tokens[start].type === "num";
  }

  function parseTerm(): number {
    let value = parseFactor();
    while (isOp("*") || isOp("/")) {
      const op = (tokens[pos++] as { value: string }).value;
      const rhs = parseFactor();
      if (op === "/") {
        if (rhs === 0) throw new CalcError("لا يمكن القسمة على صفر");
        value = value / rhs;
      } else {
        value = value * rhs;
      }
    }
    return value;
  }

  function parseFactor(): number {
    if (isOp("-")) {
      pos++;
      return -parseFactor();
    }
    if (isOp("+")) {
      pos++;
      return parseFactor();
    }
    let value = parsePrimary();
    while (isOp("%")) {
      pos++;
      value = value / 100;
    }
    return value;
  }

  function parsePrimary(): number {
    const t = peek();
    if (!t) throw new CalcError("تعبير ناقص");
    if (t.type === "num") {
      pos++;
      return t.value;
    }
    if (t.type === "paren" && t.value === "(") {
      pos++;
      const value = parseExpr();
      const close = peek();
      // Unclosed parentheses are closed implicitly.
      if (close?.type === "paren" && close.value === ")") pos++;
      return value;
    }
    throw new CalcError("تعبير غير صالح");
  }

  const result = parseExpr();
  if (pos < tokens.length) throw new CalcError("تعبير غير صالح");
  if (!Number.isFinite(result)) throw new CalcError("النتيجة خارج النطاق");
  return roundPrecision(result);
}

/** Removes binary floating noise such as 0.1 + 0.2 = 0.30000000000000004. */
export function roundPrecision(n: number, digits = 12): number {
  if (n === 0) return 0;
  return Number.parseFloat(n.toPrecision(digits));
}
