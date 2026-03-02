"""
Scoring Engine
Calculates a 0-100 investment score, risk level, and trend for a stock.
Designed to be simple and beginner-friendly.
"""


def calculate_score(data: dict) -> dict:
    """
    Calculate a composite score (0–100) for a stock based on fundamentals.
    Returns: score, risk_level, trend, grade, signals
    """
    score = 50  # Start neutral
    signals = []

    # ── P/E Ratio ────────────────────────────────────────────────────
    pe = data.get('pe_ratio')
    if pe is not None:
        if 5 < pe < 20:
            score += 10
            signals.append({"type": "positive", "message": f"P/E ratio of {pe} looks attractive (value zone)"})
        elif 20 <= pe < 35:
            score += 5
            signals.append({"type": "neutral", "message": f"P/E ratio of {pe} is moderate"})
        elif pe >= 35:
            score -= 5
            signals.append({"type": "negative", "message": f"P/E ratio of {pe} is high — stock may be overvalued"})
        elif pe <= 0:
            score -= 5
            signals.append({"type": "negative", "message": "Negative P/E — company currently not profitable"})

    # ── Profitability ────────────────────────────────────────────────
    net_income = data.get('net_income', 0)
    if net_income > 0:
        score += 10
        signals.append({"type": "positive", "message": "Company is profitable (positive net income)"})
    elif net_income < 0:
        score -= 10
        signals.append({"type": "negative", "message": "Company is currently losing money"})

    # ── Revenue ──────────────────────────────────────────────────────
    revenue = data.get('revenue', 0)
    if revenue > 10_000_000_000:  # >10B
        score += 8
        signals.append({"type": "positive", "message": f"Large company with ${revenue/1e9:.1f}B in revenue"})
    elif revenue > 1_000_000_000:  # >1B
        score += 5
        signals.append({"type": "positive", "message": f"Solid revenue of ${revenue/1e9:.1f}B"})

    # ── Debt to Equity ───────────────────────────────────────────────
    dte = data.get('debt_to_equity')
    if dte is not None:
        if dte < 50:
            score += 8
            signals.append({"type": "positive", "message": f"Low debt-to-equity ratio of {dte} — financially healthy"})
        elif 50 <= dte < 150:
            score += 2
            signals.append({"type": "neutral", "message": f"Moderate debt level (D/E: {dte})"})
        else:
            score -= 8
            signals.append({"type": "negative", "message": f"High debt-to-equity of {dte} — carries financial risk"})

    # ── Dividends ────────────────────────────────────────────────────
    div_yield = data.get('dividend_yield', 0)
    if div_yield and div_yield > 0:
        if 1 <= div_yield <= 6:
            score += 5
            signals.append({"type": "positive", "message": f"Pays dividend of {div_yield:.1f}% — passive income"})
        elif div_yield > 6:
            score += 2
            signals.append({"type": "neutral", "message": f"Very high dividend yield ({div_yield:.1f}%) — verify sustainability"})

    # ── Beta (Volatility) ────────────────────────────────────────────
    beta = data.get('beta')
    if beta is not None:
        if beta < 0.8:
            score += 5
            signals.append({"type": "positive", "message": f"Low volatility (beta {beta}) — stable stock"})
        elif beta > 1.5:
            score -= 5
            signals.append({"type": "negative", "message": f"High volatility (beta {beta}) — moves more than the market"})

    # ── 52-Week Price Position ────────────────────────────────────────
    price = data.get('price', 0)
    high_52 = data.get('fifty_two_week_high')
    low_52 = data.get('fifty_two_week_low')
    if high_52 and low_52 and price:
        range_52 = high_52 - low_52
        if range_52 > 0:
            position = (price - low_52) / range_52
            if position < 0.3:
                score += 5
                signals.append({"type": "positive", "message": "Near 52-week low — possible buy opportunity"})
            elif position > 0.85:
                score -= 3
                signals.append({"type": "neutral", "message": "Near 52-week high — already had big run-up"})

    # ── Clamp score ──────────────────────────────────────────────────
    score = max(0, min(100, score))

    # ── Trend (based on 30-day vs 90-day avg price) ──────────────────
    history = data.get('history', [])
    trend = _calculate_trend(history, price)

    # ── Risk Level ───────────────────────────────────────────────────
    risk_level = _calculate_risk(score, beta, dte)

    # ── Grade ────────────────────────────────────────────────────────
    grade = _score_to_grade(score)

    # ── Recommendation ───────────────────────────────────────────────
    recommendation = _score_to_recommendation(score, trend)

    return {
        "score": score,
        "grade": grade,
        "risk_level": risk_level,
        "trend": trend,
        "recommendation": recommendation,
        "signals": signals,
    }


def _calculate_trend(history: list, current_price: float) -> str:
    if len(history) < 30:
        return "Neutral"
    closes = [h['close'] for h in history]
    avg_30 = sum(closes[-30:]) / 30
    avg_90 = sum(closes[-90:]) / 90 if len(closes) >= 90 else sum(closes) / len(closes)

    if current_price > avg_30 > avg_90:
        return "Bullish"
    elif current_price < avg_30 < avg_90:
        return "Bearish"
    elif current_price > avg_30:
        return "Slightly Bullish"
    elif current_price < avg_30:
        return "Slightly Bearish"
    return "Neutral"


def _calculate_risk(score: int, beta, dte) -> str:
    risk_points = 0
    if beta is not None:
        if beta > 1.5:
            risk_points += 2
        elif beta > 1.0:
            risk_points += 1
    if dte is not None:
        if dte > 150:
            risk_points += 2
        elif dte > 80:
            risk_points += 1
    if score < 40:
        risk_points += 1

    if risk_points >= 3:
        return "High"
    elif risk_points >= 1:
        return "Medium"
    return "Low"


def _score_to_grade(score: int) -> str:
    if score >= 85: return "A+"
    if score >= 80: return "A"
    if score >= 75: return "A-"
    if score >= 70: return "B+"
    if score >= 65: return "B"
    if score >= 60: return "B-"
    if score >= 55: return "C+"
    if score >= 50: return "C"
    if score >= 45: return "C-"
    if score >= 40: return "D"
    return "F"


def _score_to_recommendation(score: int, trend: str) -> str:
    if score >= 75 and "Bullish" in trend:
        return "Strong Buy"
    elif score >= 65:
        return "Buy"
    elif score >= 50:
        return "Hold"
    elif score >= 35:
        return "Caution"
    return "Avoid"
