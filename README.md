# US Stock MCP Server — FinQuest 미국 주식 MCP

**미국 주식의 재무·사업부 매출·밸류에이션을 SEC 공시 값으로 답하는 MCP 서버.**
API 키·설치·로그인 없이 주소 하나로 Claude·ChatGPT·Claude Code·Cursor 에 연결합니다.

A hosted MCP server for US stocks and ETFs: SEC filings, financial statements, segment revenue, valuation, dividends, daily prices and ETF holdings. No API key, no install, one URL.

```
https://mcp.finquest.space/public/us/mcp
```

공식 MCP 레지스트리 `space.finquest/us-stock-mcp` · [한국 주식판](https://github.com/finquest-kr/korea-stock-mcp) · [웹 서비스](https://finquest.space/)

English is [at the bottom](#english).

## 무엇을 볼 수 있나

- **재무제표** — 10-K·10-Q(외국 회사는 20-F·6-K)에 회사가 낸 매출·이익·EPS·자산·현금흐름. 연간과 3개월 단독 분기로 봅니다.
- **사업 구성** — 부문·제품·지역별 매출과 주요 고객 비중을 공시 XBRL 표 그대로, 1년 전 같은 기간과 나란히.
- **밸류에이션** — PER·PBR·PSR·EV/EBITDA 와 최근 몇 년 PER·PBR 범위에서 지금이 어디쯤인지. 계산할 수 없는 값은 비워 두고 까닭을 적습니다.
- **주가·배당·분할** — 2010년 이후 일별 종가, 분할을 맞춘 수익률, 배당락일과 주당 금액.
- **ETF** — 순자산과 보유 종목(SEC N-PORT).
- **공시 목록** — 접수일·양식·정정 여부와 SEC 원문 링크.

2026년 12월 22일에 센 수록 범위: 매출이 있는 회사 4,837곳, 시세가 있는 주식 5,515개·ETF 5,747개, 보유 종목까지 있는 ETF 약 450개.

## 연결

| 클라이언트 | 방법 |
|---|---|
| Claude (웹·데스크톱·모바일) | 설정 → 커넥터 → 사용자 지정 커넥터 추가 → 위 주소 |
| ChatGPT (Plus 이상) | 설정 → 앱·커넥터 → 고급 → 개발자 모드 → 커넥터 만들기 → 위 주소, 인증 "없음" |
| Claude Code | `claude mcp add --transport http finquest-us https://mcp.finquest.space/public/us/mcp` |
| Cursor·기타 | [`examples/mcp.json`](examples/mcp.json) 내용을 설정 파일에 넣기 |

전송 방식은 Streamable HTTP, 인증은 없습니다.

## 실제 답 예시

질문: **"엔비디아 최근 분기 매출을 지역별로 보여줘"**

`breakdown` 도구가 돌려준 내용의 일부입니다 (2026년 10월 끝난 분기 10-Q, 2026-12-22 조회).

| 지역 | 매출 | 1년 전 | 증감 |
|---|---:|---:|---:|
| 미국 | 729억 달러 | 392억 달러 | +86.1% |
| 대만 | 303억 달러 | 138억 달러 | +120.3% |
| 중국(홍콩 포함) | 111억 달러 | 29.7억 달러 | +271.7% |
| 그 밖 | 16억 달러 | 11.1억 달러 | +44.8% |
| 합계 | 1,158억 달러 | 570억 달러 | +103.2% |

질문: **"SCHD 순자산이랑 보유 종목 수 알려줘"**

`etf` 도구 결과입니다 (2026-08-31 기준 N-PORT): 순자산 1,123억 달러, 보유 종목 100개.

## 이렇게 물어보세요

- 아마존 AWS 매출이 1년 전보다 얼마나 늘었어?
- 마이크로소프트 PER 이 최근 5년 중 어느 정도 위치야?
- 애플 최근 6분기 영업이익률 추이
- 코카콜라 주당배당 10년 치
- QQQ 상위 보유 종목
- 테슬라 10-K 원문 링크

## 도구 (9개)

| 도구 | 하는 일 |
|---|---|
| `search` | 티커·회사 이름으로 종목과 ETF 찾기 |
| `company` | 한 종목의 주가·밸류에이션·분기 실적·부문 매출·배당 |
| `financials` | 손익·재무상태·현금흐름 (연간·분기) |
| `breakdown` | 부문·제품·지역별 매출, 주요 고객 |
| `valuation` | 밸류에이션 지표와 PER·PBR 범위 |
| `price` | 일별 종가와 기간 수익률 |
| `shareholders` | 배당과 주식 분할 이력 |
| `etf` | ETF 순자산과 보유 종목 |
| `filing` | SEC 공시 목록과 원문 링크 |

입력값까지 적은 목록은 [`docs/tools.md`](docs/tools.md) 에 있습니다.

## 데이터

- 재무·사업 구성·공시: SEC EDGAR. ETF 보유 종목: SEC N-PORT(분기마다 공개, 약 60일 늦음).
- 주가: 시세 여러 곳을 대조한 일별 종가. 거래소 공식 자료는 아닙니다.
- 금액은 회사가 보고한 통화 그대로이고 원화로 바꾸지 않습니다.
- 없는 것: 장중 시세, 애널리스트 추정치, 내부자 거래, 기관 보유(13F), 업종 비교.

## 이 저장소

서버는 호스팅으로 운영하며 이 저장소에는 연결 방법, 도구 문서, 설정 예시가 있습니다. 서버 코드는 들어 있지 않습니다. 오류 제보와 추가했으면 하는 데이터는 [Issues](../../issues) 에 남겨 주세요. 문의: master@finquest.space

---

## English

**FinQuest US Stock MCP** is a hosted MCP server for US-listed stocks and ETFs. It needs no API key and no install, and connects with one URL.

- **Financial statements** as reported in 10-K and 10-Q filings (20-F and 6-K for foreign issuers): income statement, balance sheet, cash flow, annual and standalone quarters.
- **Revenue by segment, product and geography, and major customers**, taken from the XBRL tables in each filing, next to the same period a year earlier.
- **Valuation**: P/E, P/B, P/S, EV/EBITDA, and where today sits in the multi-year P/E and P/B range. Values that cannot be computed are left blank with the reason.
- **Daily closing prices since 2010**, split-adjusted returns, dividends and splits.
- **ETF net assets and holdings** from SEC N-PORT.
- **SEC filing list** with form type, filing date, amendments and links to the original documents.

Tool descriptions and results are written in Korean, with English search keywords in every description. Your assistant can answer in any language.

| | |
|---|---|
| Endpoint | `https://mcp.finquest.space/public/us/mcp` (Streamable HTTP, no auth) |
| Claude Code | `claude mcp add --transport http finquest-us https://mcp.finquest.space/public/us/mcp` |
| Claude, ChatGPT, Cursor | add the endpoint as a custom connector, or use [`examples/mcp.json`](examples/mcp.json) |
| Tools | 9, listed in [`docs/tools.md`](docs/tools.md) |
| Coverage (counted 2026-12-22) | revenue for 4,837 companies, prices for 5,515 stocks and 5,747 ETFs, holdings for about 450 ETFs |
| Sources | SEC EDGAR; closing prices cross-checked across several market data sources, not an official exchange feed |
| Price | Free |

Not included: intraday quotes, analyst estimates, insider trades, 13F institutional holdings, peer comparison by sector.

Contact: master@finquest.space
