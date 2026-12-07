import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  ComposedChart,
  LineChart,
  Line,
  Legend,
  Cell,
} from 'recharts';
import { formatINR } from '@/utils/formatters';

interface WaterfallDatum {
  label: string;
  amount: number;
  tone: 'gross' | 'deduction' | 'net';
}

export const NetRealisationWaterfallChart: React.FC<{
  data: WaterfallDatum[];
  height?: number;
}> = ({ data, height = 250 }) => (
  <div style={{ width: '100%', height }} aria-label="Per quintal net realisation deduction chart">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E7E0CF" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11, fill: '#3D4A40' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: '#3D4A40' }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v: number) => `₹${v}`}
          width={60}
        />
        <Tooltip
          contentStyle={{ borderRadius: '12px', borderColor: '#08090B24', fontSize: '12px' }}
          formatter={(value: number) => [`${formatINR(value)}/qtl`, 'Amount']}
        />
        <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
          {data.map((entry) => (
            <Cell
              key={entry.label}
              fill={
                entry.tone === 'net'
                  ? '#163828'
                  : entry.tone === 'deduction'
                    ? '#D97706'
                    : '#A8C9C8'
              }
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  </div>
);

interface ThreeWayDatum {
  option: string;
  netPerQuintal: number;
  estimatedProfit: number;
  isWinner: boolean;
}

export const ThreeWayComparisonChart: React.FC<{
  data: ThreeWayDatum[];
  height?: number;
}> = ({ data, height = 250 }) => (
  <div style={{ width: '100%', height }} aria-label="Sell now vs Store vs Another mandi profit chart">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E7E0CF" vertical={false} />
        <XAxis
          dataKey="option"
          tick={{ fontSize: 12, fill: '#08090B', fontWeight: 600 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: '#3D4A40' }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v: number) => `₹${Math.round(v / 1000)}k`}
          width={56}
        />
        <Tooltip
          contentStyle={{ borderRadius: '12px', borderColor: '#08090B24', fontSize: '12px' }}
          formatter={(value: number, name: string) => [
            formatINR(value),
            name === 'estimatedProfit' ? 'Est. Total Profit' : 'Net / Qtl',
          ]}
        />
        <Bar dataKey="estimatedProfit" name="Est. Total Profit" radius={[10, 10, 0, 0]}>
          {data.map((item) => (
            <Cell
              key={item.option}
              fill={item.isWinner ? '#CDF22B' : '#A8C9C8'}
              stroke="#08090B"
              strokeWidth={item.isWinner ? 1.5 : 0.75}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  </div>
);

interface CategorySpendDatum {
  category: string;
  amount: number;
}

export const ExpenseCategoryChart: React.FC<{
  data: CategorySpendDatum[];
  height?: number;
}> = ({ data, height = 250 }) => (
  <div style={{ width: '100%', height }} aria-label="Category-wise farm expenses bar chart">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 6, right: 20, left: 10, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E7E0CF" horizontal={false} />
        <XAxis
          type="number"
          tick={{ fontSize: 11, fill: '#3D4A40' }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v: number) => `₹${Math.round(v / 1000)}k`}
        />
        <YAxis
          type="category"
          dataKey="category"
          tick={{ fontSize: 11, fill: '#08090B', fontWeight: 600 }}
          axisLine={false}
          tickLine={false}
          width={118}
        />
        <Tooltip
          contentStyle={{ borderRadius: '12px', borderColor: '#08090B24', fontSize: '12px' }}
          formatter={(value: number) => [formatINR(value), 'Spent']}
        />
        <Bar dataKey="amount" fill="#163828" radius={[0, 8, 8, 0]} />
      </BarChart>
    </ResponsiveContainer>
  </div>
);

interface MonthlyTrendDatum {
  month: string;
  amount: number;
}

export const ExpenseTrendChart: React.FC<{
  data: MonthlyTrendDatum[];
  height?: number;
}> = ({ data, height = 250 }) => (
  <div style={{ width: '100%', height }} aria-label="Monthly farm expense trend chart">
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 4 }}>
        <defs>
          <linearGradient id="expenseTrendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#D97706" stopOpacity={0.32} />
            <stop offset="95%" stopColor="#D97706" stopOpacity={0.03} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#E7E0CF" vertical={false} />
        <XAxis
          dataKey="month"
          tick={{ fontSize: 12, fill: '#3D4A40' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: '#3D4A40' }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v: number) => `₹${Math.round(v / 1000)}k`}
          width={52}
        />
        <Tooltip
          contentStyle={{ borderRadius: '12px', borderColor: '#08090B24', fontSize: '12px' }}
          formatter={(value: number) => [formatINR(value), 'Monthly Expense']}
        />
        <Area
          type="monotone"
          dataKey="amount"
          stroke="#B45309"
          strokeWidth={2.5}
          fill="url(#expenseTrendFill)"
        />
      </AreaChart>
    </ResponsiveContainer>
  </div>
);

interface SeasonCropChartDatum {
  crop: string;
  cost: number;
  profitMid: number;
}

export const SeasonProfitComparisonChart: React.FC<{
  data: SeasonCropChartDatum[];
  height?: number;
}> = ({ data, height = 260 }) => (
  <div style={{ width: '100%', height }} aria-label="Season crop cost vs estimated net profit chart">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E7E0CF" vertical={false} />
        <XAxis dataKey="crop" tick={{ fontSize: 12, fill: '#08090B', fontWeight: 600 }} axisLine={false} tickLine={false} />
        <YAxis
          tick={{ fontSize: 11, fill: '#3D4A40' }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v: number) => `₹${Math.round(v / 1000)}k`}
          width={56}
        />
        <Tooltip
          contentStyle={{ borderRadius: '12px', borderColor: '#08090B24', fontSize: '12px' }}
          formatter={(value: number, name: string) => [formatINR(value), name]}
        />
        <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '6px' }} />
        <Bar dataKey="cost" name="Est. Cultivation Cost" fill="#A8C9C8" radius={[8, 8, 0, 0]} />
        <Bar dataKey="profitMid" name="Est. Net Profit (Mid)" fill="#163828" radius={[8, 8, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  </div>
);

interface RiskBarDatum {
  factor: string;
  score: number;
}

export const CropRiskBreakdownChart: React.FC<{
  data: RiskBarDatum[];
  height?: number;
}> = ({ data, height = 240 }) => (
  <div style={{ width: '100%', height }} aria-label="Crop 5-factor risk assessment bar chart">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 6, right: 18, left: 10, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E7E0CF" horizontal={false} />
        <XAxis
          type="number"
          domain={[0, 100]}
          tick={{ fontSize: 11, fill: '#3D4A40' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          type="category"
          dataKey="factor"
          tick={{ fontSize: 11, fill: '#08090B', fontWeight: 600 }}
          axisLine={false}
          tickLine={false}
          width={125}
        />
        <Tooltip
          contentStyle={{ borderRadius: '12px', borderColor: '#08090B24', fontSize: '12px' }}
          formatter={(value: number) => [`${value} / 100`, 'Demo Risk Score']}
        />
        <Bar dataKey="score" radius={[0, 8, 8, 0]}>
          {data.map((item) => (
            <Cell
              key={item.factor}
              fill={item.score <= 35 ? '#15803D' : item.score <= 62 ? '#D97706' : '#C2410C'}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  </div>
);

interface SixMonthPoint {
  month: string;
  modal: number;
  min: number;
  max: number;
  msp?: number;
}

export const MandiSixMonthLineChart: React.FC<{
  data: SixMonthPoint[];
  showMinMax?: boolean;
  showMsp?: boolean;
  height?: number;
}> = ({ data, showMinMax = true, showMsp = true, height = 270 }) => {
  const hasMsp = showMsp && data.some((d) => typeof d.msp === 'number');

  return (
    <div style={{ width: '100%', height }} aria-label="6-month mandi price trend line chart">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E7E0CF" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 12, fill: '#3D4A40' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: '#3D4A40' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => `₹${v}`}
            width={66}
            domain={['auto', 'auto']}
          />
          <Tooltip
            contentStyle={{
              borderRadius: '14px',
              borderColor: '#08090B24',
              fontSize: '12px',
              backgroundColor: '#FFFFFF',
            }}
            formatter={(value: number, name: string) => [`${formatINR(value)}/qtl`, name]}
          />
          <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
          <Line
            type="monotone"
            dataKey="modal"
            name="Modal Rate"
            stroke="#163828"
            strokeWidth={3}
            dot={{ r: 4, fill: '#CDF22B', stroke: '#163828', strokeWidth: 2 }}
            activeDot={{ r: 6 }}
          />
          {showMinMax ? (
            <Line
              type="monotone"
              dataKey="max"
              name="Max Rate"
              stroke="#D97706"
              strokeWidth={2}
              dot={{ r: 2.5 }}
            />
          ) : null}
          {showMinMax ? (
            <Line
              type="monotone"
              dataKey="min"
              name="Min Rate"
              stroke="#637166"
              strokeWidth={2}
              strokeDasharray="4 4"
              dot={{ r: 2.5 }}
            />
          ) : null}
          {hasMsp ? (
            <Line
              type="monotone"
              dataKey="msp"
              name="Govt MSP"
              stroke="#15803D"
              strokeWidth={2}
              strokeDasharray="6 3"
              dot={false}
            />
          ) : null}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

interface MandiTrendProps {
  data: { day: string; price: number; arrivals: number }[];
  height?: number;
}

export const MandiPriceTrendChart: React.FC<MandiTrendProps> = ({ data, height = 240 }) => (
  <div style={{ width: '100%', height }} aria-label="7-day mandi modal price trend chart">
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="mandiPriceFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#1E4D36" stopOpacity={0.28} />
            <stop offset="95%" stopColor="#1E4D36" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#E7E0CF" vertical={false} />
        <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#637166' }} axisLine={false} tickLine={false} />
        <YAxis
          tick={{ fontSize: 12, fill: '#637166' }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v: number) => `₹${v}`}
          width={62}
        />
        <Tooltip
          contentStyle={{
            borderRadius: '12px',
            borderColor: '#E7E0CF',
            fontSize: '12px',
          }}
          formatter={(value: number, name: string) => [
            name === 'price' ? `${formatINR(value)}/qtl` : `${value} T`,
            name === 'price' ? 'Modal Rate' : 'Arrivals',
          ]}
        />
        <Area
          type="monotone"
          dataKey="price"
          stroke="#163828"
          strokeWidth={2.5}
          fillOpacity={1}
          fill="url(#mandiPriceFill)"
        />
      </AreaChart>
    </ResponsiveContainer>
  </div>
);

interface CostBreakdownItem {
  name: string;
  amount: number;
}

export const ProfitCostBarChart: React.FC<{ data: CostBreakdownItem[]; height?: number }> = ({
  data,
  height = 250,
}) => (
  <div style={{ width: '100%', height }} aria-label="Crop cost and revenue breakdown chart">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E7E0CF" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#637166' }} axisLine={false} tickLine={false} />
        <YAxis
          tick={{ fontSize: 11, fill: '#637166' }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v: number) => `₹${Math.round(v / 1000)}k`}
          width={52}
        />
        <Tooltip
          contentStyle={{ borderRadius: '12px', borderColor: '#E7E0CF', fontSize: '12px' }}
          formatter={(value: number) => [formatINR(value), 'Amount']}
        />
        <Bar dataKey="amount" fill="#D97706" radius={[8, 8, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  </div>
);

interface WeatherChartItem {
  day: string;
  maxTempC: number;
  minTempC: number;
  rainProbPercent: number;
}

export const WeatherRainTempChart: React.FC<{ data: WeatherChartItem[]; height?: number }> = ({
  data,
  height = 240,
}) => (
  <div style={{ width: '100%', height }} aria-label="7-day temperature and rain probability chart">
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E7E0CF" vertical={false} />
        <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#637166' }} axisLine={false} tickLine={false} />
        <YAxis
          yAxisId="temp"
          tick={{ fontSize: 12, fill: '#637166' }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v: number) => `${v}°`}
          width={38}
        />
        <YAxis
          yAxisId="rain"
          orientation="right"
          domain={[0, 100]}
          tick={{ fontSize: 12, fill: '#637166' }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v: number) => `${v}%`}
          width={42}
        />
        <Tooltip
          contentStyle={{ borderRadius: '12px', borderColor: '#E7E0CF', fontSize: '12px' }}
        />
        <Bar yAxisId="rain" dataKey="rainProbPercent" name="Rain Prob (%)" fill="#BAE6FD" radius={[6, 6, 0, 0]} />
        <Line yAxisId="temp" type="monotone" dataKey="maxTempC" name="Max Temp (°C)" stroke="#D97706" strokeWidth={2.5} dot={{ r: 3 }} />
        <Line yAxisId="temp" type="monotone" dataKey="minTempC" name="Min Temp (°C)" stroke="#163828" strokeWidth={2} dot={{ r: 3 }} />
      </ComposedChart>
    </ResponsiveContainer>
  </div>
);
