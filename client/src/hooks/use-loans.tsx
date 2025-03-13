import { useQuery, useMutation } from "@tanstack/react-query";
import { Loan } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export function useLoans() {
  const { toast } = useToast();
  
  // Fetch all loans
  const { data: loans, isLoading, error, refetch } = useQuery<Loan[], Error>({
    queryKey: ["/api/loans"],
    refetchOnWindowFocus: false,
  });

  // Update loan status
  const updateLoanStatus = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const res = await apiRequest("PATCH", `/api/loans/${id}`, { status });
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Loan status updated",
        description: "The loan status has been successfully updated.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/loans"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update loan status",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Get loan by ID
  const getLoanById = (id?: number) => {
    if (!id || !loans) return undefined;
    return loans.find(loan => loan.id === id);
  };

  return {
    loans,
    isLoading,
    error,
    refetch,
    updateLoanStatus,
    getLoanById,
  };
}
