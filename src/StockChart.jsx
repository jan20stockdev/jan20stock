import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ReferenceArea, ReferenceLine, Legend
} from 'recharts';
import { TERMS } from './presidentialTerms';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const price = payload[0]?.value;
  const term  = TERMS.find(t => label >= t.start && label < t.end);
  return (
    <div style={{
      background: '#fff',
      border: '1px solid #e0e0e0',
      borderRadius: 8,
      padding: '10px 14px',
      fontSize: 13,
    }}>
      <div style={{ fontWeight: 500, marginBottom: 4 }}>Jan 20, {label}</div>
      <div style={{ color: '#2a78d6', marginBottom: 4 }}>
        ${price?.toFixed(2)}
      </div>
      {term && (
        <div style={{ color: '#888', fontSize: 12 }}>
          {term.president} — Term {term.term}
        </div>
      )}
    </div>
  );
};

export default function StockChart({ ticker, chartData }) {
  if (!chartData?.length) return null;

  const firstYear = chartData[0].year;
  const lastYear  = chartData[chartData.length - 1].year;
  const visibleTerms = TERMS.filter(t => t.end > firstYear && t.start <= lastYear);

  const prices  = chartData.map(d => d.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const yMin = Math.floor(minPrice * 0.9);
  const yMax = Math.ceil(maxPrice * 1.1);

  return (
    <div style={{ width: '100%' }}>
      <ResponsiveContainer width="100%" height={420}>
        <LineChart data={chartData} margin={{ top: 16, right: 24, left: 10, bottom: 8 }}>

          {visibleTerms.map(term => (
            <ReferenceArea
              key={term.id}
              x1={Math.max(term.start, firstYear)}
              x2={Math.min(term.end, lastYear + 1)}
              fill={term.color}
              fillOpacity={1}
              ifOverflow="extendDomain"
              label={{
                value: `${term.president}${TERMS.filter(t => t.president === term.president).length > 1 ? ` ${term.term === 1 ? 'I' : 'II'}` : ''}`,
                position: 'insideTop',
                fontSize: 11,
                fill: '#555',
                dy: 6,
              }}
            />
          ))}

          <CartesianGrid strokeDasharray="3 3" stroke="#e8e8e8" vertical={false} />

          <XAxis
            dataKey="year"
            type="number"
            domain={[firstYear, lastYear]}
            tickCount={lastYear - firstYear + 1}
            tickFormatter={y => y % 4 === 1 ? y : ''}
            tick={{ fontSize: 12, fill: '#888' }}
            axisLine={{ stroke: '#ccc' }}
            tickLine={false}
          />

          <YAxis
            domain={[yMin, yMax]}
            tickFormatter={v => `$${v >= 1000 ? (v / 1000).toFixed(1) + 'k' : v}`}
            tick={{ fontSize: 12, fill: '#888' }}
            axisLine={false}
            tickLine={false}
            width={60}
          />

          <Tooltip content={<CustomTooltip />} />

          <Line
            type="monotone"
            dataKey="price"
            stroke="#1a1a1a"
            strokeWidth={2}
            dot={{ r: 3, fill: '#1a1a1a', strokeWidth: 0 }}
            activeDot={{ r: 5, fill: '#2a78d6' }}
            connectNulls={false}
          />

        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}