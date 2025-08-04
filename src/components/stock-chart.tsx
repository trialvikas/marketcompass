'use client';

import { Line, LineChart, CartesianGrid, XAxis, YAxis, Tooltip, AreaChart, Area, ReferenceLine } from 'recharts';
import type { StockDataPoint } from '@/app/actions';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig
} from '@/components/ui/chart';
import { format } from 'date-fns';

interface StockChartProps {
  data: StockDataPoint[];
  ticker: string;
  period: '10 Year' | '30 Day';
}

const chartConfig = {
  price: {
    label: 'Price',
    color: 'hsl(var(--chart-1))',
  },
  bollinger: {
    label: 'Bollinger Bands',
    color: 'hsl(var(--chart-2))',
  }
} satisfies ChartConfig;

export function StockChart({ data, ticker, period }: StockChartProps) {
  const tickFormatter = (value: string) => {
    if (period === '10 Year') {
      return format(new Date(value), 'MMM yyyy');
    }
    return format(new Date(value), 'MMM d');
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{ticker} - {period} Price History</CardTitle>
        <CardDescription>
          An interactive chart showing the stock price trend.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[250px] sm:h-[350px] w-full">
          <LineChart
            accessibilityLayer
            data={data}
            margin={{
              top: 5,
              right: 10,
              left: 10,
              bottom: 5,
            }}
          >
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={tickFormatter}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => `$${value}`}
              domain={['dataMin', 'dataMax']}
            />
            <Tooltip
              cursor={{ strokeDasharray: '3 3' }}
              content={
                <ChartTooltipContent
                  indicator="dot"
                  labelFormatter={(label, payload) => {
                     if (payload && payload.length > 0) {
                         const point = payload[0].payload as StockDataPoint;
                         return format(new Date(point.date), 'PPP');
                     }
                     return label;
                  }}
                  formatter={(value) => `$${(value as number).toFixed(2)}`}
                />
              }
            />
            <Line
              dataKey="price"
              type="monotone"
              stroke="var(--color-price)"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
