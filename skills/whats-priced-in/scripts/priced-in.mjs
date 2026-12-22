#!/usr/bin/env node
// What growth is today's share price already assuming? (reverse DCF)
// Data: FinQuest US Stock MCP (SEC filings + daily closes). No API key, no dependencies.
import { pathToFileURL } from "node:url";
import { realpathSync } from "node:fs";

const ENDPOINT = process.env.FINQUEST_US_MCP ?? "https://mcp.finquest.space/public/us/mcp";

// ---------- model ----------

/** Value today of a cash flow that grows at g for n years, then at gt forever. */
export function presentValue(base, g, { rate, terminal, years }) {
  let pv = 0;
  let cash = base;
  for (let t = 1; t <= years; t++) {
    cash *= 1 + g;
    pv += cash / (1 + rate) ** t;
  }
  return pv + (cash * (1 + terminal)) / (rate - terminal) / (1 + rate) ** years;
}

/** The yearly growth that makes presentValue equal to the market cap. null if there is no answer. */
export function impliedGrowth(marketCap, base, assumptions) {
  if (!(marketCap > 0) || !(base > 0)) return null;
  let lo = -0.9;
  let hi = 3;
  if (presentValue(base, lo, assumptions) > marketCap || presentValue(base, hi, assumptions) < marketCap) return null;
  for (let i = 0; i < 100; i++) {
    const mid = (lo + hi) / 2;
    if (presentValue(base, mid, assumptions) < marketCap) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

// ---------- reading the server's Korean tables ----------

const UNITS = { 조: 1e12, 억: 1e8, 만: 1e4 };

/** "3조 3,893억 달러" -> 3.3893e12, "-25.4억 달러‡" -> -2.54e9, "기록 없음" -> null */
export function parseMoney(cell) {
  const text = cell.replace(/\(.*?\)/g, "").replace(/[‡†§※,]/g, "").trim();
  if (!/^-?\d[\d.조억만\s]*달러$/.test(text)) return null;
  const body = text.replace(/^-/, "").replace(/달러$/, "");
  let sum = 0;
  for (const [, n, unit] of body.matchAll(/(\d+(?:\.\d+)?)\s*([조억만])?/g)) sum += Number(n) * (UNITS[unit] ?? 1);
  return text.startsWith("-") ? -sum : sum;
}

/** First markdown table after `heading`, as { columns, rows: Map(label -> cells) }. */
export function parseTable(text, heading) {
  const start = text.indexOf(heading);
  if (start < 0) return null;
  const lines = text.slice(start).split("\n");
  const first = lines.findIndex((l) => l.startsWith("|"));
  if (first < 0) return null;
  const split = (l) => l.split("|").slice(1, -1).map((c) => c.trim());
  const rows = new Map();
  for (const line of lines.slice(first + 2)) {
    if (!line.startsWith("|")) break;
    const [label, ...cells] = split(line);
    rows.set(label.replace(/[†‡§]/g, ""), cells);
  }
  return { columns: split(lines[first]).slice(1), rows };
}

const row = (table, prefix) => [...(table?.rows ?? [])].find(([label]) => label.startsWith(prefix))?.[1];

/** "2026.10" and "2026Q3" as a month count, so that quarters can be checked for gaps. */
function monthIndex(column) {
  const [, year, month, quarter] = column.match(/^(\d{4})(?:\.(\d{2})|Q([1-4]))/) ?? [];
  return year ? Number(year) * 12 + (month ? Number(month) : Number(quarter) * 3) : NaN;
}

/** Sum of the latest four quarters. null when one is missing or they are not consecutive. */
export function lastFourQuarters(table, prefix) {
  const cells = row(table, prefix)?.slice(-4).map(parseMoney);
  if (cells?.length !== 4 || cells.includes(null)) return null;
  const months = table.columns.slice(-4).map(monthIndex);
  if (!months.every((m, i) => i === 0 || Math.abs(m - months[i - 1] - 3) <= 1)) return null;
  return cells.reduce((a, b) => a + b, 0);
}

export function readCompany(valuation, income, cashFlow) {
  const head = valuation.match(/^# (.+?) \(US:(\S+)[^)]*\).*?\((\d{4}-\d{2}-\d{2}) 종가/m);
  if (!head) return null;
  const quarterly = parseTable(income, "분기 재무");
  const annual = parseTable(income, "연간 재무");
  const cash = parseTable(cashFlow, "분기 재무");
  const lastQuarter = quarterly?.columns.at(-1) ?? null;
  const revenue = row(annual, "매출액")?.map(parseMoney).filter((v) => v > 0) ?? [];
  const span = Math.min(3, revenue.length - 1);
  return {
    name: head[1],
    ticker: head[2],
    asOf: head[3],
    lastQuarter,
    marketCap: parseMoney(parseTable(valuation, "| 지표")?.rows.get("시가총액")?.[0] ?? ""),
    foreignCurrency: valuation.match(/통화가 다름\(시세 USD, 재무 (\w+)\)/)?.[1] ?? null,
    financial: /금융업/.test(valuation),
    // Cash flow that stops a quarter earlier than the income statement would mix two periods.
    freeCashFlow: cash?.columns.at(-1) === lastQuarter ? lastFourQuarters(cash, "FCF") : null,
    netIncome: lastFourQuarters(quarterly, "지배주주 순이익") ?? lastFourQuarters(quarterly, "당기순이익"),
    revenueGrowth: span >= 1 ? { years: span, rate: (revenue.at(-1) / revenue.at(-1 - span)) ** (1 / span) - 1 } : null,
  };
}

// ---------- MCP over HTTP ----------

export async function connect(endpoint = ENDPOINT) {
  let session;
  let id = 0;
  const send = async (method, params, notify = false) => {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
        ...(session ? { "mcp-session-id": session } : {}),
      },
      body: JSON.stringify({ jsonrpc: "2.0", ...(notify ? {} : { id: ++id }), method, params }),
    });
    session = res.headers.get("mcp-session-id") ?? session;
    const text = await res.text();
    if (notify) return null;
    if (!res.ok) throw new Error(`${endpoint} answered ${res.status}`);
    const message = JSON.parse(text.match(/^data: (.*)$/m)?.[1] ?? text);
    if (message.error) throw new Error(message.error.message);
    return message.result;
  };
  await send("initialize", {
    protocolVersion: "2025-06-18",
    capabilities: {},
    clientInfo: { name: "priced-in", version: "1.0.0" },
  });
  await send("notifications/initialized", {}, true);
  return async (name, args) => {
    const result = await send("tools/call", { name, arguments: args });
    return result.content.map((c) => c.text ?? "").join("\n");
  };
}

export async function lookUp(call, stock) {
  const [valuation, income, cashFlow] = await Promise.all([
    call("valuation", { stock }),
    call("financials", { stock, freq: "both", years: 5 }),
    call("financials", { stock, freq: "Q", statement: "CF", years: 2 }),
  ]);
  return readCompany(valuation, income, cashFlow);
}

// ---------- output ----------

const money = (v) =>
  v === null ? "n/a" : `${v < 0 ? "-" : ""}$${Math.abs(v) >= 1e12 ? `${(Math.abs(v) / 1e12).toFixed(2)}T` : `${(Math.abs(v) / 1e9).toFixed(1)}B`}`;
const percent = (v) => (v === null ? "n/a" : `${(v * 100).toFixed(1)}%`);

export function summarize(company, assumptions) {
  const notes = [];
  let onCash = null;
  let onEarnings = null;
  if (company.foreignCurrency) notes.push(`reports in ${company.foreignCurrency}, price is in USD; not converted`);
  else {
    onCash = company.financial ? null : impliedGrowth(company.marketCap, company.freeCashFlow, assumptions);
    onEarnings = impliedGrowth(company.marketCap, company.netIncome, assumptions);
    if (company.financial) notes.push("financial company: free cash flow does not apply, use the earnings column");
    else if (company.freeCashFlow === null) notes.push("free cash flow: four consecutive quarters not on file");
    else if (company.freeCashFlow <= 0) notes.push(`free cash flow is negative (${money(company.freeCashFlow)})`);
    if (company.netIncome === null) notes.push("net income: four consecutive quarters not on file");
    else if (company.netIncome <= 0) notes.push(`net income is negative (${money(company.netIncome)})`);
  }
  return { ...company, impliedGrowthOnFreeCashFlow: onCash, impliedGrowthOnEarnings: onEarnings, notes };
}

export function render(results, { rate, terminal, years }) {
  const header = ["", "Market cap", "FCF, 4 qtrs", "Priced in (FCF)", "Earnings, 4 qtrs", "Priced in (earnings)", "Revenue growth so far"];
  const body = results.map((r) => [
    r.ticker,
    money(r.marketCap),
    r.financial || r.foreignCurrency ? "n/a" : money(r.freeCashFlow),
    r.impliedGrowthOnFreeCashFlow === null ? "n/a" : `${percent(r.impliedGrowthOnFreeCashFlow)}/yr`,
    r.foreignCurrency ? "n/a" : money(r.netIncome),
    r.impliedGrowthOnEarnings === null ? "n/a" : `${percent(r.impliedGrowthOnEarnings)}/yr`,
    r.revenueGrowth ? `${percent(r.revenueGrowth.rate)}/yr (${r.revenueGrowth.years}y)` : "n/a",
  ]);
  const width = header.map((h, i) => Math.max(h.length, ...body.map((b) => b[i].length)));
  const line = (cells) => cells.map((c, i) => (i ? c.padStart(width[i]) : c.padEnd(width[i]))).join("  ").trimEnd();
  const out = [line(header), line(width.map((w) => "-".repeat(w))), ...body.map(line), ""];
  out.push(`"Priced in" is the yearly growth over the next ${years} years that makes the discounted value equal today's market cap,`);
  out.push(`at a ${percent(rate)} required return and ${percent(terminal)} growth after that.`);
  for (const r of results) for (const n of r.notes) out.push(`${r.ticker}: ${n}`);
  const dates = [...new Set(results.map((r) => r.asOf))].join(", ");
  out.push(`Closing prices ${dates}. Financials from SEC filings, via FinQuest US Stock MCP.`);
  return out.join("\n");
}

const USAGE = `Usage: priced-in TICKER [TICKER ...] [options]

  --rate 10       required return per year, %
  --terminal 3    growth after the forecast period, %
  --years 10      length of the forecast period
  --json          machine-readable output`;

export function parseArgs(argv) {
  const options = { rate: 10, terminal: 3, years: 10, json: false, tickers: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--json") options.json = true;
    else if (["--rate", "--terminal", "--years"].includes(a)) {
      const v = Number(argv[++i]);
      if (!Number.isFinite(v)) throw new Error(`${a} needs a number`);
      options[a.slice(2)] = v;
    } else if (a.startsWith("-")) throw new Error(`Unknown option ${a}`);
    else options.tickers.push(a.toUpperCase());
  }
  if (options.rate <= options.terminal) throw new Error("--rate must be higher than --terminal");
  if (!Number.isInteger(options.years) || options.years < 1 || options.years > 50) throw new Error("--years must be 1 to 50");
  return options;
}

async function main() {
  const argv = process.argv.slice(2);
  if (!argv.length || argv.includes("--help") || argv.includes("-h")) return console.log(USAGE);
  const options = parseArgs(argv);
  if (!options.tickers.length) throw new Error("Give at least one ticker");
  const assumptions = { rate: options.rate / 100, terminal: options.terminal / 100, years: options.years };
  const call = await connect();
  const results = [];
  for (const ticker of options.tickers) {
    const company = await lookUp(call, ticker);
    if (company) results.push(summarize(company, assumptions));
    else {
      console.error(`${ticker}: not found`);
      process.exitCode = 1;
    }
  }
  if (!results.length) return;
  console.log(options.json ? JSON.stringify({ assumptions, results }, null, 2) : render(results, assumptions));
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  main().catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
