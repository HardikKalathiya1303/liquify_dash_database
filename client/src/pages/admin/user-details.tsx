import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { AdminLayout } from "@/components/layout/admin-layout";
import { useUsers } from "@/hooks/use-users";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { 
  ArrowLeft,
  User,
  Mail,
  CreditCard,
  Calendar,
  Loader2,
  AlertCircle,
  Shield,
  Edit,
  CheckCircle
} from "lucide-react";

export default function AdminUserDetails() {
  const [_, navigate] = useLocation();
  const [match, params] = useRoute("/admin/users/:id");
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("profile");
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [creditScore, setCreditScore] = useState("");
  
  const { users, isLoading: usersLoading, updateUser } = useUsers();
  const { loans, isLoading: loansLoading } = useLoans();
  const { transactions, isLoading: transactionsLoading } = useTransactions();
  
  if (!match) {
    navigate("/admin/users");
    return null;
  }
  
  const userId = parseInt(params.id);
  const user = users?.find(u => u.id === userId);
  const userLoans = loans?.filter(loan => loan.userId === userId);
  const userTransactions = transactions?.filter(t => t.userId === userId);
  
  // Get user initials for avatar
  const getInitials = (name: string = "") => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
  };
  
  // Handle credit score update
  const handleUpdateCreditScore = () => {
    if (user && creditScore) {
      const score = parseInt(creditScore);
      if (score >= 300 && score <= 850) { // Valid credit score range
        updateUser.mutate({
          id: userId,
          userData: { creditScore: score }
        }, {
          onSuccess: () => {
            setIsEditingProfile(false);
            setCreditScore("");
          }
        });
      } else {
        toast({
          title: "Invalid credit score",
          description: "Credit score must be between 300 and 850",
          variant: "destructive",
        });
      }
    }
  };
  
  // Get status color
  const getCreditScoreColor = (score: number) => {
    if (score >= 750) return "text-green-500";
    if (score >= 700) return "text-blue-500";
    if (score >= 650) return "text-amber-500";
    if (score >= 600) return "text-orange-500";
    return "text-red-500";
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
  
  // Loading state
  if (usersLoading || loansLoading) {
    return (
      <AdminLayout title="User Details">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AdminLayout>
    );
  }
  
  // Not found state
  if (!user) {
    return (
      <AdminLayout title="User Details">
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <AlertCircle className="h-16 w-16 text-gray-300 dark:text-gray-600 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">User not found</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            The user you're looking for doesn't exist.
          </p>
          <Button onClick={() => navigate("/admin/users")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Users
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
  
  return (
    <AdminLayout title="User Details">
      <div className="mb-6">
        <Button variant="ghost" onClick={() => navigate("/admin/users")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Users
        </Button>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sidebar */}
        <div>
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <Avatar className="w-24 h-24 mb-4">
                  <AvatarImage src={user.profilePicture} alt={user.fullName} />
                  <AvatarFallback className="text-lg">{getInitials(user.fullName)}</AvatarFallback>
                </Avatar>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">{user.fullName}</h2>
                <p className="text-gray-500 dark:text-gray-400">{user.email}</p>
                
                <Badge 
                  variant={user.role === "admin" ? "secondary" : "outline"} 
                  className="mt-2"
                >
                  {user.role === "admin" ? (
                    <div className="flex items-center">
                      <Shield className="h-3 w-3 mr-1" />
                      Admin
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <User className="h-3 w-3 mr-1" />
                      User
                    </div>
                  )}
                </Badge>
                
                <Separator className="my-4" />
                
                <div className="w-full">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600 dark:text-gray-300">Credit Score</span>
                    <span className={`font-medium ${getCreditScoreColor(user.creditScore)}`}>
                      {user.creditScore}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                    <div 
                      className="bg-primary h-2.5 rounded-full" 
                      style={{ width: `${(user.creditScore / 850) * 100}%` }} 
                    />
                  </div>
                  
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="w-full mt-4">
                        <Edit className="mr-2 h-4 w-4" />
                        Update Credit Score
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Update Credit Score</DialogTitle>
                        <DialogDescription>
                          Adjust the credit score for {user.fullName}. This will affect the interest rates offered.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="py-4">
                        <Label htmlFor="credit-score" className="mb-2 block">Credit Score (300-850)</Label>
                        <Input
                          id="credit-score"
                          type="number"
                          min="300"
                          max="850"
                          value={creditScore || user.creditScore}
                          onChange={(e) => setCreditScore(e.target.value)}
                        />
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setCreditScore("")}>
                          Cancel
                        </Button>
                        <Button 
                          onClick={handleUpdateCreditScore}
                          disabled={updateUser.isPending}
                        >
                          {updateUser.isPending ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Updating...
                            </>
                          ) : (
                            "Update Score"
                          )}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
                
                <Separator className="my-4" />
                
                <div className="w-full space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-300">Account ID</span>
                    <span className="text-gray-900 dark:text-white">{user.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-300">Username</span>
                    <span className="text-gray-900 dark:text-white">{user.username}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-300">Joined</span>
                    <span className="text-gray-900 dark:text-white">{formatDate(user.createdAt)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Main Content */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>User Profile</CardTitle>
              <CardDescription>
                Manage user details and account information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="mb-6">
                  <TabsTrigger value="profile">Profile</TabsTrigger>
                  <TabsTrigger value="loans">Loans</TabsTrigger>
                  <TabsTrigger value="transactions">Transactions</TabsTrigger>
                </TabsList>
                
                <TabsContent value="profile">
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white">Personal Information</h3>
                      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-start space-x-3">
                          <User className="h-5 w-5 text-gray-400 mt-0.5" />
                          <div>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Full Name</p>
                            <p className="text-gray-900 dark:text-white">{user.fullName}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-start space-x-3">
                          <Mail className="h-5 w-5 text-gray-400 mt-0.5" />
                          <div>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Email Address</p>
                            <p className="text-gray-900 dark:text-white">{user.email}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <Separator />
                    
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white">Loan Summary</h3>
                      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-primary-50 dark:bg-primary-900/20 p-4 rounded-lg">
                          <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Loans</h4>
                          <p className="text-2xl font-semibold text-gray-900 dark:text-white mt-1">
                            {userLoans?.length || 0}
                          </p>
                        </div>
                        
                        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                          <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">Active Loans</h4>
                          <p className="text-2xl font-semibold text-gray-900 dark:text-white mt-1">
                            {userLoans?.filter(loan => loan.status === "approved").length || 0}
                          </p>
                        </div>
                        
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                          <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Borrowed</h4>
                          <p className="text-2xl font-semibold text-gray-900 dark:text-white mt-1">
                            ${userLoans?.reduce((sum, loan) => sum + loan.amount, 0).toLocaleString() || 0}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <Separator />
                    
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white">Account Actions</h3>
                      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Button variant="outline">
                          <Shield className="mr-2 h-4 w-4" />
                          Reset Password
                        </Button>
                        
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant={user.role === "admin" ? "destructive" : "default"}>
                              <Shield className="mr-2 h-4 w-4" />
                              {user.role === "admin" ? "Remove Admin Rights" : "Make Admin"}
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>
                                {user.role === "admin" ? "Remove Admin Rights" : "Grant Admin Rights"}
                              </DialogTitle>
                              <DialogDescription>
                                {user.role === "admin" 
                                  ? `Are you sure you want to remove admin rights from ${user.fullName}?`
                                  : `Are you sure you want to grant admin rights to ${user.fullName}?`
                                }
                              </DialogDescription>
                            </DialogHeader>
                            <DialogFooter>
                              <Button variant="outline">Cancel</Button>
                              <Button 
                                variant={user.role === "admin" ? "destructive" : "default"}
                                onClick={() => updateUser.mutate({
                                  id: userId,
                                  userData: { role: user.role === "admin" ? "user" : "admin" }
                                })}
                                disabled={updateUser.isPending}
                              >
                                {updateUser.isPending ? (
                                  <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Updating...
                                  </>
                                ) : (
                                  "Confirm"
                                )}
                              </Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="loans">
                  {userLoans && userLoans.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-gray-200 dark:border-gray-700">
                            <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Loan ID</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Amount</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Purpose</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Application Date</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Status</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {userLoans.map(loan => (
                            <tr key={loan.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                              <td className="py-3 px-4 text-gray-900 dark:text-white">{loan.loanId}</td>
                              <td className="py-3 px-4 text-gray-900 dark:text-white font-mono">${loan.amount.toLocaleString()}</td>
                              <td className="py-3 px-4 text-gray-900 dark:text-white capitalize">{loan.purpose}</td>
                              <td className="py-3 px-4 text-gray-500 dark:text-gray-400">
                                {formatDate(loan.applicationDate)}
                              </td>
                              <td className="py-3 px-4">{getLoanStatusBadge(loan.status)}</td>
                              <td className="py-3 px-4">
                                <Button 
                                  variant="link" 
                                  onClick={() => navigate(`/admin/loans/${loan.id}`)}
                                >
                                  View Details
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <CreditCard className="h-16 w-16 text-gray-300 dark:text-gray-600 mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No loans found</h3>
                      <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md">
                        This user hasn't applied for any loans yet.
                      </p>
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="transactions">
                  {userTransactions && userTransactions.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-gray-200 dark:border-gray-700">
                            <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Date</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Description</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Type</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Amount</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {userTransactions.map(transaction => (
                            <tr key={transaction.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                              <td className="py-3 px-4 text-gray-900 dark:text-white">
                                {formatDate(transaction.transactionDate)}
                              </td>
                              <td className="py-3 px-4 text-gray-900 dark:text-white">{transaction.description}</td>
                              <td className="py-3 px-4 text-gray-900 dark:text-white capitalize">{transaction.type}</td>
                              <td className="py-3 px-4 text-gray-900 dark:text-white font-mono">${transaction.amount.toLocaleString()}</td>
                              <td className="py-3 px-4 text-gray-900 dark:text-white capitalize">{transaction.status}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <Calendar className="h-16 w-16 text-gray-300 dark:text-gray-600 mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No transactions found</h3>
                      <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md">
                        This user doesn't have any transactions yet.
                      </p>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
