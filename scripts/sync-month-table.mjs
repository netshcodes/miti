import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const PYPI_URL = "https://pypi.org/pypi/nepali-datetime/1.0.8.5/json";
const MIN_YEAR = 1975;
const MAX_YEAR = 2090;

// Explicit overrides verified against official Nepal Panchanga Nirnayak Samiti calendars.
const OFFICIAL_OVERRIDES = {
  2083: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
};

async function fetchCsvFromPypi() {
  const metaRes = await fetch(PYPI_URL);
  if (!metaRes.ok) {
    throw new Error(`Failed to fetch PyPI metadata: HTTP ${metaRes.status}`);
  }
  const meta = await metaRes.json();
  const wheel = meta.urls.find((file) => file.filename.endsWith(".whl"));
  if (!wheel) {
    throw new Error("Could not locate wheel file in PyPI metadata.");
  }

  const wheelRes = await fetch(wheel.url);
  if (!wheelRes.ok) {
    throw new Error(`Failed to download wheel: HTTP ${wheelRes.status}`);
  }
  const buffer = Buffer.from(await wheelRes.arrayBuffer());

  const tempDir = mkdtempSync(join(tmpdir(), "miti-bs-table-"));
  const wheelPath = join(tempDir, wheel.filename);
  try {
    writeFileSync(wheelPath, buffer);
    return execFileSync(
      "unzip",
      ["-p", wheelPath, "nepali_datetime/data/calendar_bs.csv"],
      { encoding: "utf8" },
    );
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
}

function parseCsv(csvText) {
  const rows = new Map();
  for (const rawLine of csvText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const cells = line.split(",").map((cell) => cell.trim());
    const year = Number(cells[0]);
    if (!Number.isInteger(year) || year < MIN_YEAR || year > MAX_YEAR) {
      continue;
    }
    const months = cells.slice(1, 13).map(Number);
    if (months.length !== 12) {
      throw new Error(`Year ${year} does not have 12 month entries.`);
    }
    rows.set(year, months);
  }
  return rows;
}

function validateAndFormat(rows) {
  const lines = [];

  for (let year = MIN_YEAR; year <= MAX_YEAR; year += 1) {
    const baseRow = rows.get(year);
    if (!baseRow) {
      throw new Error(`Missing BS year ${year} in source CSV.`);
    }
    const finalRow = OFFICIAL_OVERRIDES[year] ?? baseRow;

    if (
      OFFICIAL_OVERRIDES[year] &&
      OFFICIAL_OVERRIDES[year].join(",") !== baseRow.join(",")
    ) {
      console.log(
        `Applied official override for ${year} BS: [${baseRow.join(", ")}] -> [${finalRow.join(", ")}]`,
      );
    }

    let totalDays = 0;
    for (const days of finalRow) {
      if (!Number.isInteger(days) || days < 29 || days > 32) {
        throw new Error(`Invalid month length ${days} in year ${year}.`);
      }
      totalDays += days;
    }
    if (totalDays !== 365 && totalDays !== 366) {
      throw new Error(
        `Year ${year} sums to ${totalDays} days (expected 365 or 366).`,
      );
    }

    lines.push(`\t${year}: [${finalRow.join(", ")}],`);
  }

  return `import type { AdDate, BsYearRow } from "./types.js";

export interface CalendarAnchor {
\treadonly bsYear: number;
\treadonly adDate: AdDate;
}

export const BS_CALENDAR_ANCHOR: CalendarAnchor = {
\tbsYear: 2000,
\tadDate: { year: 1943, month: 4, day: 14 },
};

// Baseline 1975 BS to 2090 BS month lengths (generated via scripts/sync-month-table.mjs).
// Years 2085 BS to 2090 BS are provisional until published by Nepal Panchanga Nirnayak Samiti.
export const BS_MONTH_TABLE: Readonly<Record<number, BsYearRow>> = {
${lines.join("\n")}
};
`;
}

const csvText = await fetchCsvFromPypi();
const rows = parseCsv(csvText);
const output = validateAndFormat(rows);
writeFileSync("src/month-table.ts", output, "utf8");
console.log(`Generated src/month-table.ts (${MIN_YEAR} BS to ${MAX_YEAR} BS).`);
