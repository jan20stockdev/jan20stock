import { useState, useEffect } from 'react';

export function useStockData() {
  const [allData, setAllData] = useState(null);
  const [error, setError]     = useState(null);

  useEffect(() => {
    fetch('/stocks.csv')
      .then(r => {
        if (!r.ok) throw new Error('Could not load stocks.csv');
        return r.text();
      })
      .then(text => {
        const rows  = text.trim().split('\n');
        const years = rows[0].split(',').slice(1).map(Number);
        const data  = {};

        rows.slice(1).forEach(row => {
          const cols   = row.split(',');
          const ticker = cols[0].trim().toUpperCase();
          data[ticker] = {};
          years.forEach((year, i) => {
            const val = parseFloat(cols[i + 1]);
            if (!isNaN(val)) data[ticker][year] = val;
          });
        });

        setAllData(data);
      })
      .catch(err => setError(err.message));
  }, []);

  function getChartData(ticker) {
    const tickerData = allData?.[ticker.toUpperCase()];
    if (!tickerData) return null;
    return Object.entries(tickerData)
      .map(([year, price]) => ({ year: Number(year), price }))
      .sort((a, b) => a.year - b.year);
  }

  return { allData, getChartData, error };
}