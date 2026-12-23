export type CellValue = string | number | boolean | null;
export type AuditCell = {
  ref: string;
  col: number;
  value?: CellValue;
  input?: "text" | "number" | "date" | "percent";
  formula?: string;
  format?: "date" | "percent";
  heading?: boolean;
  span?: number;
  optional?: boolean;
};
export type AuditSheet = { name: string; rows: { row: number; cells: AuditCell[] }[] };
export const cellKey = (sheet: string, ref: string) => `${sheet}!${ref}`;

const pending = Symbol("pending student answer");
const invalid = Symbol("invalid calculation");
type Scalar = CellValue | typeof pending | typeof invalid;
type Result = Scalar | Scalar[];
type Expression =
  | { kind: "literal"; value: CellValue }
  | { kind: "reference"; sheet?: string; start: string; end?: string }
  | { kind: "unary"; operator: string; operand: Expression }
  | { kind: "binary"; operator: string; left: Expression; right: Expression }
  | { kind: "call"; name: string; args: Expression[] };

const priorities: Record<string, number> = {
  "=": 1, "<>": 1, "<": 1, ">": 1, "<=": 1, ">=": 1,
  "&": 2, "+": 3, "-": 3, "*": 4, "/": 4, "^": 5,
};
const compiled = new Map<string, Expression>();

function compile(formula: string): Expression {
  const cached = compiled.get(formula);
  if (cached) return cached;
  const pattern = /\s*("(?:[^"]|"")*"|'(?:[^']|'')*'!|[A-Za-z_][\w.]*!|\$?[A-Za-z_][\w.$]*|(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?|<=|>=|<>|[+\-*/^%=<>&(),:])/gy;
  const source = formula.trim();
  const tokens: string[] = [];
  let end = 0;
  for (const match of source.matchAll(pattern)) {
    tokens.push(match[1]);
    end = match.index! + match[0].length;
  }
  if (end !== source.length) throw Error(`Unsupported audited formula at character ${end}`);
  let cursor = 0;
  const take = () => tokens[cursor++];
  function consume(expected: string) {
    if (take() !== expected) throw Error(`Expected ${expected} in audit formula`);
  }
  function primary(): Expression {
    const token = take();
    if (!token) throw Error("Incomplete audit formula");
    if (token === "+" || token === "-") return { kind: "unary", operator: token, operand: primary() };
    if (token === "(") {
      const expression = binary(1);
      consume(")");
      return expression;
    }
    if (token.startsWith('"')) return { kind: "literal", value: token.slice(1, -1).replaceAll('""', '"') };
    if (/^\d|^\.\d/.test(token)) return { kind: "literal", value: Number(token) };
    if (tokens[cursor] === "(") {
      take();
      const args: Expression[] = [];
      while (tokens[cursor] !== ")") {
        args.push(binary(1));
        if (tokens[cursor] !== ",") break;
        take();
      }
      consume(")");
      return { kind: "call", name: token.toUpperCase(), args };
    }
    if (/^(TRUE|FALSE)$/i.test(token)) return { kind: "literal", value: token.toUpperCase() === "TRUE" };
    const sheet = token.endsWith("!") ? token.slice(0, -1).replace(/^'|'$/g, "").replaceAll("''", "'") : undefined;
    const start = (sheet ? take() : token)?.replaceAll("$", "").toUpperCase();
    let last: string | undefined;
    if (tokens[cursor] === ":") {
      take();
      last = take()?.replaceAll("$", "").toUpperCase();
    }
    if (!start || !/^[A-Z]{1,3}\d*$/.test(start) || (last && !/^[A-Z]{1,3}\d*$/.test(last))) {
      throw Error("Unknown audit formula reference");
    }
    return { kind: "reference", sheet, start, end: last };
  }
  function binary(minimum: number): Expression {
    let left = primary();
    while (tokens[cursor] === "%") {
      take();
      left = { kind: "unary", operator: "%", operand: left };
    }
    while ((priorities[tokens[cursor]] ?? 0) >= minimum) {
      const operator = take();
      const right = binary(priorities[operator] + (operator === "^" ? 0 : 1));
      left = { kind: "binary", operator, left, right };
    }
    return left;
  }
  const expression = binary(1);
  if (cursor !== tokens.length) throw Error("Unexpected audit formula token");
  compiled.set(formula, expression);
  return expression;
}

function columnNumber(letters: string) {
  return [...letters].reduce((number, letter) => number * 26 + letter.charCodeAt(0) - 64, 0);
}

function columnLetters(index: number) {
  let letters = "";
  for (let column = index; column > 0; column = Math.floor((column - 1) / 26)) {
    letters = String.fromCharCode(65 + (column - 1) % 26) + letters;
  }
  return letters;
}

const asList = (value: Result): Scalar[] => Array.isArray(value) ? value : [value];
const asScalar = (value: Result): Scalar => Array.isArray(value) ? (value[0] ?? null) : value;
const blocked = (value: Scalar) => value === pending || value === invalid;
const numeric = (value: Scalar) => typeof value === "symbol" ? NaN : Number(value ?? 0);
const equal = (left: Scalar, right: Scalar) => {
  if (left === null || right === null) {
    const value = left ?? right;
    return value === null || value === "" || value === 0 || value === false;
  }
  if (typeof left === "string" && typeof right === "string") return left.toLowerCase() === right.toLowerCase();
  return left === right;
};

function operates(operator: string, a: Scalar, b: Scalar): Scalar {
  if (blocked(a)) return a;
  if (blocked(b)) return b;
  if (operator === "=" || operator === "<>") return operator === "=" ? equal(a, b) : !equal(a, b);
  if (operator === "&") return String(a ?? "") + String(b ?? "");
  const left = numeric(a);
  const right = numeric(b);
  if (operator === "<") return left < right;
  if (operator === ">") return left > right;
  if (operator === "<=") return left <= right;
  if (operator === ">=") return left >= right;
  const result = operator === "+" ? left + right
    : operator === "-" ? left - right
    : operator === "*" ? left * right
    : operator === "/" ? left / right
    : left ** right;
  return Number.isFinite(result) ? result : invalid;
}

function matchesCriterion(actual: Scalar, target: Scalar) {
  if (blocked(actual) || blocked(target)) return false;
  const comparison = typeof target === "string" ? /^(<=|>=|<>|=|<|>)(.+)$/.exec(target) : null;
  if (comparison) {
    const operand = Number.isNaN(Number(comparison[2])) ? comparison[2] : Number(comparison[2]);
    return operates(comparison[1], actual, operand) === true;
  }
  return equal(actual, target);
}

function call(name: string, args: Result[]): Result {
  const first = asScalar(args[0] ?? null);
  if (name === "IF") return blocked(first) ? first : first ? (args[1] ?? true) : (args[2] ?? false);
  if (name === "IFERROR") return first === invalid ? (args[1] ?? null) : args[0];
  if (name === "INDEX") {
    const index = asScalar(args[1]);
    return blocked(index) ? index : asList(args[0])[numeric(index) - 1] ?? invalid;
  }
  if (name === "MATCH") {
    if (blocked(first)) return first;
    const index = asList(args[1]).findIndex(item => matchesCriterion(item, first));
    return index < 0 ? invalid : index + 1;
  }
  if (name === "SUMIFS") {
    const values = asList(args[0]);
    const ranges = args.slice(1).filter((_, index) => index % 2 === 0).map(asList);
    const targets = args.slice(2).filter((_, index) => index % 2 === 0).map(asScalar);
    const issue = targets.find(blocked);
    if (issue) return issue;
    let sum = 0;
    for (let index = 0; index < values.length; index++) {
      if (!ranges.every((range, position) => matchesCriterion(range[index] ?? null, targets[position]))) continue;
      if (blocked(values[index])) return values[index];
      sum += numeric(values[index]);
    }
    return sum;
  }
  if (name === "ABS") return Array.isArray(args[0])
    ? args[0].map(value => blocked(value) ? value : Math.abs(numeric(value)))
    : blocked(first) ? first : Math.abs(numeric(first));
  const all = args.flatMap(asList);
  const issue = all.find(blocked);
  if (issue) return issue;
  if (name === "AND") return all.every(Boolean);
  if (name === "OR") return all.some(Boolean);
  if (name === "ROUND") {
    const factor = 10 ** numeric(asScalar(args[1] ?? 0));
    return Math.sign(numeric(first)) * Math.round((Math.abs(numeric(first)) + Number.EPSILON) * factor) / factor;
  }
  if (name === "SUMPRODUCT") {
    const arrays = args.map(asList);
    const length = Math.max(...arrays.map(array => array.length));
    return Array.from({ length }, (_, index) => arrays.reduce((product, array) => product * numeric(array[index] ?? 0), 1))
      .reduce((sum, item) => sum + item, 0);
  }
  const numbers = all.filter(value => typeof value === "number");
  const sum = numbers.reduce((total, value) => total + value, 0);
  if (name === "SUM") return sum;
  if (name === "AVERAGE") return numbers.length ? sum / numbers.length : invalid;
  if (name === "MAX") return numbers.length ? Math.max(...numbers) : 0;
  if (name === "MIN") return numbers.length ? Math.min(...numbers) : 0;
  throw Error(`Unsupported audit function: ${name}`);
}

function studentValue(cell: AuditCell, raw: string | undefined): Scalar {
  if (!raw?.trim()) return cell.optional ? null : pending;
  if (cell.input === "text") return raw.trim();
  if (cell.input === "date") {
    const date = Date.parse(`${raw}T00:00:00Z`);
    return Number.isFinite(date) ? date / 86_400_000 + 25_569 : invalid;
  }
  const value = Number(raw.replaceAll(",", ""));
  return !Number.isFinite(value) ? invalid : cell.input === "percent" ? value / 100 : value;
}

export function calculateAudit(sheets: AuditSheet[], answers: Record<string, string>) {
  const cells = new Map<string, AuditCell>();
  const rows = new Map<string, number>();
  for (const sheet of sheets) {
    rows.set(sheet.name, sheet.rows.at(-1)?.row ?? 0);
    for (const row of sheet.rows) for (const cell of row.cells) cells.set(cellKey(sheet.name, cell.ref), cell);
  }
  const values = new Map<string, Scalar>();
  const evaluating = new Set<string>();

  function read(sheet: string, ref: string): Scalar {
    const key = cellKey(sheet, ref);
    if (values.has(key)) return values.get(key)!;
    const cell = cells.get(key);
    if (!cell) return null;
    if (evaluating.has(key)) return invalid;
    evaluating.add(key);
    let value: Scalar = cell.value ?? null;
    if (cell.input) value = studentValue(cell, answers[key]);
    if (cell.formula) {
      const result = asScalar(evaluate(compile(cell.formula), sheet));
      value = typeof result === "number" && !Number.isFinite(result) ? invalid : result;
    }
    evaluating.delete(key);
    values.set(key, value);
    return value;
  }

  function evaluate(expression: Expression, sheet: string): Result {
    if (expression.kind === "literal") return expression.value;
    if (expression.kind === "call") return call(expression.name, expression.args.map(arg => evaluate(arg, sheet)));
    if (expression.kind === "reference") {
      const target = expression.sheet ?? sheet;
      if (!expression.end) return read(target, expression.start);
      const [, startColumn, startRow] = /^([A-Z]+)(\d*)$/.exec(expression.start)!;
      const [, endColumn, endRow] = /^([A-Z]+)(\d*)$/.exec(expression.end)!;
      const result: Scalar[] = [];
      for (let row = Number(startRow || 1); row <= Number(endRow || rows.get(target) || 0); row++) {
        for (let column = columnNumber(startColumn); column <= columnNumber(endColumn); column++) {
          result.push(read(target, columnLetters(column) + row));
        }
      }
      return result;
    }
    if (expression.kind === "unary") {
      const operand = evaluate(expression.operand, sheet);
      const apply = (value: Scalar) => blocked(value) ? value
        : expression.operator === "-" ? -numeric(value)
        : expression.operator === "%" ? numeric(value) / 100 : numeric(value);
      return Array.isArray(operand) ? operand.map(apply) : apply(operand);
    }
    const left = evaluate(expression.left, sheet);
    const right = evaluate(expression.right, sheet);
    if (!Array.isArray(left) && !Array.isArray(right)) return operates(expression.operator, left, right);
    const size = Math.max(asList(left).length, asList(right).length);
    return Array.from({ length: size }, (_, index) => operates(
      expression.operator,
      Array.isArray(left) ? left[index] ?? null : left,
      Array.isArray(right) ? right[index] ?? null : right,
    ));
  }

  const results: Record<string, CellValue> = {};
  const issues: string[] = [];
  for (const [key, cell] of cells) {
    if (!cell.formula) continue;
    const divider = key.lastIndexOf("!");
    try {
      const value = read(key.slice(0, divider), key.slice(divider + 1));
      if (value === invalid) issues.push(key);
      results[key] = typeof value === "symbol" ? null : value;
    } catch {
      issues.push(key);
      results[key] = null;
      evaluating.clear();
    }
  }
  return { results, issues };
}
