import { useQuery } from "@tanstack/react-query";
import { Transaction } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useTransactions() {
  const { toast } = useToast();
  
  // Fetch all transactions
  const { data: transactions, isLoading, error, refetch } = useQuery<Transaction[], Error>({
    queryKey: ["/api/transactions"],
    refetchOnWindowFocus: false,
    onError: (error: Error) => {
      toast({
        title: "Error fetching transactions",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Get transactions by loan ID
  const getTransactionsByLoanId = (loanId?: number) => {
    if (!loanId || !transactions) return [];
    return transactions.filter(transaction => transaction.loanId === loanId);
  };

  // Get transactions by user ID
  const getTransactionsByUserId = (userId?: number) => {
    if (!userId || !transactions) return [];
    return transactions.filter(transaction => transaction.userId === userId);
  };

  return {
    transactions,
    isLoading,
    error,
    refetch,
    getTransactionsByLoanId,
    getTransactionsByUserId,
  };
}
