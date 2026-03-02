"""
Data Fetcher Service
Fetches stock data from yFinance and Finnhub APIs
"""
import time
import random
import yfinance as yf
from django.conf import settings


def fetch_stock_data(ticker: str) -> dict:
    ticker = ticker.upper().strip()

    # Retry up to 3 times if Yahoo rate-limits us
    info = {}
    for attempt in range(3):
        try:
            stock = yf.Ticker(ticker)
            info = stock.info or {}
            break
        except Exception as e:
            if '429' in str(e) or 'Too Many Requests' in str(e):
                time.sleep((2 ** attempt) + random.uniform(1, 3))
                if attempt == 2:
                    raise Exception("Yahoo Finance is rate-limiting right now. Wait 30 seconds and try again.")
            else:
                raise

    # ── Current price ──────────────────────────────────────────────
    price = (
        info.get('currentPrice')
        or info.get('regularMarketPrice')
        or info.get('previousClose')
        or 0.0
    )

    # ── Historical price data (1 year, daily) ──────────────────────
    hist = None
    for attempt in range(3):
        try:
            hist = yf.Ticker(ticker).history(period="1y")
            break
        except Exception as e:
            if '429' in str(e) or 'Too Many Requests' in str(e):
                time.sleep((2 ** attempt) + random.uniform(1, 2))
            else:
                raise

    history = []
    if hist is not None and not hist.empty:
        history = [
            {"date": str(date.date()), "close": round(float(row["Close"]), 2)}
            for date, row in hist.iterrows()
        ]

    # ── Financials ─────────────────────────────────────────────────
    revenue = info.get('totalRevenue') or 0
    net_income = info.get('netIncomeToCommon') or 0
    pe_ratio = info.get('trailingPE') or info.get('forwardPE') or None
    debt_to_equity = info.get('debtToEquity') or None
    dividend_yield = info.get('dividendYield') or 0.0
    market_cap = info.get('marketCap') or 0
    beta = info.get('beta') or None
    fifty_two_week_high = info.get('fiftyTwoWeekHigh') or None
    fifty_two_week_low = info.get('fiftyTwoWeekLow') or None
    avg_volume = info.get('averageVolume') or 0
    volume = info.get('volume') or 0

    return {
        "ticker": ticker,
        "company_name": info.get('longName') or info.get('shortName') or ticker,
        "sector": info.get('sector') or "N/A",
        "industry": info.get('industry') or "N/A",
        "description": info.get('longBusinessSummary') or "",
        "price": round(float(price), 2),
        "market_cap": market_cap,
        "revenue": revenue,
        "net_income": net_income,
        "pe_ratio": round(float(pe_ratio), 2) if pe_ratio else None,
        "debt_to_equity": round(float(debt_to_equity), 2) if debt_to_equity else None,
        "dividend_yield": round(float(dividend_yield) * 100, 2) if dividend_yield else 0.0,
        "beta": round(float(beta), 2) if beta else None,
        "fifty_two_week_high": round(float(fifty_two_week_high), 2) if fifty_two_week_high else None,
        "fifty_two_week_low": round(float(fifty_two_week_low), 2) if fifty_two_week_low else None,
        "avg_volume": avg_volume,
        "volume": volume,
        "history": history,
    }


def fetch_news(ticker: str) -> list:
    """
    Fetch recent news for a stock ticker using Finnhub (if key set)
    or falls back to yFinance news.
    """
    ticker = ticker.upper().strip()

    # Try Finnhub first
    finnhub_key = settings.FINNHUB_API_KEY
    if finnhub_key:
        try:
            import finnhub
            from datetime import datetime, timedelta
            client = finnhub.Client(api_key=finnhub_key)
            today = datetime.now().strftime('%Y-%m-%d')
            week_ago = (datetime.now() - timedelta(days=7)).strftime('%Y-%m-%d')
            news = client.company_news(ticker, _from=week_ago, to=today)
            return [
                {
                    "headline": n.get('headline', ''),
                    "source": n.get('source', ''),
                    "url": n.get('url', ''),
                    "datetime": n.get('datetime', ''),
                    "summary": n.get('summary', ''),
                }
                for n in (news or [])[:5]
            ]
        except Exception:
            pass

    # Fallback: yFinance news
    try:
        stock = yf.Ticker(ticker)
        news = stock.news or []
        return [
            {
                "headline": n.get('title', ''),
                "source": n.get('publisher', ''),
                "url": n.get('link', ''),
                "datetime": n.get('providerPublishTime', ''),
                "summary": "",
            }
            for n in news[:5]
        ]
    except Exception:
        return []
