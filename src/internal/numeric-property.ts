import { type CalculatedPathT, type CalculatedPropertyT, type ValueAtT } from "../get.js";
import { property } from "../property.js";
import { type PathT, type PropertyT } from "../to-path.js";

type NumericScoreT<Score> = unknown extends Score
  ? never
  : [Score] extends [number | null | undefined] ? NonNullable<Score> : never;

type SegmentT<Key> = Key extends number
  ? Key | `${ Key }`
  : Key extends `${ infer Index extends number }`
    ? `${ Index }` extends Key ? Key | Index : Key
    : Extract<Key, PropertyKey>;

type SegmentPathT<Path extends unknown[]> = { readonly [Index in keyof Path]: SegmentT<Path[Index]>; };

// With an explicit row type a string index signature widens numeric strings
// to string. Keep integer strings since a decimal point separates components.
type DefaultKeyT<Key> = string extends Key ? Exclude<Key, string> | `${ bigint }` : Key;

export type DefaultPropertyT<Value, Path extends unknown[] = CalculatedPathT<Value>>
  = DefaultKeyT<CalculatedPropertyT<Path>> | SegmentPathT<Path>;

export type NumericPropertyT<Value, Property extends PropertyT> = Property extends PropertyT
  ? NumericScoreT<ValueAtT<Value, PathT<Property>>> extends never ? never : Property
  : never;

export function numericProperty<Fallback extends number | undefined>(
  path: PropertyT,
  fallback: Fallback,
): (value: unknown) => number | Fallback {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- Public selectors require a numeric path.
  return property(path, fallback) as (value: unknown) => number | Fallback;
}
