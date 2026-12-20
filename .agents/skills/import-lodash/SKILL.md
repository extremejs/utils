---
name: import-lodash
description: Plan a Lodash category for @extremejs/utils, turn agreed API decisions into a spec and family tickets, or port and verify a method, alias or group of methods.
---

# Import Lodash capabilities

Use one design session and one spec per category. Group related methods into tickets that can each ship independently.

| Request | Scope |
| --- | --- |
| `$grilling $import-lodash Array` | Research the category and resolve open decisions together. |
| `$import-lodash String` | Propose a category plan. Wait for implementation instructions. |
| `$import-lodash take` or `$import-lodash difference, differenceBy, differenceWith` | Port the named capabilities or verify existing mappings. |
| `$implement #<ticket>` referencing this skill | Read the parent spec and implement only that ticket. |

Follow the requested stage even when given a single method. During research and grilling, leave code, inventory and tickets unchanged. Publish a spec or tickets only when requested.

## Discover the scope

1. Read the exact `devDependencies.lodash` pin in [package.json](../../../package.json). Use the matching tagged API and test links in the [inventory](../../../LODASH_COMPATIBILITY.md). Keep pin and references together on upgrades.
2. Use the tagged `doc/README.md` for category membership and canonical names. Search the **whole** inventory by capability. Array and Collection share a section, and Util entries span several sections. Count each alias with its canonical method. Check [public exports](../../../src/index.ts), JSDoc and specs. Lodash `first` aliases `head`, which maps to ExtremeJS [first](../../../src/first.ts). ExtremeJS [head](../../../src/head.ts) maps to Lodash `initial`.
3. Group **Missing** methods and specific **Partial** gaps by shared behavior. Use **Covered** entries as precedents. Keep **Deferred** sequences and wrappers separate and leave `lodash/fp` out of scope. Account for each in-scope method once, including explicit exclusions.
4. Review relevant tagged `test/test.js` scenarios, including shared suites parameterized by method name. Use the tagged API examples when there is no dedicated suite.

When porting or checking an explicitly named **Covered** method, run the focused specs and inspect the paired workloads or recorded exceptions. For example, `$import-lodash first` leads to `pnpm test src/first.spec.ts` and [the comparison with Lodash head](../../../src/first.bench.ts). Report the mapping and differences, then continue with any other requested methods.

## Resolve shared decisions once

Read [reusable conventions](references/conventions.md), the approved spec if present, and the closest family's public signatures, examples and tests. Classify decisions before asking questions.

- **Established rule or directly applicable precedent** — reuse it within its documented scope. Briefly summarize inherited decisions with evidence. Skip confirmation questions for settled choices.
- **New public contract choice, conflicting evidence or proposed change to an existing API** — ask once for all affected methods. Show a concrete call, expected outcomes, the precedent and a recommendation. Apply the answer to every affected ticket.
- **Implementation detail** — decide locally. Record suspected bugs separately for follow-up and keep accidental behavior out of the contract.

For example, derive `take` and `takeRight` counts and copy behavior from `drop` and `dropRight`. Numeric aggregate callbacks alone cannot settle predicate arguments for `findIndex` and `takeWhile`.

## Hand off between stages

- **Grilling** — start with the scope and inherited decisions. Group independent open questions into rounds across families. Wait for answers before asking dependent questions. Finish with a short summary for confirmation.
- **Spec** — with `$to-spec`, capture one category's method groups, inherited rules, approved decisions with examples, exceptions, exclusions and shared verification criteria. Identify the public utility calls as the test boundary. Keep unresolved choices visible.
- **Tickets** — with `$to-tickets`, group methods that share a contract and can be reviewed together. Split large families as needed. Include the parent spec, the `$import-lodash` instruction, methods, applicable decisions, exceptions, real dependencies and end-to-end acceptance criteria in each ticket. Check that the tickets cover the agreed scope exactly once.
- **Implementation** — apply the spec and ticket decisions without reopening them. Raise newly discovered conflicts before changing the contract. When an approved decision applies across categories, update the [conventions](references/conventions.md) with its scope, rationale and source in the implementing change. Keep one-off decisions in the spec and inventory.

## Port and document

- In the inventory's family section link to source line ranges, identify adaptations and explain each exclusion. Group cases that share a reason. See the [sumBy decisions](../../../LODASH_COMPATIBILITY.md#_sumby).
- In a colocated `src/<name>.spec.ts`, exercise each public variant through `@extremejs/utils` and the real `lodash` package under `describe("lodash compatibility", …)`. Start with a failing scenario and implement one behavior at a time. Assert a known result for both calls, or both explicit outcomes for intentional differences. Check identity, mutation, errors and callback arguments when observable. Keep local-only behavior and type assertions in ordinary tests. See [sumBy](../../../src/sum-by.spec.ts) and [fill](../../../src/fill.spec.ts).
- Use a named export in `src/<kebab-case>.ts` and re-export it via `src/index.ts` with a `.js` specifier. Keep Lodash a dev dependency. Document each public signature for TypeDoc with its group, constraints, defaults, return value, effects, errors and example. Link the pinned Lodash method with `@see`, show the corresponding call and explain consequential differences.
- Update the same inventory entry, removing stale backlog mentions. Group aliases, map all relevant variants and give migration guidance. **Covered** allows deliberate differences. Use **Partial** only when a specific intended capability remains and name it.

## Compare and verify

For each fair comparison, colocate a `*.bench.ts` file like [sum-by.bench.ts](../../../src/sum-by.bench.ts). Import the public functions from `@extremejs/utils` and `lodash`. Use [`benchmark(context, expected, workload)`](../../../test/benchmark.ts) from `#test` with an independent expected result, ExtremeJS first and a named Lodash alternative. Vary sizes where work scales. Give mutating calls [equivalent fresh inputs](../../../src/fill.bench.ts) on every run. Label and time any [extra work to obtain the same result](../../../src/max-by.bench.ts). If no fair pair exists, explain why in the inventory as for [identity and noop](../../../LODASH_COMPATIBILITY.md#benchmark-exceptions).

Run from the repository root. In a fresh checkout, use the Node version in [.node-version](../../../.node-version) and run `pnpm install --frozen-lockfile`. Substitute the affected files for the pilot below. Repeat focused tests and fair benchmarks per variant, then run the full checks once per ticket.

```sh
pnpm test src/sum-by.spec.ts
pnpm typecheck
pnpm bench src/sum-by.bench.ts
pnpm lint:typecheck
pnpm test
pnpm test:coverage
pnpm document
```

Inspect the generated docs and review the mapping, scenario decisions, results and workloads together. Keep the existing coverage threshold. Run `pnpm bench` on demand for a full comparison. Keep timings out of CI and version control.
