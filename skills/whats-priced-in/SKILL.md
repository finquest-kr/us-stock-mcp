---
name: whats-priced-in
description: Works out what growth a US stock's price already assumes (reverse DCF on SEC filings) and compares it with what the business has actually done. Use when someone asks whether a US stock is expensive or cheap, what is priced in, what the market expects, or wants several US stocks compared on valuation. Also for Korean requests such as "이 주가에 뭐가 반영돼 있어?", "테슬라 비싸?", "엔비디아 고평가야?".
argument-hint: "[ticker ...]"
---

# What's priced in

Answer in the user's language. The question is never "is it a buy", it is "what would have to happen for this price to make sense, and has the company done that before".

## 1. Run the numbers

`scripts/priced-in.mjs` is in this skill's folder and needs only Node 20 or newer:

```
node <this skill's folder>/scripts/priced-in.mjs NVDA AAPL --json
```

`--rate` (required return, default 10), `--terminal` (growth after the forecast, default 3) and `--years` (default 10) change the assumptions. Run it again at `--rate 8` and `--rate 12`: the answer moves a lot with the required return, and the reader should see by how much.

If a figure is null, `notes` says why. Pass the reason on. Do not fill the gap from memory.

## 2. Find out what the growth would have to come from

With the `finquest-us` MCP tools:

- `financials` with `freq=both`: revenue, operating margin and free cash flow by year and quarter. Separate one-off gains from operating profit. Net income above operating profit usually means investment gains.
- `breakdown`: revenue by segment, product and region next to a year earlier. Say which segment carries the growth.
- `valuation`: where P/E and P/B sit in their own five-year range.

When free cash flow and earnings give very different answers, that gap is the story. Look at capex first.

## 3. Write it up

Keep it under a page:

1. One sentence with the number: "At $X, the price needs free cash flow to grow N% a year for ten years."
2. A small table: priced-in growth at 8, 10 and 12% required return, next to actual growth over the last three years and the latest quarter.
3. Where that growth would come from, by segment, with figures.
4. The strongest argument that the price is too high, and the strongest that it is too low.
5. What to watch next, with dates if the filings give them.

Give the closing-price date and cite SEC filings for company figures. Mark your own reading as such.
