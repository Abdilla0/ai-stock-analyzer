"""
API Views for AI Stock Analyzer
"""
from rest_framework.decorators import api_view, throttle_classes
from rest_framework.response import Response
from rest_framework import status
from rest_framework.throttling import AnonRateThrottle

from .data_fetcher import fetch_stock_data, fetch_news
from .scoring_engine import calculate_score
from .ai_engine import generate_explanation


@api_view(['GET'])
def analyze(request):
    """
    Main endpoint: GET /api/analyze?ticker=XOM
    Returns full stock analysis with score, risk, trend, AI explanation.
    """
    ticker = request.query_params.get('ticker', '').strip().upper()

    if not ticker:
        return Response(
            {"error": "Please provide a ticker symbol. Example: /api/analyze?ticker=AAPL"},
            status=status.HTTP_400_BAD_REQUEST
        )

    if len(ticker) > 10 or not ticker.isalpha():
        return Response(
            {"error": "Invalid ticker symbol. Use letters only (e.g., AAPL, XOM, TSLA)."},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        # Step 1: Fetch stock data
        data = fetch_stock_data(ticker)

        if data['price'] == 0 and not data['history']:
            return Response(
                {"error": f"Could not find data for ticker '{ticker}'. Please check the symbol."},
                status=status.HTTP_404_NOT_FOUND
            )

        # Step 2: Score the stock
        scoring = calculate_score(data)

        # Step 3: Generate AI explanation
        explanation = generate_explanation(data, scoring)

        # Step 4: Build response
        response_data = {
            # Company info
            "ticker": data['ticker'],
            "company_name": data['company_name'],
            "sector": data['sector'],
            "industry": data['industry'],
            "description": data['description'][:500] if data['description'] else "",

            # Price data
            "price": data['price'],
            "fifty_two_week_high": data['fifty_two_week_high'],
            "fifty_two_week_low": data['fifty_two_week_low'],
            "market_cap": data['market_cap'],
            "volume": data['volume'],
            "avg_volume": data['avg_volume'],
            "beta": data['beta'],

            # Financials
            "revenue": data['revenue'],
            "net_income": data['net_income'],
            "pe_ratio": data['pe_ratio'],
            "debt_to_equity": data['debt_to_equity'],
            "dividend_yield": data['dividend_yield'],

            # Historical prices for chart
            "history": data['history'],

            # Analysis results
            "score": scoring['score'],
            "grade": scoring['grade'],
            "risk_level": scoring['risk_level'],
            "trend": scoring['trend'],
            "recommendation": scoring['recommendation'],
            "signals": scoring['signals'],

            # AI explanation
            "ai_explanation": explanation,
        }

        return Response(response_data, status=status.HTTP_200_OK)

    except Exception as e:
        return Response(
            {"error": f"Analysis failed: {str(e)}. Please try again."},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def news(request):
    """
    GET /api/news?ticker=XOM
    Returns recent news for a stock.
    """
    ticker = request.query_params.get('ticker', '').strip().upper()

    if not ticker:
        return Response(
            {"error": "Please provide a ticker symbol."},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        articles = fetch_news(ticker)
        return Response({"ticker": ticker, "news": articles})
    except Exception as e:
        return Response(
            {"error": str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def compare(request):
    """
    GET /api/compare?tickers=AAPL,MSFT,GOOGL
    Compare multiple stocks side by side.
    """
    tickers_param = request.query_params.get('tickers', '')
    tickers = [t.strip().upper() for t in tickers_param.split(',') if t.strip()]

    if not tickers:
        return Response(
            {"error": "Provide tickers as comma-separated list. Example: ?tickers=AAPL,MSFT,GOOGL"},
            status=status.HTTP_400_BAD_REQUEST
        )

    if len(tickers) > 5:
        return Response(
            {"error": "Maximum 5 tickers allowed for comparison."},
            status=status.HTTP_400_BAD_REQUEST
        )

    results = []
    for ticker in tickers:
        try:
            data = fetch_stock_data(ticker)
            scoring = calculate_score(data)
            results.append({
                "ticker": ticker,
                "company_name": data['company_name'],
                "price": data['price'],
                "score": scoring['score'],
                "grade": scoring['grade'],
                "risk_level": scoring['risk_level'],
                "trend": scoring['trend'],
                "recommendation": scoring['recommendation'],
                "pe_ratio": data['pe_ratio'],
                "dividend_yield": data['dividend_yield'],
            })
        except Exception as e:
            results.append({"ticker": ticker, "error": str(e)})

    return Response({"comparison": results})


@api_view(['GET'])
def health(request):
    """Health check endpoint."""
    from django.conf import settings
    return Response({
        "status": "ok",
        "openai_configured": bool(settings.OPENAI_API_KEY),
        "finnhub_configured": bool(settings.FINNHUB_API_KEY),
    })
