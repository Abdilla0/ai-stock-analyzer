"""
AI Explanation Engine
Uses OpenAI to generate beginner-friendly stock explanations.
Falls back to a rule-based explanation if no API key is set.
"""
from django.conf import settings


def generate_explanation(data: dict, scoring: dict) -> str:
    """
    Generate a beginner-friendly explanation of the stock analysis.
    Uses OpenAI if OPENAI_API_KEY is set, otherwise uses fallback.
    """
    openai_key = settings.OPENAI_API_KEY
    if openai_key:
        return _openai_explanation(data, scoring, openai_key)
    return _fallback_explanation(data, scoring)


def _openai_explanation(data: dict, scoring: dict, api_key: str) -> str:
    try:
        from openai import OpenAI
        client = OpenAI(api_key=api_key)

        signals_text = "\n".join(
            f"- [{s['type'].upper()}] {s['message']}"
            for s in scoring.get('signals', [])
        )

        prompt = f"""You are a friendly financial educator helping a complete beginner understand a stock analysis.

Stock: {data['company_name']} ({data['ticker']})
Sector: {data['sector']}
Current Price: ${data['price']}
Score: {scoring['score']}/100 (Grade: {scoring['grade']})
Risk Level: {scoring['risk_level']}
Trend: {scoring['trend']}
Recommendation: {scoring['recommendation']}

Key Signals:
{signals_text}

Write a 3-4 sentence explanation in plain English that:
1. Summarizes what this company does (briefly)
2. Explains why it got this score in simple terms
3. Mentions the key risks or opportunities a beginner should know
4. Ends with a clear, balanced takeaway

Use simple language. Avoid jargon. Be encouraging but honest."""

        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=300,
            temperature=0.7,
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        return _fallback_explanation(data, scoring)


def _fallback_explanation(data: dict, scoring: dict) -> str:
    """
    Rule-based fallback explanation when OpenAI is not available.
    """
    ticker = data['ticker']
    name = data['company_name']
    score = scoring['score']
    recommendation = scoring['recommendation']
    risk = scoring['risk_level']
    trend = scoring['trend']
    grade = scoring['grade']

    # Build the explanation
    parts = []

    # Company intro
    sector = data.get('sector', 'various industries')
    parts.append(f"{name} ({ticker}) is a company operating in the {sector} sector.")

    # Score interpretation
    if score >= 75:
        parts.append(f"Our analysis gives it a strong score of {score}/100 (Grade: {grade}), indicating solid fundamentals across profitability, valuation, and debt levels.")
    elif score >= 60:
        parts.append(f"With a score of {score}/100 (Grade: {grade}), this stock shows decent fundamentals with some areas worth monitoring.")
    elif score >= 45:
        parts.append(f"Scoring {score}/100 (Grade: {grade}), this stock has mixed signals — some strengths but also notable concerns.")
    else:
        parts.append(f"A score of {score}/100 (Grade: {grade}) suggests significant challenges, including potential profitability or debt concerns.")

    # Trend and risk
    trend_map = {
        "Bullish": "The price trend is currently moving upward, which is a positive sign.",
        "Slightly Bullish": "The price trend is showing mild upward momentum.",
        "Bearish": "The price trend is currently moving downward, which warrants caution.",
        "Slightly Bearish": "The price shows mild downward pressure recently.",
        "Neutral": "The price trend is relatively flat with no strong direction.",
    }
    parts.append(trend_map.get(trend, f"Trend: {trend}.") + f" Risk is rated as {risk}.")

    # Recommendation
    rec_map = {
        "Strong Buy": f"Overall, our model suggests a {recommendation} — fundamentals look strong for long-term investors.",
        "Buy": f"Overall recommendation is {recommendation} — the stock looks reasonably attractive.",
        "Hold": f"Recommendation is {recommendation} — if you own it, no rush to sell, but also not an urgent buy.",
        "Caution": f"Exercise {recommendation} — there are notable concerns that might affect future performance.",
        "Avoid": f"Recommendation is {recommendation} — current data suggests significant risks for new investors.",
    }
    parts.append(rec_map.get(recommendation, f"Recommendation: {recommendation}."))
    parts.append("Always do your own research and consider consulting a financial advisor before investing.")

    return " ".join(parts)
