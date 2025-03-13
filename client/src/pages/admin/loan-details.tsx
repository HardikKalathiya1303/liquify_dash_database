import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { AdminLayout } from "@/components/layout/admin-layout";
import { useLoans } from "@/hooks/use-loans";
import { useUsers } from "@/hooks/use-users";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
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
  XCircle,
  Loader2,
  User
} from "lucide-react";

export default function AdminLoanDetails() {
  const [_, navigate] = useLocation();
  const [match, params] = useRoute("/admin/loans/:id");
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");
  const [rejectionReason, setRejectionReason] = useState("");
  const [interestRate, setInterestRate] = useState("");
  
  const { loans, isLoading: loansLoading } = useLoans();
  const { users, isLoading: usersLoading } = useUsers();
  const { transactions, isLoading: transactionsLoading } = useTransactions();
  
  if (!match) {
    navigate("/admin/loans");
    return null;
  }
  
  const loanId = parseInt(params.id);
  const loan = loans?.find(l => l.id === loanId);
  const user = users?.find(u => loan && u.id === loan.userId);
  const loanTransactions = transactions?.filter(t => t.loanId === loanId);

  // Approve loan mutation
  const approveLoanMutation = useMutation({
    mutationFn: async ({ id, newInterestRate }: { id: number; newInterestRate?: number }) => {
      const updateData: any = { status: "approved" };
      
      if (newInterestRate) {
        updateData.interestRate = newInterestRate;
      }
      
      const res = await apiRequest("PATCH", `/api/loans/${id}`, updateData);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Loan approved",
        description: "The loan has been successfully approved.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/loans"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to approve loan",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Reject loan mutation
  const rejectLoanMutation = useMutation({
    mutationFn: async ({ id, reason }: { id: number; reason: string }) => {
      const res = await apiRequest("PATCH", `/api/loans/${id}`, { 
        status: "rejected",
        rejectionReason: reason 
      });
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Loan rejected",
        description: "The loan has been rejected.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/loans"] });
      setRejectionReason("");
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to reject loan",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Handle loan approval
  const handleApproveLoan = () => {
    let updatedInterestRate;
    if (interestRate && !isNaN(parseFloat(interestRate))) {
      updatedInterestRate = parseFloat(interestRate);
    }
    
    approveLoanMutation.mutate({ 
      id: loanId,
      newInterestRate: updatedInterestRate
    });
  };

  // Handle loan rejection
  const handleRejectLoan = () => {
    rejectLoanMutation.mutate({ 
      id: loanId,
      reason: rejectionReason || "Application rejected by administrator" 
    });
  };
  
  // Get user initials
  const getInitials = (name: string = "") => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
  };
  
  // Loading state
  if (loansLoading || usersLoading) {
    return (
      <AdminLayout title="Loan Details">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AdminLayout>
    );
  }
  
  // Not found state
  if (!loan) {
    return (
      <AdminLayout title="Loan Details">
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <AlertCircle className="h-16 w-16 text-gray-300 dark:text-gray-600 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Loan not found</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            The loan you're looking for doesn't exist.
          </p>
          <Button onClick={() => navigate("/admin/loans")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Loans
          </Button>
        </div>
      </AdminLayout>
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
    <AdminLayout title="Loan Details">
      <div className="mb-6">
        <Button variant="ghost" onClick={() => navigate("/admin/loans")}>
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
                  <CardTitle className="flex items-center gap-2">
                    Loan {loan.loanId} {getLoanStatusBadge(loan.status)}
                  </CardTitle>
                  <CardDescription>
                    Applied on {formatDate(loan.applicationDate)}
                  </CardDescription>
                </div>
                
                {loan.status === "pending" && (
                  <div className="flex gap-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="destructive">
                          <XCircle className="mr-2 h-4 w-4" />
                          Reject
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Reject Loan Application</DialogTitle>
                          <DialogDescription>
                            Are you sure you want to reject this loan application? This action cannot be undone.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="py-4">
                          <Label htmlFor="reason" className="mb-2 block">Rejection Reason</Label>
                          <Textarea
                            id="reason"
                            placeholder="Enter reason for rejection"
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            rows={4}
                          />
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setRejectionReason("")}>Cancel</Button>
                          <Button 
                            variant="destructive" 
                            onClick={handleRejectLoan}
                            disabled={rejectLoanMutation.isPending}
                          >
                            {rejectLoanMutation.isPending ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Rejecting...
                              </>
                            ) : (
                              "Confirm Rejection"
                            )}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                    
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="success">
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Approve
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Approve Loan Application</DialogTitle>
                          <DialogDescription>
                            Review the loan details before approving it.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="py-4">
                          <div className="space-y-4">
                            <div>
                              <Label htmlFor="interest" className="mb-2 block">Interest Rate (%)</Label>
                              <Input
                                id="interest"
                                placeholder="Enter interest rate"
                                value={interestRate || loan.interestRate}
                                onChange={(e) => setInterestRate(e.target.value)}
                                type="number"
                                step="0.1"
                                min="1"
                                max="20"
                              />
                              <p className="text-sm text-gray-500 mt-1">
                                Default rate based on credit score is {loan.interestRate}%
                              </p>
                            </div>
                            
                            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium text-gray-900 dark:text-white mb-2">Loan Summary</h4>
                              <div className="space-y-2">
                                <div className="flex justify-between">
                                  <span className="text-gray-600 dark:text-gray-300">Amount:</span>
                                  <span className="font-medium">${loan.amount.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600 dark:text-gray-300">Term:</span>
                                  <span className="font-medium">{loan.term} months</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600 dark:text-gray-300">EMI:</span>
                                  <span className="font-medium">${loan.emiAmount.toLocaleString()}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <DialogFooter>
                          <Button variant="outline">Cancel</Button>
                          <Button 
                            variant="default" 
                            onClick={handleApproveLoan}
                            disabled={approveLoanMutation.isPending}
                          >
                            {approveLoanMutation.isPending ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Approving...
                              </>
                            ) : (
                              "Confirm Approval"
                            )}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                )}
              </div>
            </CardHeader>
            
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="mb-6">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="borrower">Borrower Info</TabsTrigger>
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
                      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Application Timeline</h3>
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
                                  <XCircle className="h-3 w-3 text-white" />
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
                              <div className="h-5 w-5 rounded-full bg-amber-500 flex items-center justify-center">
                                <Clock className="h-3 w-3 text-white" />
                              </div>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900 dark:text-white">Pending Approval</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">Awaiting review by admin</p>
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
                
                <TabsContent value="borrower">
                  {user ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="md:col-span-1 bg-gray-50 dark:bg-gray-800 rounded-lg p-4 flex flex-col items-center">
                        <Avatar className="h-20 w-20 mb-4">
                          <AvatarImage src={user.profilePicture} alt={user.fullName} />
                          <AvatarFallback>{getInitials(user.fullName)}</AvatarFallback>
                        </Avatar>
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white">{user.fullName}</h3>
                        <p className="text-gray-500 dark:text-gray-400 mb-2">{user.email}</p>
                        <Badge variant={user.role === "admin" ? "secondary" : "outline"} className="mb-4">
                          {user.role === "admin" ? "Admin" : "User"}
                        </Badge>
                        <Button 
                          variant="outline" 
                          className="w-full"
                          onClick={() => navigate(`/admin/users/${user.id}`)}
                        >
                          <User className="mr-2 h-4 w-4" />
                          View Full Profile
                        </Button>
                      </div>
                      
                      <div className="md:col-span-2">
                        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 mb-4">
                          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Borrower Details</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Username</p>
                              <p className="text-gray-900 dark:text-white">{user.username}</p>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Credit Score</p>
                              <p className="text-gray-900 dark:text-white">{user.creditScore}</p>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Joined</p>
                              <p className="text-gray-900 dark:text-white">{formatDate(user.createdAt)}</p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Loan History</h3>
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span className="text-gray-600 dark:text-gray-300">Total Loans</span>
                              <span className="font-medium text-gray-900 dark:text-white">
                                {loans?.filter(l => l.userId === user.id).length || 0}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600 dark:text-gray-300">Active Loans</span>
                              <span className="font-medium text-gray-900 dark:text-white">
                                {loans?.filter(l => l.userId === user.id && l.status === "approved").length || 0}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600 dark:text-gray-300">Completed Loans</span>
                              <span className="font-medium text-gray-900 dark:text-white">
                                {loans?.filter(l => l.userId === user.id && l.status === "completed").length || 0}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600 dark:text-gray-300">Rejected Loans</span>
                              <span className="font-medium text-gray-900 dark:text-white">
                                {loans?.filter(l => l.userId === user.id && l.status === "rejected").length || 0}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                      <AlertCircle className="h-12 w-12 text-gray-300 dark:text-gray-600 mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Borrower information not available</h3>
                      <p className="text-gray-500 dark:text-gray-400">
                        Unable to find the user associated with this loan.
                      </p>
                    </div>
                  )}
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
                        "Applicant has uploaded supporting documents for this loan."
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
                
                {loan.status === "pending" && (
                  <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                    <h3 className="font-medium text-gray-900 dark:text-white mb-2">Pending Approval</h3>
                    <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">
                      This loan is waiting for your approval decision.
                    </p>
                    <div className="flex justify-between space-x-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="destructive" className="w-full" size="sm">
                            Reject
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Reject Loan Application</DialogTitle>
                            <DialogDescription>
                              Are you sure you want to reject this loan application? This action cannot be undone.
                            </DialogDescription>
                          </DialogHeader>
                          <div className="py-4">
                            <Label htmlFor="reason" className="mb-2 block">Rejection Reason</Label>
                            <Textarea
                              id="reason"
                              placeholder="Enter reason for rejection"
                              value={rejectionReason}
                              onChange={(e) => setRejectionReason(e.target.value)}
                              rows={4}
                            />
                          </div>
                          <DialogFooter>
                            <Button variant="outline" onClick={() => setRejectionReason("")}>Cancel</Button>
                            <Button 
                              variant="destructive" 
                              onClick={handleRejectLoan}
                              disabled={rejectLoanMutation.isPending}
                            >
                              {rejectLoanMutation.isPending ? (
                                <>
                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                  Rejecting...
                                </>
                              ) : (
                                "Confirm Rejection"
                              )}
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                      
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="success" className="w-full" size="sm">
                            Approve
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Approve Loan Application</DialogTitle>
                            <DialogDescription>
                              Review the loan details before approving it.
                            </DialogDescription>
                          </DialogHeader>
                          <div className="py-4">
                            <div className="space-y-4">
                              <div>
                                <Label htmlFor="interest" className="mb-2 block">Interest Rate (%)</Label>
                                <Input
                                  id="interest"
                                  placeholder="Enter interest rate"
                                  value={interestRate || loan.interestRate}
                                  onChange={(e) => setInterestRate(e.target.value)}
                                  type="number"
                                  step="0.1"
                                  min="1"
                                  max="20"
                                />
                                <p className="text-sm text-gray-500 mt-1">
                                  Default rate based on credit score is {loan.interestRate}%
                                </p>
                              </div>
                              
                              <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                                <h4 className="font-medium text-gray-900 dark:text-white mb-2">Loan Summary</h4>
                                <div className="space-y-2">
                                  <div className="flex justify-between">
                                    <span className="text-gray-600 dark:text-gray-300">Amount:</span>
                                    <span className="font-medium">${loan.amount.toLocaleString()}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-gray-600 dark:text-gray-300">Term:</span>
                                    <span className="font-medium">{loan.term} months</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-gray-600 dark:text-gray-300">EMI:</span>
                                    <span className="font-medium">${loan.emiAmount.toLocaleString()}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <DialogFooter>
                            <Button variant="outline">Cancel</Button>
                            <Button 
                              variant="default" 
                              onClick={handleApproveLoan}
                              disabled={approveLoanMutation.isPending}
                            >
                              {approveLoanMutation.isPending ? (
                                <>
                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                  Approving...
                                </>
                              ) : (
                                "Confirm Approval"
                              )}
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                )}
                
                {loan.status === "approved" && (
                  <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <h3 className="font-medium text-gray-900 dark:text-white mb-2">Loan is Active</h3>
                    <p className="text-gray-600 dark:text-gray-300 text-sm mb-2">
                      This loan was approved on {formatDate(loan.approvalDate)}.
                    </p>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-300">Interest Rate</span>
                        <span className="font-medium text-gray-900 dark:text-white">{loan.interestRate}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-300">Next Payment</span>
                        <span className="font-medium text-gray-900 dark:text-white">${loan.emiAmount.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                )}
                
                {loan.status === "rejected" && (
                  <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                    <h3 className="font-medium text-gray-900 dark:text-white mb-2">Loan Rejected</h3>
                    <p className="text-gray-600 dark:text-gray-300 text-sm">
                      This loan was rejected on {formatDate(loan.approvalDate)}.
                    </p>
                  </div>
                )}
                
                {loan.status === "completed" && (
                  <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <h3 className="font-medium text-gray-900 dark:text-white mb-2">Loan Completed</h3>
                    <p className="text-gray-600 dark:text-gray-300 text-sm">
                      This loan was fully repaid on {formatDate(loan.completionDate)}.
                    </p>
                  </div>
                )}
                
                <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <h3 className="font-medium text-gray-900 dark:text-white mb-2">Borrower</h3>
                  {user ? (
                    <div className="flex items-center">
                      <Avatar className="h-10 w-10 mr-3">
                        <AvatarImage src={user.profilePicture} alt={user.fullName} />
                        <AvatarFallback>{getInitials(user.fullName)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{user.fullName}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Credit Score: {user.creditScore}</p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-gray-500 dark:text-gray-400 text-sm">
                      Borrower information not available
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
