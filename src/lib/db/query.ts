export type QueryValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | Date
  | RegExp
  | QueryValue[]
  | { [op: string]: unknown };

export type Query = Record<string, QueryValue>;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    !(value instanceof Date) &&
    !(value instanceof RegExp)
  );
}

function matchOperator(actual: unknown, expected: unknown): boolean {
  if (expected === null) return actual === null || actual === undefined;
  if (expected instanceof RegExp) {
    return typeof actual === "string" && expected.test(actual);
  }
  if (isPlainObject(expected)) {
    for (const [op, operand] of Object.entries(expected)) {
      switch (op) {
        case "$eq":
          if (!matchOperator(actual, operand)) return false;
          break;
        case "$ne":
          if (matchOperator(actual, operand)) return false;
          break;
        case "$gt":
          if (!(typeof actual === "number" && typeof operand === "number" && actual > operand))
            return false;
          break;
        case "$gte":
          if (!(typeof actual === "number" && typeof operand === "number" && actual >= operand))
            return false;
          break;
        case "$lt":
          if (!(typeof actual === "number" && typeof operand === "number" && actual < operand))
            return false;
          break;
        case "$lte":
          if (!(typeof actual === "number" && typeof operand === "number" && actual <= operand))
            return false;
          break;
        case "$in":
          if (!Array.isArray(operand) || !operand.some((o) => matchOperator(actual, o)))
            return false;
          break;
        case "$nin":
          if (Array.isArray(operand) && operand.some((o) => matchOperator(actual, o))) return false;
          break;
        case "$exists":
          if (operand && actual === undefined) return false;
          if (!operand && actual !== undefined) return false;
          break;
        case "$regex": {
          const re =
            operand instanceof RegExp ? operand : new RegExp(String(operand), "i");
          if (!(typeof actual === "string" && re.test(actual))) return false;
          break;
        }
        case "$options":
          break;
        default:
          return false;
      }
    }
    return true;
  }
  if (Array.isArray(expected)) {
    return Array.isArray(actual)
      ? expected.some((e) => actual.some((a) => matchOperator(a, e)))
      : expected.some((e) => matchOperator(actual, e));
  }
  return actual === expected;
}

function getPath(doc: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, key) => {
    if (acc && typeof acc === "object" && key in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, doc);
}

/**
 * Minimal MongoDB-compatible filter evaluator used by the in-memory driver.
 * Supports $eq, $ne, $gt, $gte, $lt, $lte, $in, $nin, $exists, $regex,
 * $or and $and — the same subset the repository layer uses.
 */
export function matchesFilter(doc: unknown, filter?: Query): boolean {
  if (!filter) return true;
  for (const [key, expected] of Object.entries(filter)) {
    if (key === "$or") {
      const clauses = (expected as Query[]) ?? [];
      if (!clauses.some((clause) => matchesFilter(doc, clause))) return false;
      continue;
    }
    if (key === "$and") {
      const clauses = (expected as Query[]) ?? [];
      if (!clauses.every((clause) => matchesFilter(doc, clause))) return false;
      continue;
    }
    const actual = getPath(doc, key);
    if (!matchOperator(actual, expected)) return false;
  }
  return true;
}

export type SortSpec = { field: string; direction: "asc" | "desc" }[];

export function sortDocuments<T extends Record<string, unknown>>(docs: T[], sort?: SortSpec): T[] {
  if (!sort?.length) return docs;
  return [...docs].sort((a, b) => {
    for (const { field, direction } of sort) {
      const av = getPath(a, field);
      const bv = getPath(b, field);
      if (av === bv) continue;
      const avNum = typeof av === "number" ? av : Number(av);
      const bvNum = typeof bv === "number" ? bv : Number(bv);
      if (!Number.isNaN(avNum) && !Number.isNaN(bvNum) && av !== undefined && bv !== undefined) {
        return direction === "asc" ? avNum - bvNum : bvNum - avNum;
      }
      const cmp = String(av ?? "").localeCompare(String(bv ?? ""));
      return direction === "asc" ? cmp : -cmp;
    }
    return 0;
  });
}
