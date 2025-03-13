import { ArrowDown, ArrowUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  iconBgColor: string;
  changeValue?: string | number;
  changeText?: string;
  changeDirection?: 'up' | 'down' | 'neutral';
}

export function StatsCard({
  title,
  value,
  icon,
  iconBgColor,
  changeValue,
  changeText,
  changeDirection = 'neutral'
}: StatsCardProps) {
  return (
    <Card className="transition-all duration-200 hover:shadow-md">
      <CardContent className="p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className={cn(
              "flex items-center justify-center h-12 w-12 rounded-lg",
              iconBgColor
            )}>
              {icon}
            </div>
          </div>
          <div className="ml-4">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</h3>
            <p className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white font-mono">{value}</p>
          </div>
        </div>
        
        {changeValue && (
          <div className="mt-4 flex items-center text-sm">
            <span className={cn(
              "font-medium flex items-center",
              {
                "text-green-500": changeDirection === 'up',
                "text-red-500": changeDirection === 'down',
                "text-gray-500 dark:text-gray-400": changeDirection === 'neutral'
              }
            )}>
              {changeDirection === 'up' && <ArrowUp className="mr-1 h-4 w-4" />}
              {changeDirection === 'down' && <ArrowDown className="mr-1 h-4 w-4" />}
              {changeValue}
            </span>
            {changeText && <span className="text-gray-500 dark:text-gray-400 ml-2">{changeText}</span>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
