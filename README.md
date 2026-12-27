# US Stock MCP Server — SEC filings, financials, valuation and ETF fees

A free hosted MCP server that gives Claude, ChatGPT and Cursor US stock data from SEC EDGAR: financial statements, segment revenue, valuation, a stock screener, dividends, and expense ratios for about 5,800 ETFs. One URL, no API key, no login.

```
https://mcp.finquest.space/public/us/mcp
```

## What growth is a stock's price already assuming?

One command, any US stock, no API key:

```
npx github:finquest-kr/us-stock-mcp NVDA AAPL MSFT GOOGL TSLA PLTR
```

![Terminal output for NVDA, AAPL, MSFT, GOOGL, TSLA and PLTR: market cap, free cash flow, and the yearly growth each price assumes](docs/demo.gif)

Closing prices of December 18, 2026. "Priced in (FCF)" is how fast free cash flow has to grow every year for ten years to justify today's market cap, at a 10% required return and 3% growth after that.

[한국어](README.ko.md)

## Reading the table

| | Market cap | FCF, last 4 quarters | Priced in (FCF) | Revenue growth, last 3 years |
|---|---:|---:|---:|---:|
| NVDA | $3.39T | $148.7B | **8.9% a year** | 100.0% a year |
| AAPL | $4.91T | $136.1B | **15.1% a year** | 7.7% a year |
| MSFT | $3.36T | $59.9B | **21.1% a year** | 16.1% a year |
| GOOGL | $3.45T | $19.8B | **37.2% a year** | 12.5% a year |
| TSLA | $1.55T | $3.3B | **52.3% a year** | 5.2% a year |
| PLTR | $492.2B | $4.1B | **31.9% a year** | 32.9% a year |

Alphabet looks extreme because it is spending: $160B of capex in four quarters left $19.8B of free cash flow. On net income, the same price needs only 2.9% a year. The command prints both columns, and a wide gap between them is usually the first thing worth looking into.

The required return matters as much as the company. Nvidia needs 4.3% a year at an 8% return and 12.9% at 12%. Change it with `--rate`:

```
npx github:finquest-kr/us-stock-mcp NVDA --rate 12
```

`--terminal` and `--years` change the other two assumptions, and `--json` gives machine-readable output. Needs Node 20 or newer.

## Ask Claude instead

The Claude Code plugin adds the data server and a skill that runs this calculation, then checks which business segment the growth would have to come from.

```
/plugin marketplace add finquest-kr/us-stock-mcp
/plugin install us-stock@finquest
```

Then ask "what's priced into Tesla?"

## Use the data in any MCP client

```
https://mcp.finquest.space/public/us/mcp
```

A hosted MCP server over Streamable HTTP, free, with no login. In Claude or ChatGPT, add it as a custom connector. For Cursor and others, copy [`examples/mcp.json`](examples/mcp.json). In Claude Code without the plugin:

```
claude mcp add --transport http finquest-us https://mcp.finquest.space/public/us/mcp
```

It has 12 tools, listed with their inputs in [`docs/tools.md`](docs/tools.md):

- **Financial statements** as reported in 10-K and 10-Q filings (20-F and 6-K for foreign issuers), annual and standalone quarters
- **Revenue by segment, product and region, and major customers**, from the XBRL tables in each filing, next to a year earlier
- **Valuation**: P/E, P/B, P/S, EV/EBITDA, and where today sits in the multi-year range
- **Side-by-side comparison** of 2 to 12 stocks
- **Daily closing prices since 2010**, split-adjusted returns, dividends and splits
- **ETF expense ratios** from prospectuses, cheapest first, plus net assets and holdings from SEC N-PORT
- **Stock screener and rankings** by valuation, growth, dividend yield or buybacks, and sector comparison
- **SEC filing list** with links to the original documents

Tool results are written in Korean. Your assistant answers in whatever language you ask in, and the command above prints English.

Counted on December 22, 2026: revenue for 4,837 companies, prices for 5,515 stocks and 5,747 ETFs, holdings for about 450 ETFs.

## Where it gives no answer

- Companies that report in another currency, such as TSMC. Nothing is converted.
- Free cash flow for banks and insurers. Use the earnings column.
- Negative free cash flow or earnings. There is no growth rate that fixes a negative base.
- Companies with a gap in their last four quarters. Of 40 large companies tried, 35 gave a result.

Free cash flow is operating cash flow minus capex, so stock-based pay is not deducted. Net cash and debt are not adjusted for.

Not in the data: intraday quotes, analyst estimates, insider trades, 13F holdings. Prices are daily closes, not an official exchange feed.

## This repository

The command, the skill, connection examples and tool docs, under the [MIT license](LICENSE). The data server is hosted and its code is not here. Found a wrong number? Open an [issue](../../issues) with the ticker. For Korean stocks, see [korea-stock-mcp](https://github.com/finquest-kr/korea-stock-mcp).

Contact: master@finquest.space
