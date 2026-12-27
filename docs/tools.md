# 도구 목록 (12개)

미국판 서버(`https://mcp.finquest.space/public/us/mcp`)의 `tools/list` 응답에서 그대로 만든 목록입니다 (2026-12-28 기준).

## `search` — 종목 찾기

미국 종목·ETF 찾기 — 티커나 회사 이름(영문·한글)으로. EN: find US stock or ETF by ticker or company name.

| 입력 | 필수 | 설명 |
|---|---|---|
| `query` | 예 | 티커나 회사 이름. 예: 'AMD', 'Apple', '엔비디아' |
| `limit` |  | 최대 결과 수 (기본 10) |

## `etf` — ETF 분석

미국 ETF — 연간 수수료(총보수율, SEC 투자설명서)와 바뀐 이력, 순자산·총자산·보유 종목 수·상위 보유 비중·스왑 명목금액(SEC N-PORT 월말 보유 보고). view=holdings 면 보유 종목을 쪽으로 나눠 보고, view=fees 면 이름에 query 가 든 ETF 를 수수료 낮은 순으로 줄 세운다(티커 없이). EN: US ETF expense ratio, fee comparison, lowest cost ETF, holdings, net assets, top holdings weight, N-PORT.

| 입력 | 필수 | 설명 |
|---|---|---|
| `etf` |  | ETF 티커 (예: 'SPY') |
| `stock` |  | ETF 티커 — 위 칸과 같은 뜻, 둘 중 하나만 |
| `view` |  | overview(기본) · holdings(보유 종목) · fees(수수료 낮은 순 목록) |
| `query` |  | view=fees 에서 찾을 펀드 영문 이름 일부 (예: 'S&P 500', 'semiconductor') |
| `offset` |  | holdings·fees 시작 행 |
| `limit` |  |  |

## `company` — 종목 한눈에

미국 종목 한눈에 — 최근 종가·1년 수익률(분할 보정), 밸류에이션(시가총액·PER·PBR·PSR·배당수익률·ROE 등), 분기 실적, 배당금 지급·자사주 매입·주식보상비용, 부문 매출, 클래스별 발행주식, 최근 현금배당. EN: US stock company overview, valuation, segments, dividend, buyback.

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

## `filing` — SEC 공시 목록

SEC 공시 목록과 원문 링크. 접수일 내림차순으로 양식·보고 기준일·접수번호·정정 여부를 조회합니다. EN: SEC filings, annual and quarterly reports, accession numbers and original documents.

| 입력 | 필수 | 설명 |
|---|---|---|
| `stock` | 예 | 티커 (예: 'AMD', 'BRK.B') |
| `form` |  | 정확한 SEC 양식명 (10-K, 10-K/A, 8-K, 20-F 등) |
| `filed_from` |  | 접수 시작일 YYYY-MM-DD 포함 |
| `filed_to` |  | 접수 종료일 YYYY-MM-DD 포함 |
| `limit` |  |  |
| `offset` |  |  |

## `financials` — 재무 추이

미국 종목 재무 추이 — SEC 10-K·10-Q(외국 회사 20-F·6-K) 공시 값: 매출·영업이익·순이익·EPS·주식보상비용·자사주 매입·배당금 지급 등. freq=A 연간(기본), Q 분기(3개월 단독), both 연간+최근 분기. statement=IS 손익(판관비·연구개발비·이자비용, 은행 순이자이익·대손비용, 보험 보험료), BS 재무상태(유동자산·매출채권·재고·유형자산·유동부채·차입금, 은행 대출·예금), CF 현금흐름(감가상각·주식보상비용·자사주 매입·배당금 지급·이자와 법인세 납부·설비투자·FCF). 금액은 보고 통화 그대로. EN: US stock financial statements, income statement, balance sheet, cash flow, stock-based compensation, SG&A, R&D, inventory, receivables, debt, quarterly earnings, SEC 10-K 10-Q.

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

미국 종목 여러 개 나란히 비교 — 시가총액·PER·PBR·PSR·EV/EBITDA·배당수익률·ROE·영업이익률·부채비율·분기 매출/영업이익 증감·1년 수익률. columns 로 볼 지표를 고를 수 있습니다: 자사주 매입 buyback·buyback_pct, 배당 div_paid, 주식보상비용 sbc·sbc_pct, 현금흐름 cfo·capex·fcf, 재무 assets·equity·cur_ratio, 회전일수 dso·dio, 분기 opm_q·rev_qoq 등. EN: compare US stocks side by side.

| 입력 | 필수 | 설명 |
|---|---|---|
| `stocks` | 예 | 티커 2~12개 (예: ['NVDA','AMD','AVGO']) |
| `columns` |  | 볼 지표 (예: ['per','roe_ttm','ret_1y']). 생략하면 기본 지표 |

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

## `screen` — 조건 검색·순위

조건 여러 개로 미국 상장 회사 전체(보통주·ADR) 거르기·줄 세우기. 금액 칸의 값은 억 달러(close 만 달러), 비율은 %. 칸(col): mcap 시가총액, close 종가, per PER, pbr PBR, psr PSR, por POR, ev_ebitda EV/EBITDA, div_yield 배당수익률, div_years 배당 연속(년), div_up_years 배당 연속 증가(년), fcf_yield FCF 수익률, roe_ttm ROE, roa ROA, opm_ttm 영업이익률, npm_ttm 순이익률, gpm 매출총이익률(사업연도), rev_ttm 매출(4분기), op_ttm 영업이익(4분기), ni_ttm 순이익(4분기), fcf 잉여현금흐름(4분기), rev_q 분기 매출, op_q 분기 영업이익, rev_yoy_q 분기 매출 YoY, op_yoy_q 분기 영업이익 YoY, ni_yoy_q 분기 순이익 YoY, rev_growth 매출 성장률(사업연도), op_growth 영업이익 성장률(사업연도), rev_cagr_3y 매출 3년 연평균 성장률, debt_ratio 부채비율, cur_ratio 유동비율, icr 이자보상배율, chg 등락률, ret_1w 1주 수익률, ret_1m 1개월 수익률, ret_3m 3개월 수익률, ret_6m 6개월 수익률, ret_1y 1년 수익률, ret_ytd 연초 대비, from_high 52주 최고 대비, from_low 52주 최저 대비, buyback 자사주 매입(4분기), buyback_pct 자사주 매입/시총, div_paid 배당금 지급(4분기), payout 배당성향, sbc 주식보상비용(4분기), sbc_pct 주식보상비용/매출, cfo 영업현금흐름(4분기), capex 설비투자(4분기), cfo_ni 영업현금흐름/순이익, p_fcf P/FCF, ebitda EBITDA(4분기), assets 자산총계, equity 자본총계, sga_ratio 판관비율(사업연도), dso 매출채권 회전일수, dio 재고 회전일수, opm_q 분기 영업이익률, rev_qoq 분기 매출 QoQ, op_qoq 분기 영업이익 QoQ, op_turn 분기 영업이익 흑자·적자, 전년 같은 분기 대비(1=흑자전환/2=흑자지속/-1=적자전환/-2=적자지속), rev_up_streak 매출 연속 증가 분기(전년 같은 분기 대비), op_up_streak 영업이익 연속 증가 분기(전년 같은 분기 대비), rev_up_years 매출 연속 증가(년), profit_years 영업흑자 연속(년), rev_cagr_5y 매출 5년 연평균 성장률, op_cagr_3y 영업이익 3년 연평균 성장률, ni_cagr_3y 순이익 3년 연평균 성장률, ret_3y 3년 수익률, ma20_gap 20일선 이격, ma60_gap 60일선 이격, ma200_gap 200일선 이격, rsi14 RSI(14), vol_60d 변동성(60일), mdd_1y 1년 최대낙폭. 예: filters [{col:'per',op:'<=',value:15},{col:'rev_yoy_q',op:'>=',value:20}], sort 'roe_ttm', industry '반도체'. PER·PBR·PSR·부채비율·변동성은 기본 낮은 순. EN: US stock screener, filter and rank by valuation, growth, margin, dividend, buyback, stock-based compensation, cash flow, return, industry.

| 입력 | 필수 | 설명 |
|---|---|---|
| `filters` |  | 조건 — 모두 만족(AND) |
| `sort` |  | 정렬 칸 (기본 mcap) |
| `desc` |  | true=높은 순. 생략하면 칸에 맞게 |
| `industry` |  | 업종 이름 일부나 대분류 (예: '반도체', '은행', '헬스케어') |
| `min_mcap` |  | 시가총액 하한(억 달러) |
| `limit` |  | 기본 30 |
| `offset` |  |  |
| `columns` |  | 보여 줄 칸 (생략하면 조건·정렬 칸 + 주요 지표) |

## `sectors` — 업종 한눈에

미국 업종 한눈에 — SEC 업종 부호(SIC) 기준 업종별 회사 수·시가총액·합산 PER·영업이익률·최근 분기 매출/영업이익 증감(전년 같은 분기 합계 대비)·수익률(1·3개월·1년, 시총 가중)·큰 회사. industry 를 주면 그 업종 요약 + 회사 목록. EN: US sector and industry comparison, returns, PER, growth.

| 입력 | 필수 | 설명 |
|---|---|---|
| `industry` |  | 업종 이름이나 대분류 (예: '반도체', '금융'). 생략하면 전 업종 표 |
| `sort` |  | 정렬 (기본 mcap). per 는 낮은 순 |
| `limit` |  |  |

## `shareholders` — 배당·자사주·분할

미국 종목 주주환원 — 사업연도별 자사주 매입액·배당금 지급액·주식보상비용(현금흐름표)과 최근 4분기 합·시가총액 대비 비율, 회계연도별 주당배당(10-K·10-Q), 현금배당 이력(배당락일·기준일·주당 금액), 주식 분할 이력. EN: US stock buyback, share repurchase, dividends paid, stock-based compensation, dividend history, dividend per share, stock split.

| 입력 | 필수 | 설명 |
|---|---|---|
| `stock` | 예 | 티커 (예: 'AMD', 'BRK.B') |
