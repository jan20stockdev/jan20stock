import { useState } from 'react';
import { useStockData } from './useStockData';
import StockChart from './StockChart';
import { TERMS } from './presidentialTerms';
import './App.css';

function TermSummary({ chartData }) {
  if (!chartData?.length) return null;

  const termStats = TERMS.map(term => {
    const startPoint = chartData.find(d => d.year === term.start);
    const endPoint   = chartData.find(d => d.year === term.end) ||
                       chartData[chartData.length - 1];
    if (!startPoint || !endPoint) return null;
    const pct = ((endPoint.price - startPoint.price) / startPoint.price) * 100;
    return { ...term, pct: Math.round(pct * 10) / 10 };
  }).filter(Boolean);

  if (!termStats.length) return null;

  const best  = termStats.reduce((a, b) => a.pct > b.pct ? a : b);
  const worst = termStats.reduce((a, b) => a.pct < b.pct ? a : b);

  return (
    <div className="term-summary">
      <div className="stat-card">
        <div className="stat-label">Best term</div>
        <div className="stat-value green">
          {best.president} {best.term === 1 ? 'I' : 'II'} ({best.start}–{best.end})
        </div>
        <div className="stat-sub">+{best.pct}%</div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Worst term</div>
        <div className="stat-value red">
          {worst.president} {worst.term === 1 ? 'I' : 'II'} ({worst.start}–{worst.end})
        </div>
        <div className="stat-sub">{worst.pct}%</div>
      </div>
      <div className="stat-card">
        <div className="stat-label">All-time low</div>
        <div className="stat-value">
          ${Math.min(...chartData.map(d => d.price)).toFixed(2)}
        </div>
      </div>
      <div className="stat-card">
        <div className="stat-label">All-time high</div>
        <div className="stat-value">
          ${Math.max(...chartData.map(d => d.price)).toFixed(2)}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [input, setInput]   = useState('');
  const [ticker, setTicker] = useState('');
  const { getChartData, allData, error } = useStockData();

  const chartData = ticker ? getChartData(ticker) : null;
  const notFound  = ticker && allData && !chartData;

  function handleSubmit(e) {
    e.preventDefault();
    if (input.trim()) setTicker(input.trim().toUpperCase());
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Stock market by presidency</h1>
        <p className="subtitle">
          Enter a ticker symbol to see how a stock has performed across presidential terms since 1993.
          Prices reflect the closing price on or near January 20 of each year.
        </p>
      </header>

      <form className="search-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value.toUpperCase())}
          placeholder="MSFT"
          maxLength={6}
          className="ticker-input"
          aria-label="Ticker symbol"
        />
        <button type="submit" className="search-btn">View chart</button>
      </form>

      {error && <p className="error-msg">Failed to load data: {error}</p>}
      {notFound && <p className="error-msg">Ticker "{ticker}" not found in the dataset.</p>}

      {chartData && (
        <div className="chart-section">
          <h2 className="chart-title">{ticker}</h2>
          <StockChart ticker={ticker} chartData={chartData} />
          <TermSummary chartData={chartData} />
        </div>
      )}

      {!ticker && (
        <div className="empty-state">
          <p>Try MSFT, AAPL, or AMZN to get started.</p>
        </div>
      )}
    </div>
  );
}