import { useState } from "react";
import { UserLayout } from "@/components/layout/user-layout";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLoans } from "@/hooks/use-loans";
import { Loan } from "@shared/schema";
import { useLocation } from "wouter";
import { Loader2, Plus, Search, Filter, FileText } from "lucide-react";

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

export default function Loans() {
  const [_, navigate] = useLocation();
  const { loans, isLoading } = useLoans();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("all");

  // Handle creating a new loan
  const handleNewLoan = () => {
    navigate("/apply-loan");
  };

  // Handle loan filter
  const getFilteredLoans = () => {
    if (!loans) return [];
    
    let filtered = [...loans];
    
    // Filter by search query (loan ID)
    if (searchQuery) {
      filtered = filtered.filter(loan => 
        loan.loanId.toLowerCase().includes(searchQuery.toLowerCase())
      );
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

  return (
    <UserLayout title="Loans">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search by loan ID..."
              className="pl-10 w-full md:w-64"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-40">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <Button onClick={handleNewLoan}>
          <Plus className="mr-2 h-4 w-4" />
          Apply for Loan
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Loans</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="pending">Pending</TabsTrigger>
              <TabsTrigger value="approved">Active</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
              <TabsTrigger value="rejected">Rejected</TabsTrigger>
            </TabsList>
            
            <TabsContent value={activeTab}>
              {isLoading ? (
                <div className="flex justify-center items-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : filteredLoans.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200 dark:border-gray-700">
                        <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Loan ID</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Amount</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Purpose</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Term</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Date</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Status</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredLoans.map((loan) => (
                        <tr key={loan.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                          <td className="py-3 px-4 text-gray-900 dark:text-white">{loan.loanId}</td>
                          <td className="py-3 px-4 text-gray-900 dark:text-white font-mono">${loan.amount.toLocaleString()}</td>
                          <td className="py-3 px-4 text-gray-900 dark:text-white capitalize">{loan.purpose}</td>
                          <td className="py-3 px-4 text-gray-900 dark:text-white">{loan.term} months</td>
                          <td className="py-3 px-4 text-gray-500 dark:text-gray-400">
                            {new Date(loan.applicationDate).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-4">{getLoanStatusBadge(loan.status)}</td>
                          <td className="py-3 px-4">
                            <Button variant="link" onClick={() => navigate(`/loans/${loan.id}`)}>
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
                  <FileText className="h-16 w-16 text-gray-300 dark:text-gray-600 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No loans found</h3>
                  <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md">
                    {searchQuery || statusFilter !== "all" 
                      ? "Try adjusting your filters to see more results" 
                      : "You haven't applied for any loans yet"}
                  </p>
                  <Button onClick={handleNewLoan}>
                    <Plus className="mr-2 h-4 w-4" />
                    Apply for Loan
                  </Button>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </UserLayout>
  );
}
