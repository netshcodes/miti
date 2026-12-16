# @netsh/miti engineering guide

`@netsh/miti` is a standalone, MIT-licensed TypeScript library for Bikram Sambat (BS) and Gregorian (AD) date conversion and Nepal Standard Time (NST) utilities.

## Architecture invariants

- **Zero runtime dependencies.** Keep `dependencies` absent from `package.json`. Do not import Node modules (`fs`, `path`), DOM globals (`window`), or React Native APIs in `src/`.
- **Timezone-safe math.** Anchor conversions in `src/month-table.ts` (`2000-01-01 BS` equals `1943-04-14 AD`). Compute day offsets using UTC day numbers (`Date.UTC(year, month - 1, day) / 86_400_000`). Do not add `86_400_000` milliseconds to local `Date` timestamps.
- **Hoisted NST formatters.** Keep `Intl.DateTimeFormat` instances for `Asia/Kathmandu` at module scope in `src/nst.ts`.
- **Constructive TypeScript.** Maintain `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, and `isolatedDeclarations` in `tsconfig.json`. Annotate all exported symbols explicitly. Do not use `any` or unchecked `as` casts.
- **Strict scope boundary.** Ship only BS/AD conversion, month lengths, NST helpers, and Devanagari digits. Keep Tithi, Panchang, and holiday datasets out of this package.
- **Official calendar overrides.** Update `OFFICIAL_OVERRIDES` in `scripts/sync-month-table.mjs` when Nepal Panchanga Nirnayak Samiti publishes new yearly month lengths, then regenerate `src/month-table.ts` and run `pnpm verify`.

## Repository layout

```text
miti/
├── .githooks/commit-msg
├── .github/workflows/
├── scripts/
│   └── sync-month-table.mjs
├── src/
│   ├── index.ts
│   ├── types.ts
│   ├── month-table.ts
│   ├── converter.ts
│   ├── nst.ts
│   └── __tests__/
│       ├── converter.test.ts
│       ├── nst.test.ts
│       └── boundaries.test.ts
├── AGENTS.md
├── LICENSE
├── README.md
├── package.json
└── tsconfig.json
```
