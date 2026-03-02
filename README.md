# 📈 AI Stock Analyzer

A beginner-friendly, AI-powered stock analysis web application built with **Django REST API** + **React**. Enter any ticker and get an instant score, risk level, trend, chart, financial overview, and AI-generated explanation.

---

## 🏗️ Project Structure

```
ai-stock-analyzer/
├── backend/          ← Django REST API
│   ├── core/         ← Settings, URLs, WSGI
│   ├── api/          ← Views, Services, Logic
│   │   ├── views.py           (API endpoints)
│   │   ├── data_fetcher.py    (yFinance + Finnhub)
│   │   ├── scoring_engine.py  (Score calculation)
│   │   └── ai_engine.py       (OpenAI explanation)
│   ├── requirements.txt
│   └── .env.example
│
└── frontend/         ← React App
    └── src/
        ├── App.jsx
        ├── components/
        │   ├── TickerInput.jsx
        │   ├── ScoreCard.jsx
        │   ├── StockChart.jsx
        │   ├── FinancialCards.jsx
        │   ├── AIReport.jsx
        │   └── CompareView.jsx
        └── utils/api.js
```

---

## 🚀 Quick Start

### 1. Clone & Setup Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate       # Mac/Linux
venv\Scripts\activate          # Windows

# Install dependencies
pip install -r requirements.txt

# Setup environment
cp .env.example .env
# (Optional) Edit .env and add your OPENAI_API_KEY and FINNHUB_API_KEY

# Run migrations & start server
python manage.py migrate
python manage.py runserver
```

Backend runs at: **http://localhost:8000**

Test it: http://localhost:8000/api/analyze?ticker=AAPL

---

### 2. Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

Frontend runs at: **http://localhost:3000**

---

## 🔑 API Keys (Optional but Recommended)

| Service | Purpose | Get Key |
|---------|---------|---------|
| OpenAI | AI-generated explanations | https://platform.openai.com/api-keys |
| Finnhub | Financial news & data | https://finnhub.io (free tier) |

**Without API keys:** The app still works fully using yFinance for data and a rule-based explanation engine.

Add keys to `backend/.env`:
```env
OPENAI_API_KEY=sk-...
FINNHUB_API_KEY=your_key_here
```

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analyze?ticker=XOM` | Full stock analysis |
| GET | `/api/news?ticker=XOM` | Recent news |
| GET | `/api/compare?tickers=AAPL,MSFT,GOOGL` | Compare stocks |
| GET | `/api/health` | Health check |

### Example Response: `/api/analyze?ticker=AAPL`

```json
{
  "ticker": "AAPL",
  "company_name": "Apple Inc.",
  "price": 189.30,
  "score": 78,
  "grade": "B+",
  "risk_level": "Low",
  "trend": "Bullish",
  "recommendation": "Buy",
  "pe_ratio": 28.5,
  "dividend_yield": 0.55,
  "ai_explanation": "Apple Inc. is one of the world's largest technology companies...",
  "signals": [
    {"type": "positive", "message": "Company is profitable"},
    {"type": "positive", "message": "Low debt-to-equity ratio"}
  ],
  "history": [{"date": "2024-01-02", "close": 185.20}, ...]
}
```

---

## 🎯 Features

- ✅ Real-time stock data via **yFinance**
- ✅ AI-powered explanation via **OpenAI GPT** (with rule-based fallback)
- ✅ **Scoring engine** (0-100 score with grade A+ to F)
- ✅ **Risk assessment** (Low / Medium / High)
- ✅ **Trend detection** (Bullish / Bearish / Neutral)
- ✅ Interactive **price chart** with period selector (1M, 3M, 6M, 1Y)
- ✅ **Financial cards** (Revenue, Net Income, P/E, Market Cap, Debt, Dividends)
- ✅ **Multi-stock comparison**
- ✅ Optional Finnhub integration for news
- ✅ Rate limiting (30 req/min per IP)
- ✅ CORS configured for React dev server

---

## 🛳️ Deploy to Production

### Backend (e.g. Railway, Render, Heroku)
```bash
# Set environment variables on your hosting platform:
DEBUG=False
SECRET_KEY=your-production-secret-key
ALLOWED_HOSTS=yourdomain.com
OPENAI_API_KEY=...
FINNHUB_API_KEY=...

# Start command:
gunicorn core.wsgi:application
```

### Frontend (e.g. Vercel, Netlify)
```bash
# Set environment variable:
REACT_APP_API_URL=https://your-backend-url.com/api

npm run build
# Deploy the /build folder
```

---

## 🧪 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Recharts, Lucide |
| Backend | Django 4.2, Django REST Framework |
| Data | yFinance, Finnhub |
| AI | OpenAI GPT-3.5 Turbo |
| Deployment | Gunicorn + WhiteNoise |
