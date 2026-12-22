import assert from "node:assert/strict";
import { test } from "node:test";
import {
  impliedGrowth, lastFourQuarters, parseArgs, parseMoney, parseTable, presentValue, readCompany, render, summarize,
} from "../skills/whats-priced-in/scripts/priced-in.mjs";

const A = { rate: 0.1, terminal: 0.03, years: 10 };

test("money cells", () => {
  assert.equal(parseMoney("3조 3,893억 달러"), 3.3893e12);
  assert.equal(parseMoney("-25.4억 달러‡"), -2.54e9);
  assert.equal(parseMoney("27.5억 달러‡※"), 2.75e9);
  assert.equal(parseMoney("9.76억 달러(유형만)"), 9.76e8);
  assert.equal(parseMoney("5,230만 달러"), 5.23e7);
  for (const cell of ["기록 없음", "보류", "빈칸", "", "120억 대만달러", "12.7배"]) assert.equal(parseMoney(cell), null, cell);
});

test("constant growth matches the Gordon formula", () => {
  const value = presentValue(100, 0.03, A);
  assert.ok(Math.abs(value - (100 * 1.03) / 0.07) < 1e-6);
});

test("implied growth inverts present value", () => {
  for (const g of [-0.2, 0, 0.089, 0.5]) assert.ok(Math.abs(impliedGrowth(presentValue(50, g, A), 50, A) - g) < 1e-9);
  assert.equal(impliedGrowth(1e12, -5, A), null);
  assert.equal(impliedGrowth(1e12, null, A), null);
});

const table = (columns, cells) =>
  parseTable(`분기 재무\n| 항목 | ${columns.join(" | ")} |\n| --- |\n| FCF(영업CF)† | ${cells.join(" | ")} |\n`, "분기 재무");

test("four quarters must be present and consecutive", () => {
  const four = ["1억 달러", "2억 달러", "3억 달러", "4억 달러"];
  assert.equal(lastFourQuarters(table(["2026.01", "2026.04", "2026.07", "2026.10"], four), "FCF"), 1e9);
  assert.equal(lastFourQuarters(table(["2025Q4", "2026Q1", "2026Q2", "2026Q3"], four), "FCF"), 1e9);
  assert.equal(lastFourQuarters(table(["2025.07", "2026.01", "2026.04", "2026.07"], four), "FCF"), null);
  assert.equal(lastFourQuarters(table(["2026.01", "2026.04", "2026.07", "2026.10"], ["1억 달러", "보류", "3억 달러", "4억 달러"]), "FCF"), null);
});

const valuation = (extra = "") => `# ACME CORP (US:ACME · NYSE) 밸류에이션 · 원장 (2026-12-18 종가 · 재무 2026-09-30까지)

| 지표 | 값 | 빈칸 사유 |
| --- | ---: | --- |
| 시가총액 | 1,000억 달러 |  |
${extra}`;
const income = `# 연간 재무
| 항목 | FY2022 | FY2023 | FY2024 | FY2025 |
| --- | ---: | ---: | ---: | ---: |
| 매출액 | 100억 달러 | 120억 달러 | 150억 달러 | 200억 달러 |

# 분기 재무
| 항목 | 2025Q4 | 2026Q1 | 2026Q2 | 2026Q3 |
| --- | ---: | ---: | ---: | ---: |
| 지배주주 순이익 | 10억 달러 | 10억 달러 | 10억 달러 | 10억 달러 |`;
const cashFlow = (last = "2026Q3") => `# 분기 재무
| 항목 | 2025Q4 | 2026Q1 | 2026Q2 | ${last} |
| --- | ---: | ---: | ---: | ---: |
| FCF(영업CF − 설비투자 합계)† | 8억 달러 | 8억 달러 | 8억 달러 | 8억 달러 |`;

test("reads a company", () => {
  const c = readCompany(valuation(), income, cashFlow());
  assert.equal(c.ticker, "ACME");
  assert.equal(c.marketCap, 1e11);
  assert.equal(c.netIncome, 4e9);
  assert.equal(c.freeCashFlow, 3.2e9);
  assert.ok(Math.abs(c.revenueGrowth.rate - (2 ** (1 / 3) - 1)) < 1e-12);
  assert.equal(readCompany("종목을 찾지 못했습니다", income, cashFlow()), null);
});

test("cash flow from an older quarter is not mixed with newer earnings", () => {
  assert.equal(readCompany(valuation(), income, cashFlow("2026Q4")).freeCashFlow, null);
});

test("no number for foreign-currency filers, earnings only for financials", () => {
  const foreign = summarize(readCompany(valuation("| PBR | 빈칸 | 통화가 다름(시세 USD, 재무 TWD) — 환산하지 않음 |"), income, cashFlow()), A);
  assert.equal(foreign.impliedGrowthOnFreeCashFlow, null);
  assert.equal(foreign.impliedGrowthOnEarnings, null);
  assert.match(render([foreign], A), /reports in TWD/);
  const bank = summarize(readCompany(valuation("| PSR | 빈칸 | 해당 없음(금융업 — 매출과 다른 개념) |"), income, cashFlow()), A);
  assert.equal(bank.impliedGrowthOnFreeCashFlow, null);
  assert.ok(bank.impliedGrowthOnEarnings > 0);
});

test("arguments", () => {
  assert.deepEqual(parseArgs(["nvda", "--rate", "8"]).tickers, ["NVDA"]);
  assert.throws(() => parseArgs(["NVDA", "--rate", "3"]));
  assert.throws(() => parseArgs(["NVDA", "--nope"]));
});
