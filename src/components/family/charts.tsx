import React from 'react';
import { motion } from 'motion/react';

interface ChartDataPoint {
  label: string;
  value: number;
  value2?: number;
}

// 1. COMPARISON BAR CHART (Entries vs Expenses)
export function CompareBarChart({ data, title, lang }: { data: ChartDataPoint[]; title: string; lang: 'PT' | 'DE' | 'IT' }) {
  const maxValue = Math.max(...data.map(d => Math.max(d.value, d.value2 || 0)), 100);
  const height = 180;
  
  const labels = {
    PT: { v1: "Entradas", v2: "Despesas" },
    DE: { v1: "Einnahmen", v2: "Ausgaben" },
    IT: { v1: "Entrate", v2: "Spese" }
  };

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
      <h3 className="font-display font-semibold text-slate-800 text-base mb-4">{title}</h3>
      <div className="flex justify-end gap-4 text-xs font-semibold mb-2">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-emerald-500" />
          <span className="text-slate-600">{labels[lang].v1}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-rose-500" />
          <span className="text-slate-600">{labels[lang].v2}</span>
        </div>
      </div>
      <div className="relative h-[200px] flex items-end justify-around border-b border-slate-100 pb-2">
        {data.map((item, idx) => {
          const pt1Height = (item.value / maxValue) * height;
          const pt2Height = ((item.value2 || 0) / maxValue) * height;
          return (
            <div key={idx} className="flex flex-col items-center flex-1 max-w-[80px]">
              <div className="flex items-end gap-2 w-full h-[180px] relative justify-center">
                {/* Bar 1: Entries */}
                <div className="relative group w-4">
                  <motion.div
                    className="bg-emerald-500 rounded-t-full w-full shadow-md shadow-emerald-500/10 cursor-pointer"
                    initial={{ height: 0 }}
                    animate={{ height: `${pt1Height}px` }}
                    transition={{ duration: 0.8, delay: idx * 0.1 }}
                  />
                  <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-slate-800 text-white text-[10px] py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-30 font-semibold font-mono">
                    {item.value.toFixed(2)}€
                  </div>
                </div>
                {/* Bar 2: Expenses */}
                <div className="relative group w-4">
                  <motion.div
                    className="bg-rose-500 rounded-t-full w-full shadow-md shadow-rose-500/10 cursor-pointer"
                    initial={{ height: 0 }}
                    animate={{ height: `${pt2Height}px` }}
                    transition={{ duration: 0.8, delay: idx * 0.1 + 0.05 }}
                  />
                  <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-slate-800 text-white text-[10px] py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-30 font-semibold font-mono">
                    {(item.value2 || 0).toFixed(2)}€
                  </div>
                </div>
              </div>
              <span className="text-[11px] font-bold text-slate-500 mt-2 truncate w-full text-center">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// 2. DONUT/PIE SECTOR DISTRIBUTION CHART (Expenses by Category / Incomes by Source)
export function CategoryPieChart({ data, title }: { data: ChartDataPoint[]; title: string }) {
  const total = data.reduce((acc, d) => acc + d.value, 0);
  const colorPalette = [
    '#3b82f6', '#f43f5e', '#10b981', '#f59e0b', '#8b5cf6', 
    '#ec4899', '#06b6d4', '#14b8a6', '#64748b', '#22c55e'
  ];

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col md:flex-row items-center gap-6">
      <div className="flex-1">
        <h3 className="font-display font-semibold text-slate-800 text-base mb-4">{title}</h3>
        <div className="space-y-2.5 max-h-[180px] overflow-y-auto pr-1">
          {data.map((item, idx) => {
            const percentage = total > 0 ? (item.value / total) * 100 : 0;
            const color = colorPalette[idx % colorPalette.length];
            return (
              <div key={idx} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 truncate pr-2">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
                  <span className="text-slate-600 font-medium truncate">{item.label}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0 font-mono font-bold text-slate-700">
                  <span>{item.value.toFixed(2)}€</span>
                  <span className="text-[10px] text-slate-400 font-medium">({percentage.toFixed(0)}%)</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      
      {/* SVG Ring Visual */}
      <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
          <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f1f5f9" strokeWidth="2.5" />
          {(() => {
            let accumulatedPercent = 0;
            return data.map((item, idx) => {
              const percentage = total > 0 ? (item.value / total) * 100 : 0;
              const color = colorPalette[idx % colorPalette.length];
              const strokeDasharray = `${percentage} ${100 - percentage}`;
              const strokeDashoffset = 100 - accumulatedPercent;
              accumulatedPercent += percentage;

              return (
                <circle
                  key={idx}
                  cx="18"
                  cy="18"
                  r="15.915"
                  fill="none"
                  stroke={color}
                  strokeWidth="3.2"
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  className="transition-all duration-1000"
                />
              );
            });
          })()}
        </svg>
        <div className="absolute flex flex-col items-center">
          <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Total</span>
          <span className="text-sm font-bold text-slate-800 font-mono">{total.toFixed(2)}€</span>
        </div>
      </div>
    </div>
  );
}

// 3. TREND/LINE CHART (Balance Monthly Evolution)
export function TrendLineChart({ data, title }: { data: ChartDataPoint[]; title: string }) {
  const maxVal = Math.max(...data.map(d => d.value), 100);
  const minVal = Math.min(...data.map(d => d.value), 0);
  const range = maxVal - minVal;
  
  const width = 400;
  const height = 150;
  const padding = 20;
  
  // Calculate SVG Points
  const points = data.map((d, i) => {
    const x = padding + (i / Math.max(data.length - 1, 1)) * (width - padding * 2);
    const y = height - padding - ((d.value - minVal) / (range || 1)) * (height - padding * 2);
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm col-span-1 md:col-span-2">
      <h3 className="font-display font-semibold text-slate-800 text-base mb-4">{title}</h3>
      <div className="relative w-full h-[180px]">
        {data.length < 2 ? (
          <div className="flex items-center justify-center h-full text-slate-400 text-xs">
            Not enough monthly data points to draw trend line.
          </div>
        ) : (
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
            {/* Horizontal Gridlines */}
            {[0, 0.25, 0.5, 0.75, 1].map((p, i) => {
              const yVal = height - padding - p * (height - padding * 2);
              const gridLabel = minVal + p * range;
              return (
                <g key={i}>
                  <line x1={padding} y1={yVal} x2={width - padding} y2={yVal} stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4 4" />
                  <text x={2} y={yVal + 3} className="text-[8px] fill-slate-400 font-bold font-mono">
                    {gridLabel.toFixed(0)}€
                  </text>
                </g>
              );
            })}
            
            {/* Glow under the curve */}
            <defs>
              <linearGradient id="gradient-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            {points && (
              <path
                d={`M ${padding},${height - padding} L ${points} L ${width - padding},${height - padding} Z`}
                fill="url(#gradient-area)"
              />
            )}

            {/* Line plot */}
            <motion.path
              d={`M ${points}`}
              fill="none"
              stroke="#3b82f6"
              strokeWidth="3.2"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
            />

            {/* Anchors and Labels */}
            {data.map((d, i) => {
              const x = padding + (i / (data.length - 1)) * (width - padding * 2);
              const y = height - padding - ((d.value - minVal) / (range || 1)) * (height - padding * 2);
              return (
                <g key={i} className="group cursor-pointer">
                  <circle cx={x} cy={y} r="5" className="fill-white stroke-blue-600 stroke-2 hover:r-7 transition-all" />
                  <text x={x} y={y - 10} textAnchor="middle" className="text-[9px] fill-blue-700 bg-slate-900 font-bold font-mono opacity-0 group-hover:opacity-100 transition-opacity">
                    {d.value.toFixed(0)}€
                  </text>
                  <text x={x} y={height - 2} textAnchor="middle" className="text-[9px] fill-slate-500 font-bold">
                    {d.label}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </div>
    </div>
  );
}
