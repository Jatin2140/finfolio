# Finfolio (Stockverse)

A comprehensive stock portfolio management and tracking application with a built-in virtual paper trading simulator, live financial news, global symbol lookup, and interactive charts.

---

## Features

### 💼 Virtual Portfolio Simulator (Paper Trading)
* **Starting Capital:** New accounts start with **$100,000 USD** in virtual cash.
* **Instant Trade Execution:** Execute BUY and SELL transactions on any global stock.
* **Cost Basis & Average Cost:** Automatically calculates average purchase price, total quantity owned, and net asset valuation.
* **Real-time Performance Metrics:** Live portfolio value updates, total return calculations, and active profit/loss (P&L) tracking.
* **Portfolio Allocation:** A dynamic visual breakdown of your current cash vs. stock investments.
* **Transaction History:** A detailed audit log of every trade made (action, shares, price, date, and total cost).

### 📊 Multi-Timeframe Interactive Charts
* **Flexible Filtering:** View historical price movements across **1 Day (1D)**, **1 Week (1W)**, **1 Month (1M)**, and **1 Year (1Y)** timeframes.
* **Color-coded Trendlines:** Dynamic green/red styling based on negative or positive performance over the selected period.
* **Seeded Random Walk Generator:** Integrates a custom, deterministic generator to supply high-fidelity, consistent chart candles anchored by live quote data.

### 🔍 Autocomplete Global Stock Search
* Fast, debounced search that queries Finnhub's `/search` endpoint to lookup and suggest global symbols (e.g., Apple, Google, Tesla) as you type.

### 📰 Live Market & Company News Feed
* **Market News:** A curated grid of business and financial news on the main homepage.
* **Company News:** Fresh ticker-specific news articles shown directly inside individual stock pages.

---

## Project Structure

* **`stockverse/`**: The frontend client application (React, Vite, Recharts, Tailwind CSS).
* **`stockverse-api/`**: The backend REST API server (Node.js, Express, MongoDB/Mongoose).

---

## Getting Started

### Prerequisites

* Node.js (v14 or higher recommended)
* MongoDB (installed and running locally on port `27017`)
* npm or yarn

### Backend Setup (`stockverse-api`)

1. Navigate to the API directory:
   ```bash
   cd stockverse-api
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up your environment variables:
   Create a `.env` file in `stockverse-api` (see sample below) and add your **Finnhub API Key**.
   ```env
   PORT=5001
   MONGO_URI=mongodb://localhost:27017/finfolio
   JWT_SECRET=supersecretkey
   FINNHUB_API_KEY=your_finnhub_key_here
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

### Frontend Setup (`stockverse`)

1. Navigate to the frontend directory:
   ```bash
   cd stockverse
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Access the application in your browser at [http://localhost:5173/](http://localhost:5173/).

---

## License

This project is open-source and available for use.
