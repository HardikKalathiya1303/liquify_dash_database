import { useState } from "react";
import { AdminLayout } from "@/components/layout/admin-layout";
import { useLoans } from "@/hooks/use-loans";
import { useUsers } from "@/hooks/use-users";
import { useTransactions } from "@/hooks/use-transactions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { AreaChart, BarChart, DonutChart, LineChart } from "@/components/ui/chart";
import { Loader2 } from "lucide-react";

export default function AdminAnalytics() {
  const { loans, isLoading: loansLoading } = useLoans();
  const { users, isLoading: usersLoading } = useUsers();
  const { transactions, isLoading: transactionsLoading } = useTransactions();
  const [timeRange, setTimeRange] = useState("all");
  const [activeTab, setActiveTab] = useState("revenue");
  
  // Loading state
  if (loansLoading || usersLoading || transactionsLoading) {
    return (
      <AdminLayout title="Analytics">
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AdminLayout>
    );
  }
  
  // Process data for analytics
  
  // 1. Revenue data
  const revenueData = [
    { month: "Jan", revenue: 12000 },
    { month: "Feb", revenue: 15000 },
    { month: "Mar", revenue: 18000 },
    { month: "Apr", revenue: 14000 },
    { month: "May", revenue: 22000 },
    { month: "Jun", revenue: 19000 },
    { month: "Jul", revenue: 25000 },
    { month: "Aug", revenue: 27000 },
    { month: "Sep", revenue: 32000 },
  ];
  
  // 2. Loan distribution by purpose
  const loanPurposeData = [
    { purpose: "Personal", value: 45 },
    { purpose: "Business", value: 25 },
    { purpose: "Education", value: 15 },
    { purpose: "Home", value: 10 },
    { purpose: "Vehicle", value: 5 },
  ];
  
  // 3. User growth data
  const userGrowthData = [
    { month: "Jan", users: 120 },
    { month: "Feb", users: 150 },
    { month: "Mar", users: 180 },
    { month: "Apr", users: 210 },
    { month: "May", users: 250 },
    { month: "Jun", users: 290 },
    { month: "Jul", users: 340 },
    { month: "Aug", users: 390 },
    { month: "Sep", users: 450 },
  ];
  
  // 4. Default rate data
  const defaultRateData = [
    { month: "Jan", rate: 1.2 },
    { month: "Feb", rate: 1.5 },
    { month: "Mar", rate: 1.7 },
    { month: "Apr", rate: 1.4 },
    { month: "May", rate: 1.3 },
    { month: "Jun", rate: 1.6 },
    { month: "Jul", rate: 1.8 },
    { month: "Aug", rate: 1.5 },
    { month: "Sep", rate: 1.2 },
  ];
  
  // 5. Loan status distribution
  const loanStatusData = [
    { status: "Approved", value: loans?.filter(loan => loan.status === "approved").length || 0 },
    { status: "Pending", value: loans?.filter(loan => loan.status === "pending").length || 0 },
    { status: "Rejected", value: loans?.filter(loan => loan.status === "rejected").length || 0 },
    { status: "Completed", value: loans?.filter(loan => loan.status === "completed").length || 0 },
  ];
  
  // 6. Average credit score
  const averageCreditScore = users && users.length > 0
    ? Math.round(users.reduce((sum, user) => sum + user.creditScore, 0) / users.length)
    : 0;
  
  // Time range selector
  const TimeRangeSelector = (
    <Select value={timeRange} onValueChange={setTimeRange}>
      <SelectTrigger className="w-36">
        <SelectValue placeholder="Time Range" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="month">This Month</SelectItem>
        <SelectItem value="quarter">This Quarter</SelectItem>
        <SelectItem value="year">This Year</SelectItem>
        <SelectItem value="all">All Time</SelectItem>
      </SelectContent>
    </Select>
  );
  
  return (
    <AdminLayout title="Analytics" subtitle="Track performance metrics and trends">
      <Card className="mb-6">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Financial Analytics</CardTitle>
              <CardDescription>
                Key metrics and performance indicators
              </CardDescription>
            </div>
            {TimeRangeSelector}
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6">
              <TabsTrigger value="revenue">Revenue</TabsTrigger>
              <TabsTrigger value="loans">Loans</TabsTrigger>
              <TabsTrigger value="users">Users</TabsTrigger>
              <TabsTrigger value="risk">Risk Analysis</TabsTrigger>
            </TabsList>
            
            <TabsContent value="revenue">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="bg-primary-50 dark:bg-primary-900/20 p-4 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Revenue</h3>
                  <p className="text-2xl font-semibold text-gray-900 dark:text-white mt-1">$245,000</p>
                  <p className="text-sm text-green-500 flex items-center mt-1">
                    <span>↑ 12.5%</span>
                    <span className="text-gray-500 dark:text-gray-400 ml-1">vs previous period</span>
                  </p>
                </div>
                
                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Interest Earned</h3>
                  <p className="text-2xl font-semibold text-gray-900 dark:text-white mt-1">$36,750</p>
                  <p className="text-sm text-green-500 flex items-center mt-1">
                    <span>↑ 8.2%</span>
                    <span className="text-gray-500 dark:text-gray-400 ml-1">vs previous period</span>
                  </p>
                </div>
                
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Processing Fees</h3>
                  <p className="text-2xl font-semibold text-gray-900 dark:text-white mt-1">$12,250</p>
                  <p className="text-sm text-green-500 flex items-center mt-1">
                    <span>↑ 15.3%</span>
                    <span className="text-gray-500 dark:text-gray-400 ml-1">vs previous period</span>
                  </p>
                </div>
              </div>
              
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-6">Revenue Trend</h3>
                <div className="h-80">
                  <AreaChart
                    data={revenueData}
                    index="month"
                    categories={["revenue"]}
                    colors={["primary"]}
                    valueFormatter={(value) => `$${value.toLocaleString()}`}
                    yAxisWidth={65}
                    showLegend={false}
                    showAnimation={true}
                    showGridLines={true}
                  />
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="loans">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="bg-primary-50 dark:bg-primary-900/20 p-4 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Loans</h3>
                  <p className="text-2xl font-semibold text-gray-900 dark:text-white mt-1">
                    {loans?.length || 0}
                  </p>
                </div>
                
                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Loan Amount</h3>
                  <p className="text-2xl font-semibold text-gray-900 dark:text-white mt-1">
                    ${loans?.reduce((sum, loan) => sum + loan.amount, 0).toLocaleString() || 0}
                  </p>
                </div>
                
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Average Loan Size</h3>
                  <p className="text-2xl font-semibold text-gray-900 dark:text-white mt-1">
                    ${loans && loans.length > 0
                      ? Math.round(loans.reduce((sum, loan) => sum + loan.amount, 0) / loans.length).toLocaleString()
                      : 0}
                  </p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-6">Loan Status Distribution</h3>
                  <div className="h-64">
                    <DonutChart
                      data={loanStatusData}
                      category="value"
                      index="status"
                      valueFormatter={(value) => `${value} loans`}
                      colors={["primary", "amber", "rose", "emerald"]}
                      showAnimation={true}
                      showTooltip={true}
                    />
                  </div>
                </div>
                
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-6">Loan Purpose Distribution</h3>
                  <div className="h-64">
                    <BarChart
                      data={loanPurposeData}
                      index="purpose"
                      categories={["value"]}
                      colors={["primary"]}
                      valueFormatter={(value) => `${value}%`}
                      showLegend={false}
                      showAnimation={true}
                    />
                  </div>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="users">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="bg-primary-50 dark:bg-primary-900/20 p-4 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Users</h3>
                  <p className="text-2xl font-semibold text-gray-900 dark:text-white mt-1">
                    {users?.length || 0}
                  </p>
                </div>
                
                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Active Borrowers</h3>
                  <p className="text-2xl font-semibold text-gray-900 dark:text-white mt-1">
                    {users?.filter(user => {
                      const userLoans = loans?.filter(loan => loan.userId === user.id) || [];
                      return userLoans.some(loan => loan.status === "approved");
                    }).length || 0}
                  </p>
                </div>
                
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Average Credit Score</h3>
                  <p className="text-2xl font-semibold text-gray-900 dark:text-white mt-1">
                    {averageCreditScore}
                  </p>
                </div>
              </div>
              
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm mb-6">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-6">User Growth</h3>
                <div className="h-80">
                  <LineChart
                    data={userGrowthData}
                    index="month"
                    categories={["users"]}
                    colors={["primary"]}
                    valueFormatter={(value) => `${value} users`}
                    yAxisWidth={65}
                    showLegend={false}
                    showAnimation={true}
                  />
                </div>
              </div>
              
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-6">Credit Score Distribution</h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium text-gray-900 dark:text-white">Excellent (750-850)</span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {users?.filter(user => user.creditScore >= 750).length || 0} users
                      </span>
                    </div>
                    <Progress 
                      value={users && users.length > 0 
                        ? (users.filter(user => user.creditScore >= 750).length / users.length) * 100 
                        : 0
                      } 
                      className="h-2" 
                    />
                  </div>
                  
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium text-gray-900 dark:text-white">Good (700-749)</span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {users?.filter(user => user.creditScore >= 700 && user.creditScore < 750).length || 0} users
                      </span>
                    </div>
                    <Progress 
                      value={users && users.length > 0 
                        ? (users.filter(user => user.creditScore >= 700 && user.creditScore < 750).length / users.length) * 100 
                        : 0
                      } 
                      className="h-2" 
                    />
                  </div>
                  
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium text-gray-900 dark:text-white">Fair (650-699)</span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {users?.filter(user => user.creditScore >= 650 && user.creditScore < 700).length || 0} users
                      </span>
                    </div>
                    <Progress 
                      value={users && users.length > 0 
                        ? (users.filter(user => user.creditScore >= 650 && user.creditScore < 700).length / users.length) * 100 
                        : 0
                      } 
                      className="h-2" 
                    />
                  </div>
                  
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium text-gray-900 dark:text-white">Poor (600-649)</span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {users?.filter(user => user.creditScore >= 600 && user.creditScore < 650).length || 0} users
                      </span>
                    </div>
                    <Progress 
                      value={users && users.length > 0 
                        ? (users.filter(user => user.creditScore >= 600 && user.creditScore < 650).length / users.length) * 100 
                        : 0
                      } 
                      className="h-2" 
                    />
                  </div>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="risk">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Default Rate</h3>
                  <p className="text-2xl font-semibold text-gray-900 dark:text-white mt-1">1.8%</p>
                  <p className="text-sm text-green-500 flex items-center mt-1">
                    <span>↓ 0.3%</span>
                    <span className="text-gray-500 dark:text-gray-400 ml-1">vs previous period</span>
                  </p>
                </div>
                
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Approval Rate</h3>
                  <p className="text-2xl font-semibold text-gray-900 dark:text-white mt-1">72.5%</p>
                  <p className="text-sm text-green-500 flex items-center mt-1">
                    <span>↑ 2.1%</span>
                    <span className="text-gray-500 dark:text-gray-400 ml-1">vs previous period</span>
                  </p>
                </div>
                
                <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">At-Risk Loans</h3>
                  <p className="text-2xl font-semibold text-gray-900 dark:text-white mt-1">8</p>
                  <p className="text-sm text-red-500 flex items-center mt-1">
                    <span>↑ 2</span>
                    <span className="text-gray-500 dark:text-gray-400 ml-1">vs previous period</span>
                  </p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-6">Default Rate Trend</h3>
                  <div className="h-64">
                    <LineChart
                      data={defaultRateData}
                      index="month"
                      categories={["rate"]}
                      colors={["destructive"]}
                      valueFormatter={(value) => `${value}%`}
                      showLegend={false}
                      showAnimation={true}
                    />
                  </div>
                </div>
                
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-6">Risk Indicators</h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium text-gray-900 dark:text-white">Credit Score {'<'} 600</span>
                        <span className="text-sm font-medium text-red-500">High Risk</span>
                      </div>
                      <Progress value={15} className="h-2 bg-gray-200 dark:bg-gray-700">
                        <div className="h-full bg-red-500 rounded-full" />
                      </Progress>
                    </div>
                    
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium text-gray-900 dark:text-white">Loan-to-Income Ratio {'>'} 50%</span>
                        <span className="text-sm font-medium text-amber-500">Medium Risk</span>
                      </div>
                      <Progress value={28} className="h-2 bg-gray-200 dark:bg-gray-700">
                        <div className="h-full bg-amber-500 rounded-full" />
                      </Progress>
                    </div>
                    
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium text-gray-900 dark:text-white">Multiple Active Loans</span>
                        <span className="text-sm font-medium text-amber-500">Medium Risk</span>
                      </div>
                      <Progress value={22} className="h-2 bg-gray-200 dark:bg-gray-700">
                        <div className="h-full bg-amber-500 rounded-full" />
                      </Progress>
                    </div>
                    
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium text-gray-900 dark:text-white">Late Payment History</span>
                        <span className="text-sm font-medium text-red-500">High Risk</span>
                      </div>
                      <Progress value={12} className="h-2 bg-gray-200 dark:bg-gray-700">
                        <div className="h-full bg-red-500 rounded-full" />
                      </Progress>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-6">Recovery Strategies</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="border rounded-lg p-4 border-gray-200 dark:border-gray-700">
                    <h4 className="font-medium text-gray-900 dark:text-white mb-2">Payment Restructuring</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Offering flexible payment options for borrowers with temporary financial challenges.
                    </p>
                    <div className="mt-2">
                      <span className="inline-block text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 rounded-full px-2 py-1">
                        Success Rate: 78%
                      </span>
                    </div>
                  </div>
                  
                  <div className="border rounded-lg p-4 border-gray-200 dark:border-gray-700">
                    <h4 className="font-medium text-gray-900 dark:text-white mb-2">Early Intervention</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Proactive outreach to borrowers who miss their first payment.
                    </p>
                    <div className="mt-2">
                      <span className="inline-block text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 rounded-full px-2 py-1">
                        Success Rate: 82%
                      </span>
                    </div>
                  </div>
                  
                  <div className="border rounded-lg p-4 border-gray-200 dark:border-gray-700">
                    <h4 className="font-medium text-gray-900 dark:text-white mb-2">Financial Counseling</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Providing guidance to borrowers with recurrent payment issues.
                    </p>
                    <div className="mt-2">
                      <span className="inline-block text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 rounded-full px-2 py-1">
                        Success Rate: 65%
                      </span>
                    </div>
                  </div>
                  
                  <div className="border rounded-lg p-4 border-gray-200 dark:border-gray-700">
                    <h4 className="font-medium text-gray-900 dark:text-white mb-2">Legal Collection</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Last resort for non-responsive borrowers with significant delinquency.
                    </p>
                    <div className="mt-2">
                      <span className="inline-block text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 rounded-full px-2 py-1">
                        Success Rate: 42%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
