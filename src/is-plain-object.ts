import { type RecordT } from "./constants/index.js";
import { nodeTypes } from "./internal/builtin-brand.js";
import { isArguments } from "./is-arguments.js";
import { isDate } from "./is-date.js";

const objectConstructorSource = Function.prototype.toString.call(Object);
const nativeFunction = /^function\s+(?<name>\w+)\s*\(\s*\)\s*\{\s*\[native code]\s*}$/;
const mathConstants = ["PI", "E", "LN2", "LN10", "LOG2E", "LOG10E", "SQRT1_2", "SQRT2"] as const;
const namespaceMembers = new Map([
  ["Atomics", ["load", "store"]],
  ["Intl", ["getCanonicalLocales", "DateTimeFormat"]],
  ["JSON", ["parse", "stringify"]],
  ["Reflect", ["get", "set"]],
  ["Temporal", ["Instant", "PlainDate"]],
  ["Temporal.Now", ["instant", "timeZoneId"]],
]);

// Unlike the tag and methods, the constants survive changes to a foreign Math.
function isMath(value: object): boolean {
  for (const key of mathConstants) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);

    if (
      descriptor?.configurable !== false || descriptor.enumerable || descriptor.writable !== false
      || descriptor.value !== Math[key]
    ) return false;
  }

  return true;
}

/**
 * Checks for an ordinary record with no prototype or the realm's `Object.prototype`.
 * A custom `Symbol.toStringTag` alone does not identify a namespace. Namespaces
 * have no native brand check, so detection relies on their property descriptors.
 * A record copying those descriptors can be indistinguishable from a namespace.
 *
 * @group Object
 * @since 1.0.0
 * @param value The value to check.
 * @returns `true` for ordinary records, including null-prototype and foreign records.
 * Arrays, dates, recognized arguments objects, built-in namespaces such as `Math`, and
 * objects with custom prototypes return `false`. Prototype and descriptor reads
 * can invoke proxy traps.
 * @see {@link https://lodash.com/docs/4.18.1#isPlainObject | Lodash isPlainObject} as `_.isPlainObject(value)`.
 * @example
 * isPlainObject({ a: 1 }); // => true
 * isPlainObject(Object.create(null)); // => true
 * isPlainObject([1, 2]); // => false
 */
export function isPlainObject(value: unknown): value is RecordT {
  if (typeof value !== "object" || value === null) return false;

  const prototype = Reflect.getPrototypeOf(value);

  if (prototype !== null && prototype !== Object.prototype) {
    const constructor: unknown = Object.getOwnPropertyDescriptor(prototype, "constructor")?.value;

    if (
      typeof constructor !== "function"
      || Function.prototype.toString.call(constructor) !== objectConstructorSource
      || constructor.prototype !== prototype
    ) return false;
  }

  if (Array.isArray(value) || isArguments(value)) return false;

  if (value === Math || isMath(value)) return false;

  // Without a tag override the intrinsic still sees reparented dates and other built-ins.
  if (!(Symbol.toStringTag in value)) return Object.prototype.toString.call(value) === "[object Object]";
  if (nodeTypes?.isDate(value) ?? isDate(value)) return false;

  const tag = Object.getOwnPropertyDescriptor(value, Symbol.toStringTag);

  // Namespace objects have no brand check. A read-only tag alone can belong to a record.
  if (tag?.enumerable !== false || tag.writable !== false || typeof tag.value !== "string") return true;

  const keys = namespaceMembers.get(tag.value);
  if (!keys) return true;

  for (const key of keys) {
    const member = Object.getOwnPropertyDescriptor(value, key);

    if (
      member?.enumerable === false && typeof member.value === "function"
      && nativeFunction.exec(Function.prototype.toString.call(member.value))?.groups?.name === key
    ) return false;
  }

  return true;
}
