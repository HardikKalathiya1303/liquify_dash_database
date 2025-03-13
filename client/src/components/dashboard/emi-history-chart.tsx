import { useEffect, useState } from "react";
import { ChartCard } from "@/components/dashboard/chart-card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface EMIHistoryChartProps {
  data?: Array<{
    month: string;
    amount: number;
  }>;
  isLoading?: boolean;
}

export function EMIHistoryChart({ data, isLoading = false }: EMIHistoryChartProps) {
  const [timeRange, setTimeRange] = useState("6m");
  const [filteredData, setFilteredData] = useState(data || []);

  // Update filtered data when time range or data changes
  useEffect(() => {
    if (!data) return;

    let filteredItems;
    switch (timeRange) {
      case "1y":
        filteredItems = data;
        break;
      case "6m":
        filteredItems = data.slice(-6);
        break;
      case "3m":
        filteredItems = data.slice(-3);
        break;
      default:
        filteredItems = data;
    }

    setFilteredData(filteredItems);
  }, [data, timeRange]);

  // Custom Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700 rounded shadow-md">
          <p className="text-sm font-medium text-gray-900 dark:text-white">{label}</p>
          <p className="text-sm text-primary font-mono">
            ${payload[0].value.toLocaleString()}
          </p>
        </div>
      );
    }
    return null;
  };

  // Time range selector
  const TimeRangeSelector = (
    <Select value={timeRange} onValueChange={setTimeRange}>
      <SelectTrigger className="w-36">
        <SelectValue placeholder="Select Range" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="3m">Last 3 Months</SelectItem>
        <SelectItem value="6m">Last 6 Months</SelectItem>
        <SelectItem value="1y">Last Year</SelectItem>
      </SelectContent>
    </Select>
  );

  if (isLoading) {
    return (
      <ChartCard title="EMI History" action={TimeRangeSelector}>
        <div className="h-60">
          <Skeleton className="h-full w-full" />
        </div>
      </ChartCard>
    );
  }

  return (
    <ChartCard title="EMI History" action={TimeRangeSelector}>
      <div className="h-60">
        {filteredData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={filteredData}
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(107, 114, 128, 0.2)" />
              <XAxis 
                dataKey="month" 
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={{ stroke: 'rgba(107, 114, 128, 0.2)' }}
              />
              <YAxis 
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => `$${value}`}
                tickLine={false}
                axisLine={{ stroke: 'rgba(107, 114, 128, 0.2)' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="amount"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={{ r: 4, fill: "hsl(var(--primary))", stroke: "white", strokeWidth: 2 }}
                activeDot={{ r: 6, fill: "hsl(var(--primary))", stroke: "white", strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-gray-500 dark:text-gray-400">
            No EMI history data available
          </div>
        )}
      </div>
    </ChartCard>
  );
}
