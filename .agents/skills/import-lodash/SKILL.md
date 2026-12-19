---
name: import-lodash
description: Port one named Lodash method or alias to @extremejs/utils, or check an existing port against the pinned Lodash release.
---

# Import one Lodash method

Start with a name, for example `$import-lodash take`. Run commands from the repository root. In a fresh checkout, use the Node version in [.node-version](../../../.node-version) and run `pnpm install --frozen-lockfile`.

## Find the capability

1. Read `devDependencies.lodash` in [package.json](../../../package.json). Use that exact main package for comparisons and the matching Git tag for [the API reference and upstream tests](../../../LODASH_COMPATIBILITY.md). Follow the links at the top of the inventory. Keep the pin and references together on upgrades.
2. Resolve aliases in the tagged `doc/README.md`. Find the canonical entry in the inventory and check [public exports](../../../src/index.ts), JSDoc and specs by behavior. For example, Lodash `first` aliases `head`, which maps to ExtremeJS [first](../../../src/first.ts). ExtremeJS [head](../../../src/head.ts) maps to Lodash `initial`.
3. For **Missing**, implement the named capability. For **Partial**, target the recorded gap. Keep **Deferred** sequence and wrapper APIs separate and leave `lodash/fp` out of scope.

For **Covered**, check the documented calls against the tagged scenarios, run the focused specs and inspect the paired workloads or recorded exceptions. If the mapping holds and no changes are needed, report the local calls and differences and stop. For example, `$import-lodash first` leads to `pnpm test src/first.spec.ts` and [the comparison with Lodash head](../../../src/first.bench.ts).

## Choose the local contract

Use the closest family as precedent for naming, input types, defaults, result inference and observable effects. Follow the [README notes](../../../README.md#notes) on caller validation. For example, [drop](../../../src/drop.ts) expects a nonnegative integer count. For numeric selectors, compare [sumBy](../../../src/sum-by.ts), [sumByFn](../../../src/sum-by-fn.ts) and [sumByProperty](../../../src/sum-by-property.ts) before choosing which call forms fit.

Proceed when local examples settle the choice. Ask the maintainer about changes to existing public types or behavior, conflicting precedents or a new convention. Group open decisions by family with example calls and proposed outcomes. Record suspected bugs separately for follow-up. Keep accidental or unsupported behavior out of the contract.

## Port and document

- Search the tagged `test/test.js` for the method, aliases and shared suites, including cases parameterized by method name. Use the tagged API examples when there is no dedicated suite. In the inventory's family section link to source line ranges, identify adaptations and explain each exclusion. Group cases that share a reason. See the [sumBy decisions](../../../LODASH_COMPATIBILITY.md#_sumby).
- In a colocated `src/<name>.spec.ts`, exercise each public variant through `@extremejs/utils` and the real `lodash` package under `describe("lodash compatibility", …)`. Start with a failing scenario and implement one behavior at a time. Assert a known result for both calls, or both explicit outcomes for intentional differences. Check identity, mutation, errors and callback arguments when observable. Keep local-only behavior and type assertions in ordinary tests. See [sumBy](../../../src/sum-by.spec.ts) and [fill](../../../src/fill.spec.ts).
- Use a named export in `src/<kebab-case>.ts` and re-export it via `src/index.ts` with a `.js` specifier. Keep Lodash a dev dependency. Document each public signature for TypeDoc with its group, constraints, defaults, return value, effects, errors and example. Link the pinned Lodash method with `@see`, show the corresponding call and explain consequential differences.
- Update the same inventory entry, removing stale backlog mentions. Group aliases, map all relevant variants and give migration guidance. **Covered** allows deliberate differences. Use **Partial** only when a specific intended capability remains and name it.

## Compare and verify

For each fair comparison, colocate a `*.bench.ts` file like [sum-by.bench.ts](../../../src/sum-by.bench.ts). Import the public functions from `@extremejs/utils` and `lodash`. Use [`benchmark(context, expected, workload)`](../../../test/benchmark.ts) from `#test` with an independent expected result, ExtremeJS first and a named Lodash alternative. Vary sizes where work scales. Give mutating calls [equivalent fresh inputs](../../../src/fill.bench.ts) on every run. Label and time any [extra work to obtain the same result](../../../src/max-by.bench.ts). If no fair pair exists, explain why in the inventory as for [identity and noop](../../../LODASH_COMPATIBILITY.md#benchmark-exceptions).

Substitute the affected files for the pilot below. Repeat focused commands for each variant with a spec or benchmark. Skip the benchmark command for a documented exception.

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
