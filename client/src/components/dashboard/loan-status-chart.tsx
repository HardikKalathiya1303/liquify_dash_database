import { useState, useEffect, useRef } from "react";
import { ChartCard } from "@/components/dashboard/chart-card";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { useTheme } from "@/hooks/use-theme";
import { Skeleton } from "@/components/ui/skeleton";

// Chart colors for different statuses
const COLORS = {
  approved: "hsl(var(--primary))",
  pending: "hsl(var(--warning))",
  rejected: "hsl(var(--destructive))",
  completed: "hsl(var(--success))"
};

interface LoanStatusDataItem {
  name: string;
  value: number;
  color: string;
}

interface LoanStatusChartProps {
  data?: {
    approved: number;
    pending: number;
    rejected: number;
    completed: number;
  };
  isLoading?: boolean;
}

export function LoanStatusChart({ data, isLoading = false }: LoanStatusChartProps) {
  const { theme } = useTheme();
  const [chartData, setChartData] = useState<LoanStatusDataItem[]>([]);
  
  // Process data when it changes
  useEffect(() => {
    if (data) {
      const processedData = [
        { name: "Approved", value: data.approved, color: COLORS.approved },
        { name: "Pending", value: data.pending, color: COLORS.pending },
        { name: "Rejected", value: data.rejected, color: COLORS.rejected },
        { name: "Completed", value: data.completed, color: COLORS.completed }
      ];
      
      // Filter out zero values
      const filteredData = processedData.filter(item => item.value > 0);
      setChartData(filteredData);
    }
  }, [data]);

  // Custom tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-2 border border-gray-200 dark:border-gray-700 rounded shadow-md">
          <p className="text-sm font-medium">{`${payload[0].name}: ${payload[0].value}`}</p>
        </div>
      );
    }
    return null;
  };

  if (isLoading) {
    return (
      <ChartCard title="Loan Status">
        <div className="h-60">
          <Skeleton className="h-full w-full" />
        </div>
      </ChartCard>
    );
  }

  return (
    <ChartCard title="Loan Status">
      <div className="h-60">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-gray-500 dark:text-gray-400">
            No loan data available
          </div>
        )}
      </div>
      
      <div className="mt-4 grid grid-cols-2 gap-2">
        {chartData.map((item, index) => (
          <div key={index} className="flex items-center">
            <span 
              className="w-3 h-3 rounded-full mr-2" 
              style={{ backgroundColor: item.color }}
            />
            <span className="text-sm text-gray-700 dark:text-gray-300">
              {`${item.name} (${item.value})`}
            </span>
          </div>
        ))}
      </div>
    </ChartCard>
  );
}
