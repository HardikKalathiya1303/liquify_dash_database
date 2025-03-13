import { ChartCard } from "@/components/dashboard/chart-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocation } from "wouter";
import { Transaction } from "@shared/schema";
import {
  CreditCard,
  ArrowDownLeft,
  BanknoteIcon,
  FileText,
  AlertCircle
} from "lucide-react";

interface TransactionListProps {
  transactions?: Transaction[];
  isLoading?: boolean;
  isUserAdmin?: boolean;
}

export function TransactionList({ 
  transactions, 
  isLoading = false, 
  isUserAdmin = false 
}: TransactionListProps) {
  const [_, navigate] = useLocation();

  // Handle view all button click
  const handleViewAll = () => {
    navigate(isUserAdmin ? "/admin/transactions" : "/transactions");
  };

  // Get icon for transaction type
  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "payment":
        return (
          <div className="bg-green-50 dark:bg-green-900/20 h-10 w-10 rounded-lg flex items-center justify-center">
            <CreditCard className="h-5 w-5 text-green-500" />
          </div>
        );
      case "disbursement":
        return (
          <div className="bg-blue-50 dark:bg-blue-900/20 h-10 w-10 rounded-lg flex items-center justify-center">
            <BanknoteIcon className="h-5 w-5 text-blue-500" />
          </div>
        );
      case "fee":
        return (
          <div className="bg-amber-50 dark:bg-amber-900/20 h-10 w-10 rounded-lg flex items-center justify-center">
            <FileText className="h-5 w-5 text-amber-500" />
          </div>
        );
      default:
        return (
          <div className="bg-gray-50 dark:bg-gray-800 h-10 w-10 rounded-lg flex items-center justify-center">
            <AlertCircle className="h-5 w-5 text-gray-500" />
          </div>
        );
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Format amount with +/- sign and color class
  const formatAmount = (amount: number, type: string) => {
    const isCredit = type === "disbursement";
    const amountText = isCredit ? `+$${amount.toLocaleString()}` : `-$${amount.toLocaleString()}`;
    const colorClass = isCredit ? "text-blue-500" : "text-green-500";
    
    return (
      <p className={`text-sm font-medium ${colorClass}`}>
        {amountText}
      </p>
    );
  };

  // Get status text
  const getStatusText = (status: string) => {
    switch (status) {
      case "completed":
        return "Paid";
      case "processed":
        return "Processed";
      case "pending":
        return "Pending";
      default:
        return status;
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <ChartCard 
        title="Recent Transactions" 
        action={<Button variant="link" onClick={handleViewAll}>View All</Button>}
      >
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      </ChartCard>
    );
  }

  return (
    <ChartCard 
      title="Recent Transactions" 
      action={<Button variant="link" onClick={handleViewAll}>View All</Button>}
    >
      <div className="divide-y divide-gray-200 dark:divide-gray-700">
        {transactions && transactions.length > 0 ? (
          transactions.map((transaction) => (
            <div 
              key={transaction.id} 
              className="px-1 py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  {getTransactionIcon(transaction.type)}
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {transaction.description.split(" - ")[0]}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {formatDate(transaction.transactionDate)} • {transaction.description.split(" - ")[1] || ""}
                  </p>
                </div>
              </div>
              <div className="text-right">
                {formatAmount(transaction.amount, transaction.type)}
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {getStatusText(transaction.status)}
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className="py-8 text-center text-gray-500 dark:text-gray-400">
            No transactions found
          </div>
        )}
      </div>
    </ChartCard>
  );
}
