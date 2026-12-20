# Reusable ExtremeJS conventions

Apply a precedent when the new call has the same purpose and input contract. Check the linked evidence and any narrower exception in the approved spec. Keep this reference limited to established behavior and approved decisions that future categories can reuse.

| Applies to | Decision and evidence |
| --- | --- |
| Public names | Map by behavior. Preserve existing exports when Lodash uses a name differently. For example, [lowerCase](../../../../src/lower-case.ts) corresponds to Lodash `toLower`. A new word formatter needs a distinct name. |
| Typed inputs | Follow [caller validation](../../../../README.md#notes). Document preconditions and defaults. Exclude unsupported coercions with a reason. Predicates such as [isIndex](../../../../src/is-index.ts) intentionally inspect unknown values. |
| Count-based slicing | [drop](../../../../src/drop.ts) and [dropRight](../../../../src/drop-right.ts) default to one and require a nonnegative integer. Preserve holes and element types in shallow copies. String inputs yield strings sliced by UTF-16 code unit. [chunk](../../../../src/chunk.ts) needs a positive size. |
| Mutation and identity | Distinguish copying from in-place operations. [fill](../../../../src/fill.ts) returns the same array even when empty. Check each mutator's return contract separately. |
| Property selectors | Follow [get](../../../../src/get.ts) and [iteratee](../../../../src/iteratee.ts). Dotted strings traverse nested properties. Segment arrays express paths, including literal keys. Use explicit functions for matching. Reads allow inheritance and nullish fallbacks. [hasOwn](../../../../src/has-own.ts) checks ownership at every segment. |
| Numeric aggregates | [sumBy](../../../../src/sum-by.ts), [sumByFn](../../../../src/sum-by-fn.ts) and [sumByProperty](../../../../src/sum-by-property.ts) illustrate numeric paths and unary numeric callbacks that skip holes. Decide callback arguments, result types and variants separately for other families. |
| Value equality | [eq](../../../../src/eq.ts) uses SameValueZero. `NaN` equals itself, signed zeros compare equal and objects compare by reference. Custom comparators and deep matching need their own contracts. |
| Text boundaries | [split](../../../../src/split.ts) uses Unicode symbols for empty or omitted separators. [camelCase](../../../../src/camel-case.ts) uses Unicode words. [first](../../../../src/first.ts) reads one UTF-16 code unit. Choose the unit according to the operation. |
