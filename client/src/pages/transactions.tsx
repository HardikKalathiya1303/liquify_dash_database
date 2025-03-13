import { useState } from "react";
import { UserLayout } from "@/components/layout/user-layout";
import { useTransactions } from "@/hooks/use-transactions";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download, Filter, Loader2, Search, MoreHorizontal, CreditCard, BanknoteIcon, FileText, ArrowDownUp } from "lucide-react";

export default function Transactions() {
  const { transactions, isLoading } = useTransactions();
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [activeTab, setActiveTab] = useState("all");

  // Handle search and filter
  const getFilteredTransactions = () => {
    if (!transactions) return [];
    
    let filtered = [...transactions];
    
    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(transaction => 
        transaction.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Filter by type
    if (typeFilter !== "all") {
      filtered = filtered.filter(transaction => transaction.type === typeFilter);
    }
    
    // Filter by tab
    if (activeTab !== "all") {
      filtered = filtered.filter(transaction => transaction.type === activeTab);
    }
    
    // Sort by date
    filtered.sort((a, b) => {
      const dateA = new Date(a.transactionDate).getTime();
      const dateB = new Date(b.transactionDate).getTime();
      return sortOrder === "desc" ? dateB - dateA : dateA - dateB;
    });
    
    return filtered;
  };

  const filteredTransactions = getFilteredTransactions();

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
        return null;
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Format amount with +/- sign and color class
  const formatAmount = (amount: number, type: string) => {
    const isCredit = type === "disbursement";
    const amountText = isCredit ? `+$${amount.toLocaleString()}` : `-$${amount.toLocaleString()}`;
    const colorClass = isCredit ? "text-blue-500" : "text-green-500";
    
    return (
      <span className={`font-medium ${colorClass}`}>
        {amountText}
      </span>
    );
  };

  // Toggle sort order
  const toggleSortOrder = () => {
    setSortOrder(sortOrder === "desc" ? "asc" : "desc");
  };

  return (
    <UserLayout title="Transactions">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search transactions..."
              className="pl-10 w-full md:w-64"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-full md:w-40">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="payment">Payments</SelectItem>
              <SelectItem value="disbursement">Disbursements</SelectItem>
              <SelectItem value="fee">Fees</SelectItem>
            </SelectContent>
          </Select>
          
          <Button variant="outline" size="icon" onClick={toggleSortOrder}>
            <ArrowDownUp className="h-4 w-4" />
          </Button>
        </div>
        
        <Button variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Export
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="payment">Payments</TabsTrigger>
              <TabsTrigger value="disbursement">Disbursements</TabsTrigger>
              <TabsTrigger value="fee">Fees</TabsTrigger>
            </TabsList>
            
            <TabsContent value={activeTab}>
              {isLoading ? (
                <div className="flex justify-center items-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : filteredTransactions.length > 0 ? (
                <div className="space-y-2">
                  {filteredTransactions.map((transaction) => (
                    <div
                      key={transaction.id}
                      className="flex items-center justify-between p-4 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    >
                      <div className="flex items-center">
                        {getTransactionIcon(transaction.type)}
                        <div className="ml-4">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {transaction.description.split(' - ')[0]}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {formatDate(transaction.transactionDate)} • {transaction.description.split(' - ')[1] || ''}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">
                          {formatAmount(transaction.amount, transaction.type)}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                          {transaction.status}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-gray-500 dark:text-gray-400">
                  No transactions found
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </UserLayout>
  );
}
