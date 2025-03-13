import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { UserLayout } from "@/components/layout/user-layout";
import { useLoans } from "@/hooks/use-loans";
import { useTransactions } from "@/hooks/use-transactions";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { 
  ArrowLeft,
  FileText, 
  Calendar, 
  DollarSign, 
  CreditCard, 
  Clock, 
  AlertCircle,
  Download,
  CheckCircle,
  Loader2
} from "lucide-react";

export default function LoanDetails() {
  const [_, navigate] = useLocation();
  const [match, params] = useRoute("/loans/:id");
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");
  
  const { loans, isLoading: loansLoading } = useLoans();
  const { transactions, isLoading: transactionsLoading } = useTransactions();
  
  if (!match) {
    navigate("/loans");
    return null;
  }
  
  const loanId = parseInt(params.id);
  const loan = loans?.find(l => l.id === loanId);
  const loanTransactions = transactions?.filter(t => t.loanId === loanId);
  
  // Function to make a payment
  const makePaymentMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/loans/${loanId}/payment`, {});
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Payment successful",
        description: "Your EMI payment has been processed.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Payment failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Handle make payment
  const handleMakePayment = () => {
    makePaymentMutation.mutate();
  };
  
  // Loading state
  if (loansLoading) {
    return (
      <UserLayout title="Loan Details">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </UserLayout>
    );
  }
  
  // Not found state
  if (!loan) {
    return (
      <UserLayout title="Loan Details">
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <AlertCircle className="h-16 w-16 text-gray-300 dark:text-gray-600 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Loan not found</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            The loan you're looking for doesn't exist or you don't have access to it.
          </p>
          <Button onClick={() => navigate("/loans")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Loans
          </Button>
        </div>
      </UserLayout>
    );
  }
  
  // Get loan status badge
  const getLoanStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge variant="success">Approved</Badge>;
      case "pending":
        return <Badge variant="warning">Pending</Badge>;
      case "rejected":
        return <Badge variant="destructive">Rejected</Badge>;
      case "completed":
        return <Badge variant="outline">Completed</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };
  
  // Format date
  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A";
    
    return new Date(dateString).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };
  
  return (
    <UserLayout title="Loan Details">
      <div className="mb-6">
        <Button variant="ghost" onClick={() => navigate("/loans")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Loans
        </Button>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Details */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="flex items-center">
                    Loan {loan.loanId} {getLoanStatusBadge(loan.status)}
                  </CardTitle>
                  <CardDescription>
                    Applied on {formatDate(loan.applicationDate)}
                  </CardDescription>
                </div>
                
                {loan.status === "approved" && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button>
                        <DollarSign className="mr-2 h-4 w-4" />
                        Make Payment
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Confirm EMI Payment</AlertDialogTitle>
                        <AlertDialogDescription>
                          You are about to make an EMI payment of ${loan.emiAmount.toLocaleString()} for loan {loan.loanId}.
                          This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={handleMakePayment}
                          disabled={makePaymentMutation.isPending}
                        >
                          {makePaymentMutation.isPending ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Processing...
                            </>
                          ) : (
                            "Confirm Payment"
                          )}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </div>
            </CardHeader>
            
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="mb-6">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="payments">Payments</TabsTrigger>
                  <TabsTrigger value="documents">Documents</TabsTrigger>
                </TabsList>
                
                <TabsContent value="overview">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Loan Details</h3>
                      <ul className="space-y-2">
                        <li className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-300">Loan Amount</span>
                          <span className="font-medium text-gray-900 dark:text-white">${loan.amount.toLocaleString()}</span>
                        </li>
                        <li className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-300">Purpose</span>
                          <span className="font-medium text-gray-900 dark:text-white capitalize">{loan.purpose}</span>
                        </li>
                        <li className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-300">Term</span>
                          <span className="font-medium text-gray-900 dark:text-white">{loan.term} months</span>
                        </li>
                        <li className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-300">Interest Rate</span>
                          <span className="font-medium text-gray-900 dark:text-white">{loan.interestRate}%</span>
                        </li>
                        <li className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-300">Monthly EMI</span>
                          <span className="font-medium text-gray-900 dark:text-white">${loan.emiAmount.toLocaleString()}</span>
                        </li>
                        <li className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-300">Total Repayment</span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            ${(loan.emiAmount * loan.term).toLocaleString()}
                          </span>
                        </li>
                      </ul>
                    </div>
                    
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Timeline</h3>
                      <ul className="space-y-4">
                        <li className="flex">
                          <div className="mr-3 flex items-center">
                            <div className="h-5 w-5 rounded-full bg-green-500 flex items-center justify-center">
                              <CheckCircle className="h-3 w-3 text-white" />
                            </div>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">Application Submitted</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{formatDate(loan.applicationDate)}</p>
                          </div>
                        </li>
                        
                        {loan.status === "approved" || loan.status === "rejected" ? (
                          <li className="flex">
                            <div className="mr-3 flex items-center">
                              <div className={`h-5 w-5 rounded-full ${loan.status === "approved" ? "bg-green-500" : "bg-red-500"} flex items-center justify-center`}>
                                {loan.status === "approved" ? (
                                  <CheckCircle className="h-3 w-3 text-white" />
                                ) : (
                                  <AlertCircle className="h-3 w-3 text-white" />
                                )}
                              </div>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900 dark:text-white">
                                {loan.status === "approved" ? "Application Approved" : "Application Rejected"}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">{formatDate(loan.approvalDate)}</p>
                            </div>
                          </li>
                        ) : (
                          <li className="flex">
                            <div className="mr-3 flex items-center">
                              <div className="h-5 w-5 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center">
                                <Clock className="h-3 w-3 text-white" />
                              </div>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900 dark:text-white">Application Under Review</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">Awaiting decision</p>
                            </div>
                          </li>
                        )}
                        
                        {loan.status === "completed" && (
                          <li className="flex">
                            <div className="mr-3 flex items-center">
                              <div className="h-5 w-5 rounded-full bg-green-500 flex items-center justify-center">
                                <CheckCircle className="h-3 w-3 text-white" />
                              </div>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900 dark:text-white">Loan Completed</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">{formatDate(loan.completionDate)}</p>
                            </div>
                          </li>
                        )}
                      </ul>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="payments">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200 dark:border-gray-700">
                          <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Date</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Type</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Description</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Amount</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {transactionsLoading ? (
                          <tr>
                            <td colSpan={5} className="py-8 text-center">
                              <Loader2 className="h-6 w-6 animate-spin text-primary mx-auto" />
                            </td>
                          </tr>
                        ) : loanTransactions && loanTransactions.length > 0 ? (
                          loanTransactions.map(transaction => (
                            <tr key={transaction.id} className="border-b border-gray-200 dark:border-gray-700">
                              <td className="py-3 px-4 text-gray-900 dark:text-white">
                                {new Date(transaction.transactionDate).toLocaleDateString()}
                              </td>
                              <td className="py-3 px-4 text-gray-900 dark:text-white capitalize">{transaction.type}</td>
                              <td className="py-3 px-4 text-gray-900 dark:text-white">{transaction.description}</td>
                              <td className="py-3 px-4 text-gray-900 dark:text-white font-mono">
                                ${transaction.amount.toLocaleString()}
                              </td>
                              <td className="py-3 px-4 text-gray-900 dark:text-white capitalize">{transaction.status}</td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={5} className="py-8 text-center text-gray-500 dark:text-gray-400">
                              No payment transactions found for this loan
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </TabsContent>
                
                <TabsContent value="documents">
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <FileText className="h-16 w-16 text-gray-300 dark:text-gray-600 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Loan Documents</h3>
                    <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md">
                      {loan.documentUrl ? (
                        "You can download your loan documents from here."
                      ) : (
                        "No documents uploaded for this loan yet."
                      )}
                    </p>
                    {loan.documentUrl && (
                      <Button>
                        <Download className="mr-2 h-4 w-4" />
                        Download Documents
                      </Button>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
        
        {/* Sidebar */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Loan Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600 dark:text-gray-300">Loan Status</span>
                    <span>{getLoanStatusBadge(loan.status)}</span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600 dark:text-gray-300">Loan ID</span>
                    <span className="font-medium text-gray-900 dark:text-white">{loan.loanId}</span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600 dark:text-gray-300">Total Amount</span>
                    <span className="font-medium text-gray-900 dark:text-white">${loan.amount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-300">Monthly EMI</span>
                    <span className="font-medium text-gray-900 dark:text-white">${loan.emiAmount.toLocaleString()}</span>
                  </div>
                </div>
                
                {loan.status === "approved" && (
                  <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <h3 className="font-medium text-gray-900 dark:text-white mb-2">Payment Details</h3>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-gray-600 dark:text-gray-300">Next Payment</span>
                      <span className="font-medium text-gray-900 dark:text-white">${loan.emiAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-gray-600 dark:text-gray-300">Due Date</span>
                      <span className="font-medium text-gray-900 dark:text-white">28 Sep, 2023</span>
                    </div>
                    <Button 
                      className="w-full"
                      onClick={handleMakePayment}
                      disabled={makePaymentMutation.isPending}
                    >
                      {makePaymentMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <DollarSign className="mr-2 h-4 w-4" />
                          Make Payment
                        </>
                      )}
                    </Button>
                  </div>
                )}
                
                {loan.status === "pending" && (
                  <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                    <h3 className="font-medium text-gray-900 dark:text-white mb-2">Application Status</h3>
                    <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">
                      Your loan application is currently under review. We'll notify you once a decision is made.
                    </p>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-300">Applied On</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {formatDate(loan.applicationDate)}
                      </span>
                    </div>
                  </div>
                )}
                
                {loan.status === "rejected" && (
                  <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                    <h3 className="font-medium text-gray-900 dark:text-white mb-2">Application Rejected</h3>
                    <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">
                      We're sorry, but your loan application was rejected. Please contact support for more information.
                    </p>
                    <Button variant="outline" className="w-full">
                      Contact Support
                    </Button>
                  </div>
                )}
                
                {loan.status === "completed" && (
                  <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <h3 className="font-medium text-gray-900 dark:text-white mb-2">Loan Completed</h3>
                    <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">
                      Congratulations! This loan has been fully repaid.
                    </p>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-300">Completion Date</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {formatDate(loan.completionDate)}
                      </span>
                    </div>
                  </div>
                )}
                
                <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <h3 className="font-medium text-gray-900 dark:text-white mb-2">Need Help?</h3>
                  <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">
                    If you have any questions or need assistance with this loan, our support team is here to help.
                  </p>
                  <Button variant="outline" className="w-full">
                    Contact Support
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </UserLayout>
  );
}
