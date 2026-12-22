# 도구 목록 (10개)

미국판 서버(`https://mcp.finquest.space/public/us/mcp`)의 `tools/list` 응답에서 그대로 만든 목록입니다 (2026-12-22 기준).

## `search` — 종목 찾기

미국 종목·ETF 찾기 — 티커나 회사 이름(영문)으로. 결과의 티커를 다른 도구의 stock 에 넣는다. EN: find US stock or ETF by ticker or company name.

| 입력 | 필수 | 설명 |
|---|---|---|
| `query` | 예 | 티커나 회사 이름(영문). 예: 'AMD', 'Apple' |
| `limit` |  | 최대 결과 수 (기본 10) |

## `etf` — ETF 분석

미국 ETF — 순자산·총자산·보유 종목 수·상위 보유 비중·스왑 명목금액(SEC N-PORT 월말 보유 보고). view=holdings 면 보유 종목을 쪽으로 나눠 본다. EN: US ETF holdings, net assets, top holdings weight, N-PORT.

| 입력 | 필수 | 설명 |
|---|---|---|
| `etf` |  | ETF 티커 (예: 'SPY') |
| `stock` |  | ETF 티커 — 위 칸과 같은 뜻, 둘 중 하나만 |
| `view` |  | overview(기본) · holdings(보유 종목) |
| `offset` |  | holdings 시작 행 |
| `limit` |  |  |

## `company` — 종목 한눈에

미국 종목 한눈에 — 최근 종가·1년 수익률(분할 보정), 밸류에이션(시가총액·PER·PBR·PSR·배당수익률·ROE 등), 분기 실적, 부문 매출, 클래스별 발행주식, 최근 현금배당. EN: US stock company overview, valuation, segments, dividend.

| 입력 | 필수 | 설명 |
|---|---|---|
| `stock` | 예 | 티커 (예: 'AMD', 'BRK.B') |

## `breakdown` — 사업 구성 쪼개 보기

미국 종목 한 보고서의 사업 표 — 부문(segment)·제품(product)·지역별 매출, 주요 고객 비중 등을 SEC 공시 XBRL 차원 그대로: 금액·1년 전 같은 기간 값과 증감·출처. 맨 위에 차원·값 목록, where 로 좁힘. topic 기본 sales. EN: US stock revenue by segment, product, geography, major customer, SEC XBRL.

| 입력 | 필수 | 설명 |
|---|---|---|
| `stock` | 예 | 티커 (예: 'AMD', 'BRK.B') |
| `topic` |  | sales(기본) · segment_pl · customers 등 |
| `period` |  | 기간. 분기 '2026Q2'(또는 '2Q26'), 월 '2026.06', 연간 '2025'. 생략하면 최신 |
| `where` |  | 차원=값 조건 (예: 'segment=DataCenter') |
| `item` |  | 항목 필터 (예: '매출액') |

## `filing` — 정기보고서 읽기

SEC 공시 목록과 원문 링크. 접수일 내림차순으로 양식·보고 기준일·접수번호·정정 여부를 조회합니다. 설정된 SEC 색인이 없으면 원장 수록분만 표시합니다. EN: SEC filings, annual and quarterly reports, accession numbers and original documents.

| 입력 | 필수 | 설명 |
|---|---|---|
| `stock` | 예 | 티커 (예: 'AMD', 'BRK.B') |
| `form` |  | 정확한 SEC 양식명 (10-K, 10-K/A, 8-K, 20-F 등) |
| `filed_from` |  | 접수 시작일 YYYY-MM-DD 포함 |
| `filed_to` |  | 접수 종료일 YYYY-MM-DD 포함 |
| `limit` |  |  |
| `offset` |  |  |

## `financials` — 재무 추이

미국 종목 재무 추이 — SEC 10-K·10-Q(외국 회사 20-F·6-K) 공시 값: 매출·매출원가·영업이익·순이익·EPS 등. freq=A 연간(기본), Q 분기(3개월 단독), both 연간+최근 분기. statement=IS|BS|CF 면 손익·재무상태·현금흐름 계정 표. 금액은 보고 통화 그대로. EN: US stock financial statements, income statement, balance sheet, cash flow, quarterly earnings, SEC 10-K 10-Q.

| 입력 | 필수 | 설명 |
|---|---|---|
| `stock` | 예 | 티커 (예: 'AMD', 'BRK.B') |
| `freq` |  | A=연간(기본), Q=분기, both=연간+최근 분기 한 번에 |
| `years` |  | 최근 N년 (기본 연간 8·분기 3) |
| `statement` |  | 계정표: 손익·재무상태·현금흐름 |

## `valuation` — 밸류에이션

미국 종목 밸류에이션 — 시가총액·PER(최근 4분기)·PBR·PSR·EV/EBITDA·배당수익률·ROE·영업이익률·부채비율·EPS·BPS(그날까지 공시된 값과 그날 종가로 계산)와 PER·PBR 월말 밴드(최저·중앙·최고·지금 위치). EN: US stock valuation, PER PBR band, market cap, EV/EBITDA, dividend yield.

| 입력 | 필수 | 설명 |
|---|---|---|
| `stock` | 예 | 티커 (예: 'AMD', 'BRK.B') |
| `years` |  | 밴드 기간 (기본 5년, 2~11년) |

## `compare` — 종목 비교

미국 종목 여러 개 나란히 비교 — 시가총액·PER·PBR·PSR·EV/EBITDA·배당수익률·ROE·영업이익률·부채비율·분기 매출/영업이익 증감·1년 수익률. columns 로 screen 의 칸 지정 가능. EN: compare US stocks side by side.

| 입력 | 필수 | 설명 |
|---|---|---|
| `stocks` | 예 | 티커 2~12개 (예: ['NVDA','AMD','AVGO']) |
| `columns` |  | screen 칸 이름 |

## `price` — 주가 흐름

미국 종목·ETF 일별 종가 흐름 — 기간 수익률(1개월~1년·연초 이후, 분할 보정), 52주 최고·최저, 기간 최대 낙폭, 최근 봉 표(원 종가·거래량, 그 기간 분할이 있으면 보정 종가도). 한 번에 한 종목. EN: US stock price history, daily close, split-adjusted return, 52-week high low.

| 입력 | 필수 | 설명 |
|---|---|---|
| `stock` | 예 | 티커 (예: 'AMD', 'BRK.B') |
| `from` |  |  |
| `to` |  |  |
| `interval` |  | d=일(기본), w=주, m=월 |
| `limit` |  | 최근 N봉 (기본 20) |
| `full` |  | true면 기간 전체 봉을 쪽으로 나눠 출력 |
| `offset` |  | full=true 시 시작 봉 위치 |

## `shareholders` — 주주와 환원

미국 종목 배당·분할 — 회계연도별 주당배당(10-K·10-Q), 기업행위 현금배당(배당락일·기준일·주당 금액), 주식 분할 이력. EN: US stock dividend history, dividend per share, stock split.

| 입력 | 필수 | 설명 |
|---|---|---|
| `stock` | 예 | 티커 (예: 'AMD', 'BRK.B') |
