import { isPlainObject } from "@extremejs/utils";
import { isPlainObject as lodashIsPlainObject } from "lodash";
import { describe, expect, it } from "vitest";
import { boxedOne, foreignValues } from "#test";

class Example {}

it("should check if value is a plain object", () => {
  expect(isPlainObject(new Example())).toBe(false);

  expect(isPlainObject([1, 2, 3])).toBe(false);

  expect(isPlainObject(() => 0)).toBe(false);

  expect(isPlainObject(Object.create(null))).toBe(true);

  expect(isPlainObject({
    x: 0,
    y: 0,
  })).toBe(true);
});

describe("lodash compatibility", () => {
  it("recognizes ordinary and null-prototype records across realms", () => {
    const nullPrototype: unknown = Object.create(null, { constructor: { value: Object } });
    const records = foreignValues("({})", "Object.create(null)");

    for (const value of [
      {},
      { a: 1 },
      { constructor: Example },
      Object.create(null) as unknown,
      nullPrototype,
      { valueOf: 0 },
      { [Symbol.toStringTag]: "Custom" },
      ...records,
    ]) {
      expect(isPlainObject(value)).toBe(true);
      expect(lodashIsPlainObject(value)).toBe(true);
    }
  });

  it("rejects arrays, class instances, functions, and primitives", () => {
    for (const value of [
      [1, 2, 3],
      new Example(),
      Error,
      Object.create({ a: 1 }) as unknown,
      boxedOne,
      null,
      void 0,
      false,
      0,
      Number.NaN,
      "",
      true,
      "a",
      Symbol("x"),
    ]) {
      expect(isPlainObject(value)).toBe(false);
      expect(lodashIsPlainObject(value)).toBe(false);
    }
  });

  it("accepts records with read-only tags even when they name a built-in namespace", () => {
    for (const tag of ["Custom", "Math", "JSON", "Intl", "Reflect", "Atomics", "Temporal", "Temporal.Now"]) {
      const record = Object.defineProperty({ id: 1 }, Symbol.toStringTag, {
        configurable: true,
        value       : tag,
      });

      expect(isPlainObject(record)).toBe(true);
      expect(lodashIsPlainObject(record)).toBe(false);
    }
  });

  it("does not add an own tag to an object with an inherited tag", () => {
    const prototype = { [Symbol.toStringTag]: void 0 };
    const local = {};
    const reference = {};
    Object.setPrototypeOf(local, prototype);
    Object.setPrototypeOf(reference, prototype);

    expect(isPlainObject(local)).toBe(false);
    expect(lodashIsPlainObject(reference)).toBe(false);
    expect(Object.hasOwn(local, Symbol.toStringTag)).toBe(false);
    expect(Object.hasOwn(reference, Symbol.toStringTag)).toBe(false);
  });
});

it("rejects namespaces, arguments, and records rooted at a custom null-prototype object", () => {
  for (const value of [
    Math,
    JSON,
    Intl,
    Reflect,
    Atomics,
    ...foreignValues("Math", "JSON", "Intl", "Reflect", "Atomics"),
    ...foreignValues("(function () { return arguments; })()", "Object.create(Object.create(null))"),
  ]) {
    expect(isPlainObject(value)).toBe(false);
    expect(lodashIsPlainObject(value)).toBe(false);
  }
});

it("distinguishes a custom Math tag from the Math namespace", () => {
  const taggedRecord = Object.defineProperty({}, Symbol.toStringTag, {
    configurable: true,
    value       : "Math",
  });
  const [untaggedMath] = foreignValues("Reflect.deleteProperty(Math, Symbol.toStringTag); Math");

  const constants = Object.freeze({
    E : Math.E,
    PI: Math.PI,
  });

  expect(isPlainObject(constants)).toBe(true);
  expect(isPlainObject(taggedRecord)).toBe(true);
  expect(lodashIsPlainObject(taggedRecord)).toBe(false);
  expect(isPlainObject(untaggedMath)).toBe(false);
  expect(lodashIsPlainObject(untaggedMath)).toBe(true);
});

it("recognizes foreign Math without relying on a configurable function", () => {
  const [math] = foreignValues("Reflect.deleteProperty(Math, 'abs'); Math");

  expect(isPlainObject(math)).toBe(false);
  expect(lodashIsPlainObject(math)).toBe(false);
});

it("distinguishes a record with its own parser from JSON missing its parser", () => {
  const record = Object.defineProperties({}, {
    [Symbol.toStringTag]: { value: "JSON" },
    parse               : { value: () => "[native code]" },
  });
  const [json] = foreignValues("Reflect.deleteProperty(JSON, 'parse'); JSON");

  expect(isPlainObject(record)).toBe(true);
  expect(isPlainObject(json)).toBe(false);
});

it("rejects dates that have been given a record prototype", () => {
  const date = Object.setPrototypeOf(new Date(0), Object.prototype);
  const [foreignDate] = foreignValues("Object.setPrototypeOf(new Date(0), null)");

  for (const value of [date, foreignDate]) {
    expect(isPlainObject(value)).toBe(false);
    expect(lodashIsPlainObject(value)).toBe(false);
  }
});

it("distinguishes a date from a record without reading a tag getter", () => {
  const date = Object.setPrototypeOf(new Date(0), Object.prototype);
  const record = {};
  const tag = {
    get(): never {
      throw new Error("unexpected tag read");
    },
  };

  Object.defineProperty(record, Symbol.toStringTag, tag);
  Object.defineProperty(date, Symbol.toStringTag, tag);
  expect(isPlainObject(record)).toBe(true);
  expect(isPlainObject(date)).toBe(false);
});
