import { useState } from "react";
import { AdminLayout } from "@/components/layout/admin-layout";
import { useLoans } from "@/hooks/use-loans";
import { useUsers } from "@/hooks/use-users";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Loan } from "@shared/schema";
import { useLocation } from "wouter";
import { 
  Search, 
  Filter, 
  MoreVertical, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Eye, 
  Loader2 
} from "lucide-react";

// Helper function for loan status badge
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

export default function AdminLoans() {
  const [_, navigate] = useLocation();
  const { loans, isLoading: loansLoading } = useLoans();
  const { users, isLoading: usersLoading } = useUsers();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("all");

  // Handle filter
  const getFilteredLoans = () => {
    if (!loans) return [];
    
    let filtered = [...loans];
    
    // Filter by search query (loan ID or user name)
    if (searchQuery) {
      filtered = filtered.filter(loan => {
        const matchesLoanId = loan.loanId.toLowerCase().includes(searchQuery.toLowerCase());
        const user = users?.find(u => u.id === loan.userId);
        const matchesUserName = user?.fullName.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesLoanId || matchesUserName;
      });
    }
    
    // Filter by status
    if (statusFilter !== "all") {
      filtered = filtered.filter(loan => loan.status === statusFilter);
    }
    
    // Filter by tab
    if (activeTab !== "all") {
      filtered = filtered.filter(loan => loan.status === activeTab);
    }
    
    return filtered;
  };

  const filteredLoans = getFilteredLoans();

  // Get user name by ID
  const getUserName = (userId: number) => {
    const user = users?.find(u => u.id === userId);
    return user ? user.fullName : "Unknown User";
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Loading state
  if (loansLoading || usersLoading) {
    return (
      <AdminLayout title="Loan Management">
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Loan Management">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search loans or borrowers..."
              className="pl-10 w-full md:w-64"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Filter className="mr-2 h-4 w-4" />
                Filter
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setStatusFilter("all")}>
                All Statuses
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("pending")}>
                Pending
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("approved")}>
                Approved
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("rejected")}>
                Rejected
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("completed")}>
                Completed
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Loans</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="pending">Pending</TabsTrigger>
              <TabsTrigger value="approved">Approved</TabsTrigger>
              <TabsTrigger value="rejected">Rejected</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
            </TabsList>
            
            <TabsContent value={activeTab}>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Loan ID</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Borrower</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Amount</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Purpose</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Application Date</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Status</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLoans.length > 0 ? (
                      filteredLoans.map((loan) => (
                        <tr key={loan.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                          <td className="py-3 px-4 text-gray-900 dark:text-white">{loan.loanId}</td>
                          <td className="py-3 px-4 text-gray-900 dark:text-white">{getUserName(loan.userId)}</td>
                          <td className="py-3 px-4 text-gray-900 dark:text-white font-mono">${loan.amount.toLocaleString()}</td>
                          <td className="py-3 px-4 text-gray-900 dark:text-white capitalize">{loan.purpose}</td>
                          <td className="py-3 px-4 text-gray-500 dark:text-gray-400">
                            {formatDate(loan.applicationDate)}
                          </td>
                          <td className="py-3 px-4">{getLoanStatusBadge(loan.status)}</td>
                          <td className="py-3 px-4">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => navigate(`/admin/loans/${loan.id}`)}>
                                  <Eye className="mr-2 h-4 w-4" />
                                  View Details
                                </DropdownMenuItem>
                                {loan.status === "pending" && (
                                  <>
                                    <DropdownMenuItem>
                                      <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
                                      Approve
                                    </DropdownMenuItem>
                                    <DropdownMenuItem>
                                      <XCircle className="mr-2 h-4 w-4 text-red-500" />
                                      Reject
                                    </DropdownMenuItem>
                                  </>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-gray-500 dark:text-gray-400">
                          {searchQuery 
                            ? "No loans matching your search criteria" 
                            : "No loans found for this status"}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
