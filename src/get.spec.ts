import { get, iteratee, property } from "@extremejs/utils";
import { get as lodashGet } from "lodash";
import { describe, expect, expectTypeOf, it } from "vitest";

function checkNullableFallback(value: { item?: null | { score: number | null; }; }): void {
  expectTypeOf(get(value, "item.score")).toEqualTypeOf<number | undefined>();
  expectTypeOf(get(value, ["item", "score"], null)).toEqualTypeOf<number | null>();
  expectTypeOf(get(value, ["item", "score"], 0)).toEqualTypeOf<number>();
  expect(get(value, ["item", "score"], 0)).toBe(0);
}

it("should return value of the provided property in an object", () => {
  expect(get({ a: { b: [{ c: { d: 1 } }] } }, "a.b.0.c.d")).toBe(1);

  expect(get({ a: { b: [{ c: { d: 2 } }] } }, "a.b[0][c].d")).toBe(2);

  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  expect(get({ a: { b: [{ c: { d: 3 } }] } }, "a.b.0.c.e" as never)).toBeUndefined();

  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  expect(get({ a: { b: [{ c: { d: 4 } }] } }, "a.b.0.e.d" as never, null)).toBeNull();

  expect(get({ a: { b: [{ c: { d: 5 } }] } }, "a.b.5.c.d", 6)).toBe(6);
});

it("should return value of the provided property in an array", () => {
  expect(get([{ a: { b: 1 } }], "0.a.b")).toBe(1);

  expect(get([{ a: { b: 2 } }], "0[a].b")).toBe(2);

  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  expect(get([{ a: { b: 3 } }], "a.b" as never)).toBeUndefined();

  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  expect(get([{ a: { b: 4 } }], "1.a.b" as never, null)).toBeNull();

  expect(get([{ a: { b: 5 } }], "1.a.b", 6)).toBe(6);
});

describe("lodash compatibility", () => {
  it("allows inherited Object members, a missing prototype, and explicit overrides", () => {
    const record = { a: 1 };
    const read = get(record, ["toString"]);
    const accessor = property("toString");
    const constructor = iteratee("constructor", 0)(record);

    expect(read).toBe(lodashGet(record, ["toString"]));
    expect(accessor(record)).toBe(read);
    expect(constructor).toBe(Object);
    expectTypeOf(read).toEqualTypeOf<(() => string) | undefined>();
    expectTypeOf(get(record, "toString")).toEqualTypeOf<typeof read>();
    expectTypeOf(get({ record }, "record.toString")).toEqualTypeOf<typeof read>();
    expectTypeOf(accessor(record)).toEqualTypeOf<typeof read>();
    expectTypeOf(constructor).toEqualTypeOf<typeof Object.prototype.constructor | number>();

    const bare = { a: 1 };
    Object.setPrototypeOf(bare, null);
    expect(accessor(bare)).toBeUndefined();
    expect(iteratee("constructor", 0)(bare)).toBe(0);
    expectTypeOf(get({ toString: 3 }, "toString")).toEqualTypeOf<number>();
  });

  it("keeps the element type out of inherited and missing array properties", () => {
    expectTypeOf(get([1], "toString")).toEqualTypeOf<() => string>();
    expectTypeOf(get([1], "constructor")).toEqualTypeOf<typeof Object.prototype.constructor | undefined>();
    expectTypeOf(get([1], ["missing"], null)).toEqualTypeOf<null>();
  });

  it("includes the inherited value when an optional override is absent", () => {
    const record: { toString?: number; } = { toString: 3 };
    Reflect.deleteProperty(record, "toString");
    const result = get(record, ["toString"]);

    expect(result).toBe(lodashGet(record, ["toString"]));
    expectTypeOf(result).toEqualTypeOf<number | (() => string) | undefined>();
  });

  it("uses explicit segments for literal keys and mixed key types", () => {
    const token = Symbol("token");
    const value = { "a.b": { "a[b]": [{ "": { [token]: 2 } }] } };
    const path = ["a.b", "a[b]", 0, "", token] as const;
    const score = get(value, path, 0);

    expect(score).toBe(2);
    expect(score).toBe(lodashGet(value, [...path]));
    expect(get(value, [...path])).toBe(2);
    expect(get(Object.assign([1], { "a.b": 3 }), ["a.b"])).toBe(3);
    expect(get([1], ["length"])).toBe(1);
    expectTypeOf(score).toEqualTypeOf<number>();
    expect(get(value, []) as unknown).toBe(lodashGet(value, []));
    expect(get(value, [], "fallback")).toBe("fallback");
  });

  it("accounts for missing keys in a dictionary", () => {
    const value: Record<string, number> = {};
    const score = get(value, "missing", null);

    expect(score).toBeNull();
    expectTypeOf(score).toEqualTypeOf<number | null>();
    expectTypeOf(get(value, "missing")).toEqualTypeOf<number | undefined>();
    expectTypeOf(get(value, -0)).toEqualTypeOf<number | undefined>();
    expect(get(value, 0, null)).toBeNull();
  });

  it("infers empty components and bracket-first paths as parsed", () => {
    const value = { "": { a: { "": 3 } } };
    const fromBrackets = get(value, "[a].");
    const fromDots = get(value, ".a.");

    expect(fromBrackets).toBe(3);
    expect(fromDots).toBe(3);
    expectTypeOf(fromBrackets).toEqualTypeOf<number>();
    expectTypeOf(fromDots).toEqualTypeOf<number>();
    expectTypeOf(get({ "": 3 }, "")).toEqualTypeOf<number>();
  });

  it("types fallbacks through nullable branches and missing array indices", () => {
    checkNullableFallback({});
    checkNullableFallback({ item: null });
    checkNullableFallback({ item: { score: null } });

    const value = { items: [{ score: 1 }, null] };
    expect(get(value, "items[1].score", 0)).toBe(0);
    expectTypeOf(get(value, ["items", 1, "score"])).toEqualTypeOf<number | undefined>();
    expectTypeOf(get({ items: ["first", 2] } as const, ["items", 1])).toEqualTypeOf<2>();
  });

  it("uses explicit segments for an empty key where brackets would otherwise appear", () => {
    const value = { a: { "": 3 } };

    expect(get(value, ["a", ""])).toBe(3);

    // @ts-expect-error Empty brackets do not represent a nested empty key.
    expect(get(value, "a[]") as unknown).toBeUndefined();
  });

  it("reads direct, nested, indexed, inherited, and symbol keys", () => {
    class Entry {

      public own = 3;

      public get inherited(): number {
        return this.own;
      }

    }

    const token = Symbol("token");
    const value = Object.assign(new Entry(), {
      items  : [{ score: 2 }],
      [token]: 4,
    });

    expect(get(value, "items")).toBe(lodashGet(value, "items"));
    expect(get(value, "items.0.score")).toBe(lodashGet(value, "items.0.score"));
    expect(get(value, "items[0][score]")).toBe(lodashGet(value, "items[0][score]"));
    expect(get(value, "inherited")).toBe(lodashGet(value, "inherited"));
    expect(get(value, token)).toBe(lodashGet(value, token));
  });

  it("returns defaults for missing and undefined values and stops at nullish intermediates", () => {
    const value = { items: [{ score: void 0 as number | undefined }] };
    const nullish = { items: [{ score: 1 }, null] };

    expect(get(value, "items[0].score", 9)).toBe(9);
    expect(lodashGet(value, "items[0].score", 9)).toBe(9);
    expect(get(nullish, "items[1].score")).toBeUndefined();
    expect(lodashGet(nullish, "items[1].score")).toBeUndefined();
    expect(get(value, "items[4].score", 0)).toBe(0);
    expect(lodashGet(value, "items[4].score", 0)).toBe(0);
  });

  it("preserves falsy values and uses the local fallback for null", () => {
    const value = {
      score  : null,
      empty  : "",
      enabled: false,
      count  : 0,
    };

    expect(get(value, "empty")).toBe(lodashGet(value, "empty"));
    expect(get(value, "enabled")).toBe(lodashGet(value, "enabled"));
    expect(get(value, "count")).toBe(lodashGet(value, "count"));
    expect(get(value, "score") as unknown).toBeUndefined();
    expect(lodashGet(value, "score")).toBeNull();
  });

  it("parses a dotted path even when a corresponding literal key exists", () => {
    const dottedKey = "a.b";
    const value = {
      [dottedKey]: 1,
      a          : { b: 2 },
    };

    expect(get(value, "a.b")).toBe(2);
    expect(lodashGet(value, "a.b")).toBe(1);
  });

  it("reads an own property named by the empty string", () => {
    const value = { "": 3 };

    expect(get(value, "")).toBe(3);
    expect(lodashGet(value, "")).toBe(3);
  });

  it("uses native key conversion for signed zero", () => {
    const negativeZero = "-0";
    const value = {
      0             : "zero",
      [negativeZero]: "negative zero",
    };

    expect(get(value, -0)).toBe("zero");
    expect(lodashGet(value, -0)).toBe("negative zero");
    expect(get(value, 0)).toBe(lodashGet(value, 0));
  });

  it("uses the same numeric keys in direct, dotted, bracketed, and segment reads", () => {
    const row = { a: { 1: 7 } };
    const values = [row];
    const keys = {
      "0" : "zero",
      "-0": "negative",
    };

    expect(get(values, 0)).toBe(row);
    expectTypeOf(get(values, 0)).toEqualTypeOf<typeof row | undefined>();
    expect(get(keys, -0)).toBe("zero");
    expect(get(keys, "-0")).toBe("negative");
    expect(get(row.a, "1")).toBe(7);
    expect(get(row, "a.1")).toBe(lodashGet(row, "a.1"));
    expect(get(row, "a[1]")).toBe(get(row, ["a", 1]));
    expectTypeOf(get(row, "a[1]")).toEqualTypeOf<number>();
  });

  it("keeps literal decimal points and leading zeros distinct from numeric paths", () => {
    const row = {
      "a" : { 1.5: 7 },
      "01": 8,
    };

    expect(get(row, ["a", 1.5])).toBe(7);
    expect(get(row.a, 1.5)).toBe(7);
    expect(get(row, "01")).toBe(8);
    expectTypeOf(() => {
      // @ts-expect-error A dot separates path components.
      get(row.a, "1.5");

      // @ts-expect-error A decimal key needs an explicit segment.
      get(row, "a.1.5");

      // @ts-expect-error Numeric 1 does not select the key "01".
      get(row, 1);
    }).toBeFunction();
  });
});
