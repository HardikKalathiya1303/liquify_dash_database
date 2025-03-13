import { AdminLayout } from "@/components/layout/admin-layout";
import { StatsCard } from "@/components/dashboard/stats-card";
import { useUsers } from "@/hooks/use-users";
import { useLoans } from "@/hooks/use-loans";
import { useTransactions } from "@/hooks/use-transactions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AreaChart, BarChart, PieChart, DonutChart } from "@/components/ui/chart";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Users, CreditCard, DollarSign, TrendingUp, AlertTriangle, Percent } from "lucide-react";

export default function AdminDashboard() {
  const { users, isLoading: usersLoading } = useUsers();
  const { loans, isLoading: loansLoading } = useLoans();
  const { transactions, isLoading: transactionsLoading } = useTransactions();
  
  // Calculate statistics
  const totalUsers = users?.length || 0;
  const totalLoans = loans?.length || 0;
  const totalLoanAmount = loans?.reduce((sum, loan) => sum + loan.amount, 0) || 0;
  const totalInterestEarned = transactions?.filter(t => t.type === "payment").reduce((sum, t) => sum + t.amount, 0) || 0;
  
  // Loan status statistics
  const pendingLoans = loans?.filter(loan => loan.status === "pending").length || 0;
  const approvedLoans = loans?.filter(loan => loan.status === "approved").length || 0;
  const rejectedLoans = loans?.filter(loan => loan.status === "rejected").length || 0;
  const completedLoans = loans?.filter(loan => loan.status === "completed").length || 0;
  
  // Format currency
  const formatCurrency = (amount: number) => {
    return `$${amount.toLocaleString()}`;
  };
  
  // Sample data for charts
  const loanStatusData = [
    { name: "Approved", value: approvedLoans },
    { name: "Pending", value: pendingLoans },
    { name: "Rejected", value: rejectedLoans },
    { name: "Completed", value: completedLoans }
  ];
  
  const loanTypeData = [
    { name: "Personal", value: 42 },
    { name: "Business", value: 28 },
    { name: "Education", value: 15 },
    { name: "Home", value: 10 },
    { name: "Vehicle", value: 5 }
  ];
  
  const revenueData = [
    { name: "Jan", value: 5000 },
    { name: "Feb", value: 8000 },
    { name: "Mar", value: 12000 },
    { name: "Apr", value: 15000 },
    { name: "May", value: 18000 },
    { name: "Jun", value: 22000 },
    { name: "Jul", value: 28000 },
    { name: "Aug", value: 32000 },
    { name: "Sep", value: 38000 }
  ];
  
  const defaultRateData = [
    { name: "Jan", value: 2.1 },
    { name: "Feb", value: 2.3 },
    { name: "Mar", value: 2.0 },
    { name: "Apr", value: 1.8 },
    { name: "May", value: 1.5 },
    { name: "Jun", value: 1.8 },
    { name: "Jul", value: 2.2 },
    { name: "Aug", value: 1.9 },
    { name: "Sep", value: 1.6 }
  ];
  
  // Recent loan applicants
  const recentApplicants = loans
    ?.filter(loan => loan.status === "pending")
    .slice(0, 5)
    .map(loan => {
      const user = users?.find(u => u.id === loan.userId);
      return { loan, user };
    });
  
  return (
    <AdminLayout title="Admin Dashboard" subtitle="Overview of lending operations">
      {/* Stats Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Total Users"
          value={totalUsers}
          icon={<Users className="h-5 w-5 text-primary" />}
          iconBgColor="bg-primary-50 dark:bg-primary-900/20"
          changeValue="12%"
          changeText="vs last month"
          changeDirection="up"
        />
        
        <StatsCard
          title="Active Loans"
          value={approvedLoans}
          icon={<CreditCard className="h-5 w-5 text-indigo-500" />}
          iconBgColor="bg-indigo-50 dark:bg-indigo-900/20"
          changeValue="5%"
          changeText="vs last month"
          changeDirection="up"
        />
        
        <StatsCard
          title="Total Loan Amount"
          value={formatCurrency(totalLoanAmount)}
          icon={<DollarSign className="h-5 w-5 text-green-500" />}
          iconBgColor="bg-green-50 dark:bg-green-900/20"
          changeValue="18%"
          changeText="vs last month"
          changeDirection="up"
        />
        
        <StatsCard
          title="Interest Earned"
          value={formatCurrency(totalInterestEarned)}
          icon={<TrendingUp className="h-5 w-5 text-amber-500" />}
          iconBgColor="bg-amber-50 dark:bg-amber-900/20"
          changeValue="7%"
          changeText="vs last month"
          changeDirection="up"
        />
      </section>
      
      {/* Charts Section */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle>Revenue Analytics</CardTitle>
          </CardHeader>
          <CardContent>
            <AreaChart
              data={revenueData}
              categories={["value"]}
              index="name"
              valueFormatter={(value) => `$${value.toLocaleString()}`}
              colors={["primary"]}
              className="aspect-[4/3]"
            />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Default Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <BarChart
              data={defaultRateData}
              categories={["value"]}
              index="name"
              valueFormatter={(value) => `${value}%`}
              colors={["destructive"]}
              className="aspect-[4/3]"
            />
          </CardContent>
        </Card>
      </section>
      
      {/* Loan Statistics Section */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle>Loan Status</CardTitle>
          </CardHeader>
          <CardContent>
            <DonutChart
              data={loanStatusData}
              category="value"
              index="name"
              valueFormatter={(value) => `${value} loans`}
              colors={["primary", "warning", "destructive", "success"]}
              className="aspect-square"
            />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Loan Types</CardTitle>
          </CardHeader>
          <CardContent>
            <PieChart
              data={loanTypeData}
              category="value"
              index="name"
              valueFormatter={(value) => `${value}%`}
              colors={["primary", "indigo", "amber", "green", "cyan"]}
              className="aspect-square"
            />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Pending Approvals</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentApplicants && recentApplicants.length > 0 ? (
                recentApplicants.map(({ loan, user }) => (
                  <div key={loan.id} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Avatar className="h-9 w-9 mr-3">
                        <AvatarImage src={user?.profilePicture} alt={user?.fullName} />
                        <AvatarFallback>
                          {user?.fullName.split(' ').map(n => n[0]).join('').toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {user?.fullName}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {formatCurrency(loan.amount)} - {loan.purpose}
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline">{loan.loanId}</Badge>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <AlertTriangle className="h-8 w-8 text-gray-300 dark:text-gray-600 mb-2" />
                  <p className="text-gray-500 dark:text-gray-400">No pending approvals</p>
                </div>
              )}
              
              <Button variant="outline" className="w-full">View All Pending Loans</Button>
            </div>
          </CardContent>
        </Card>
      </section>
      
      {/* Risk Assessment Section */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Risk Assessment</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium text-gray-900 dark:text-white">Default Rate</span>
                  <span className="text-sm font-medium text-red-500">1.8%</span>
                </div>
                <Progress value={18} className="h-2" />
              </div>
              
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium text-gray-900 dark:text-white">Approval Rate</span>
                  <span className="text-sm font-medium text-green-500">78%</span>
                </div>
                <Progress value={78} className="h-2" />
              </div>
              
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium text-gray-900 dark:text-white">On-time Repayment</span>
                  <span className="text-sm font-medium text-green-500">92%</span>
                </div>
                <Progress value={92} className="h-2" />
              </div>
              
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium text-gray-900 dark:text-white">Average Credit Score</span>
                  <span className="text-sm font-medium text-blue-500">715</span>
                </div>
                <Progress value={71.5} className="h-2" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Interest Rate Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full bg-green-500 mr-2"></div>
                  <span className="text-sm text-gray-900 dark:text-white">Excellent Credit (750+)</span>
                </div>
                <div className="flex items-center">
                  <Percent className="h-4 w-4 text-gray-400 mr-1" />
                  <span className="text-sm font-medium text-gray-900 dark:text-white">5.0%</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full bg-blue-500 mr-2"></div>
                  <span className="text-sm text-gray-900 dark:text-white">Good Credit (700-749)</span>
                </div>
                <div className="flex items-center">
                  <Percent className="h-4 w-4 text-gray-400 mr-1" />
                  <span className="text-sm font-medium text-gray-900 dark:text-white">7.0%</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full bg-amber-500 mr-2"></div>
                  <span className="text-sm text-gray-900 dark:text-white">Fair Credit (650-699)</span>
                </div>
                <div className="flex items-center">
                  <Percent className="h-4 w-4 text-gray-400 mr-1" />
                  <span className="text-sm font-medium text-gray-900 dark:text-white">9.0%</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full bg-orange-500 mr-2"></div>
                  <span className="text-sm text-gray-900 dark:text-white">Poor Credit (600-649)</span>
                </div>
                <div className="flex items-center">
                  <Percent className="h-4 w-4 text-gray-400 mr-1" />
                  <span className="text-sm font-medium text-gray-900 dark:text-white">12.0%</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div>
                  <span className="text-sm text-gray-900 dark:text-white">Very Poor Credit (below 600)</span>
                </div>
                <div className="flex items-center">
                  <Percent className="h-4 w-4 text-gray-400 mr-1" />
                  <span className="text-sm font-medium text-gray-900 dark:text-white">15.0%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>
    </AdminLayout>
  );
}
