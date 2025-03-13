import { useState } from "react";
import { BarChart } from "@/components/ui/chart";
import { ChartCard } from "@/components/dashboard/chart-card";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

interface SpendingVsRepaymentsProps {
  isLoading?: boolean;
}

export function SpendingVsRepayments({ isLoading = false }: SpendingVsRepaymentsProps) {
  const [timeRange, setTimeRange] = useState("6m");
  
  // Sample data for the chart
  // In a real app, this would come from the API based on the user's actual data
  const chartData = [
    { month: "Apr", spending: 2800, repayments: 420 },
    { month: "May", spending: 3200, repayments: 420 },
    { month: "Jun", spending: 2400, repayments: 420 },
    { month: "Jul", spending: 3800, repayments: 420 },
    { month: "Aug", spending: 2600, repayments: 845 },
    { month: "Sep", spending: 3400, repayments: 845 },
  ];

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
      <ChartCard title="Spending vs Repayments" action={TimeRangeSelector}>
        <div className="h-72">
          <Skeleton className="h-full w-full" />
        </div>
      </ChartCard>
    );
  }

  return (
    <ChartCard title="Spending vs Repayments" action={TimeRangeSelector}>
      <div className="h-72">
        <BarChart
          data={chartData}
          index="month"
          categories={["spending", "repayments"]}
          colors={["primary", "success"]}
          valueFormatter={(value) => `$${value.toLocaleString()}`}
          yAxisWidth={65}
          showLegend={true}
          showGridLines={true}
          showAnimation={true}
          startEndOnly={false}
          showXAxis={true}
          showYAxis={true}
        />
      </div>
      <div className="mt-4 flex items-center justify-center gap-8">
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full bg-primary mr-2"></div>
          <span className="text-sm text-gray-700 dark:text-gray-300">Spending</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full bg-green-500 mr-2"></div>
          <span className="text-sm text-gray-700 dark:text-gray-300">Repayments</span>
        </div>
      </div>
    </ChartCard>
  );
}
