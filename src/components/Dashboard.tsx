import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  TrendingUp,
  ShoppingBag,
  Globe,
  ChevronRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';
import { View } from '../types';
import {
  storage,
  DashboardRange,
  getPeriodLabelsAndWeights,
  distributeSalesAndRevenue
} from '../lib/storage';

interface DashboardProps {
  setView: (view: View) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ setView }) => {
  const [activeRange, setActiveRange] = useState<DashboardRange>('7dias');
  const [dbStats, setDbStats] = useState(storage.getStats());
  const [config, setConfig] = useState(storage.getDashboardConfig());

  const refreshData = () => {
    setDbStats(storage.getStats());
    setConfig(storage.getDashboardConfig());
  };

  useEffect(() => {
    refreshData();
    window.addEventListener('dashboard-refresh', refreshData);
    return () => window.removeEventListener('dashboard-refresh', refreshData);
  }, [activeRange]);

  const currentPrice = storage.getSalePrice();
  const periodData = dbStats[activeRange];
  const currentTotal =
    typeof periodData.unitPrice === 'number'
      ? Math.round(periodData.sold * periodData.unitPrice * 100) / 100
      : typeof periodData.revenue === 'number'
      ? periodData.revenue
      : periodData.sold * currentPrice;
  const currentStructures = periodData.structures;
  const conversionRate =
    typeof periodData.conversionRate === 'number'
      ? periodData.conversionRate
      : currentStructures > 0
      ? Math.round((periodData.sold / currentStructures) * 100)
      : 0;

  const getChartData = () => {
    const { labels, weights } = getPeriodLabelsAndWeights(activeRange);
    const soldCount = periodData.sold;

    const customPoints = periodData.chartPoints;
    const hasCustomPoints =
      Array.isArray(customPoints) && customPoints.length === labels.length;

    const distributed = hasCustomPoints
      ? customPoints.map((v) => {
          const val = Math.max(0, Number(v) || 0);
          return {
            value: val,
            sales: val > 0 && soldCount > 0 ? Math.max(1, Math.round((val / Math.max(currentTotal, 1)) * soldCount)) : 0
          };
        })
      : distributeSalesAndRevenue(currentTotal, soldCount, weights);

    let runningTotal = 0;

    return labels.map((label, idx) => {
      const pointValue = distributed[idx]?.value || 0;
      const pointSales = distributed[idx]?.sales || 0;
      runningTotal = Math.round((runningTotal + pointValue) * 100) / 100;

      return {
        time: label,
        value: pointValue,
        cumulative: runningTotal,
        sales: pointSales,
      };
    });
  };

  const chartData = getChartData();
  const peakValue = chartData.reduce((max, item) => Math.max(max, item.value), 0);
  const averageTicket = periodData.sold > 0 ? currentTotal / periodData.sold : 0;

  const formatBRL = (val: number, compact = false) => {
    if (compact) {
      if (val >= 1000) {
        const k = val / 1000;
        return `R$ ${Number.isInteger(k) ? k : k.toFixed(1).replace('.', ',')}k`;
      }
      return `R$ ${val.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}`;
    }
    return `R$ ${val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const ranges: { id: DashboardRange; label: string }[] = [
    { id: 'hoje', label: 'Hoje' },
    { id: '7dias', label: '7 dias' },
    { id: '30dias', label: '30 dias' },
    { id: 'sempre', label: 'Tudo' },
  ];

  return (
    <div className="flex flex-col space-y-6 w-full pb-12">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            {config.title}
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            {config.subtitle}
          </p>
        </div>

        {/* Apple Segmented Control */}
        <div className="flex p-1 bg-zinc-900 border border-white/[0.08] rounded-xl shrink-0">
          {ranges.map((range) => (
            <button
              key={range.id}
              onClick={() => setActiveRange(range.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                activeRange === range.id
                  ? 'bg-blue-600 text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="p-6 bg-zinc-900 border border-white/[0.08] rounded-2xl"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-zinc-400">
              {config.kpi1Label}
            </span>
            <ShoppingBag size={16} className="text-blue-500" />
          </div>
          <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight tabular-nums">
            {formatBRL(currentTotal)}
          </h3>
          <p className="text-xs text-zinc-500 mt-2">
            {config.kpi1Caption}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: 0.04 }}
          className="p-6 bg-zinc-900 border border-white/[0.08] rounded-2xl"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-zinc-400">
              {config.kpi2Label}
            </span>
            <Globe size={16} className="text-zinc-400" />
          </div>
          <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight tabular-nums">
            {currentStructures}
          </h3>
          <p className="text-xs text-zinc-500 mt-2">
            {config.kpi2Caption}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: 0.08 }}
          className="p-6 bg-zinc-900 border border-white/[0.08] rounded-2xl"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-zinc-400">
              {config.kpi3Label}
            </span>
            <TrendingUp size={16} className="text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight tabular-nums">
              {periodData.sold}
            </h3>
            <span className="text-xs font-medium text-zinc-400 tabular-nums">
              ({conversionRate}%)
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-2">
            {config.kpi3Caption}
          </p>
        </motion.div>
      </div>

      {/* Main Revenue Chart */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="bg-zinc-900 border border-white/[0.08] rounded-2xl p-5 sm:p-7"
      >
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-5 border-b border-white/[0.06]">
          <div>
            <h2 className="text-lg font-semibold text-white tracking-tight">
              {config.chartTitle}
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              {config.chartSubtitle}
            </p>
          </div>

          <div className="flex items-center gap-5 text-xs">
            <div>
              <span className="text-zinc-500 block">Ticket médio</span>
              <span className="font-semibold text-zinc-200 tabular-nums">
                {formatBRL(averageTicket)}
              </span>
            </div>
            <div className="h-6 w-px bg-white/[0.08]" />
            <div>
              <span className="text-zinc-500 block">Maior pico</span>
              <span className="font-semibold text-zinc-200 tabular-nums">
                {formatBRL(peakValue)}
              </span>
            </div>
          </div>
        </div>

        <div className="h-[280px] sm:h-[310px] w-full overflow-hidden" key={activeRange}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 12, right: 16, left: 2, bottom: 16 }}>
              <defs>
                <linearGradient id="panelSalesGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0a84ff" stopOpacity={0.32} />
                  <stop offset="65%" stopColor="#0a84ff" stopOpacity={0.08} />
                  <stop offset="100%" stopColor="#0a84ff" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#2c2c2e" />
              <XAxis
                dataKey="time"
                interval={0}
                axisLine={{ stroke: '#2c2c2e' }}
                tickLine={false}
                padding={{ left: 14, right: 14 }}
                tick={(props) => {
                  const { x, y, payload, index } = props;
                  const label = payload.value;
                  const total = chartData.length;
                  const textAnchor = index === 0 ? 'start' : index === total - 1 ? 'end' : 'middle';
                  const dx = index === 0 ? -4 : index === total - 1 ? 4 : 0;

                  return (
                    <g transform={`translate(${x},${y})`}>
                      <text
                        x={dx}
                        y={0}
                        dy={16}
                        textAnchor={textAnchor}
                        fill="#8e8e93"
                        className="text-[11px] font-medium select-none"
                      >
                        {label}
                      </text>
                    </g>
                  );
                }}
              />
              <YAxis
                width={64}
                axisLine={false}
                tickLine={false}
                tickCount={5}
                domain={[0, (dataMax: number) => (dataMax > 0 ? Math.ceil(dataMax * 1.15) : 2000)]}
                tickFormatter={(val: number) => formatBRL(val, true)}
                tick={{ fill: '#8e8e93', fontSize: 11, fontWeight: 500 }}
              />
              <Tooltip
                cursor={{ stroke: '#0a84ff', strokeWidth: 1, strokeDasharray: '4 4' }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-zinc-900/95 backdrop-blur-xl border border-white/10 px-4 py-3 rounded-xl shadow-2xl min-w-[190px] space-y-2">
                        <div className="flex items-center justify-between border-b border-white/[0.08] pb-1.5">
                          <span className="text-xs font-medium text-zinc-300">
                            {data.time}
                          </span>
                          <span className="text-xs font-medium text-blue-400 tabular-nums">
                            {data.sales} {Number(data.sales) === 1 ? 'venda' : 'vendas'}
                          </span>
                        </div>
                        <div className="space-y-1 text-xs">
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-zinc-400">No período</span>
                            <span className="font-semibold text-white tabular-nums">
                              {formatBRL(Number(data.value))}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-zinc-500">Acumulado</span>
                            <span className="font-medium text-zinc-300 tabular-nums">
                              {formatBRL(Number(data.cumulative))}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#0a84ff"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#panelSalesGrad)"
                dot={{ r: 3, fill: '#1c1c1e', stroke: '#0a84ff', strokeWidth: 2 }}
                activeDot={{ r: 5, fill: '#0a84ff', stroke: '#1c1c1e', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Single Clean Shortcut Card */}
      {config.showShortcutCard && (
        <button
          onClick={() => setView('approaches')}
          className="w-full text-left p-5 sm:p-6 bg-zinc-900 border border-white/[0.08] hover:border-blue-500/40 rounded-2xl transition-colors group flex items-center justify-between gap-4"
        >
          <div>
            <h3 className="text-base font-semibold text-white group-hover:text-blue-400 transition-colors">
              {config.shortcutTitle}
            </h3>
            <p className="text-sm text-zinc-400 mt-0.5">
              {config.shortcutSubtitle}
            </p>
          </div>
          <ChevronRight size={18} className="text-zinc-500 group-hover:text-blue-400 transition-colors shrink-0" />
        </button>
      )}
    </div>
  );
};

export default Dashboard;
