import { useEffect } from "react";
import { UserLayout } from "@/components/layout/user-layout";
import { StatsCard } from "@/components/dashboard/stats-card";
import { LoanStatusChart } from "@/components/dashboard/loan-status-chart";
import { EMIHistoryChart } from "@/components/dashboard/emi-history-chart";
import { LoanTable } from "@/components/dashboard/loan-table";
import { TransactionList } from "@/components/dashboard/transaction-list";
import { ApplyLoan } from "@/components/dashboard/apply-loan";
import { SupportCard } from "@/components/dashboard/support-card";
import { SpendingVsRepayments } from "@/components/charts/spending-vs-repayments";
import { useLoans } from "@/hooks/use-loans";
import { useTransactions } from "@/hooks/use-transactions";
import { useAuth } from "@/hooks/use-auth";
import { Coins, RefreshCcw, CalendarCheck, PieChart } from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  const { loans, isLoading: loansLoading } = useLoans();
  const { transactions, isLoading: transactionsLoading } = useTransactions();

  // Calculate loan stats
  const totalLoanAmount = loans?.reduce((sum, loan) => sum + loan.amount, 0) || 0;
  
  // Get next EMI loan (simplified)
  const approvedLoans = loans?.filter(loan => loan.status === "approved") || [];
  const nextEmiLoan = approvedLoans.length > 0 ? approvedLoans[0] : null;
  const nextEmiAmount = nextEmiLoan?.emiAmount || 0;
  
  // Calculate days until next EMI (mock data for demo)
  const daysUntilNextEmi = 8;
  const nextEmiDate = new Date();
  nextEmiDate.setDate(nextEmiDate.getDate() + daysUntilNextEmi);
  
  // Format date
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };
  
  // Calculate loan status counts
  const loanStatusCounts = {
    approved: loans?.filter(loan => loan.status === "approved").length || 0,
    pending: loans?.filter(loan => loan.status === "pending").length || 0,
    rejected: loans?.filter(loan => loan.status === "rejected").length || 0,
    completed: loans?.filter(loan => loan.status === "completed").length || 0
  };
  
  // Prepare EMI history data (last 6 months)
  const emiHistory = [
    { month: "Apr", amount: 420 },
    { month: "May", amount: 420 },
    { month: "Jun", amount: 420 },
    { month: "Jul", amount: 420 },
    { month: "Aug", amount: 845 },
    { month: "Sep", amount: 845 }
  ];

  return (
    <UserLayout title="Dashboard" subtitle={`Welcome back, ${user?.fullName.split(' ')[0]}`}>
      {/* Stats Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Total Loans"
          value={`$${totalLoanAmount.toLocaleString()}`}
          icon={<Coins className="h-5 w-5 text-primary-500" />}
          iconBgColor="bg-primary-50 dark:bg-primary-500/10"
          changeValue="12%"
          changeText="vs last month"
          changeDirection="up"
        />
        
        <StatsCard
          title="EMI This Month"
          value={`$${nextEmiAmount.toLocaleString()}`}
          icon={<RefreshCcw className="h-5 w-5 text-green-500" />}
          iconBgColor="bg-green-50 dark:bg-green-500/10"
          changeValue="3%"
          changeText="vs last month"
          changeDirection="down"
        />
        
        <StatsCard
          title="EMI Due In"
          value={`${daysUntilNextEmi} Days`}
          icon={<CalendarCheck className="h-5 w-5 text-amber-500" />}
          iconBgColor="bg-amber-50 dark:bg-amber-500/10"
          changeText={`Due on ${formatDate(nextEmiDate)}`}
          changeDirection="neutral"
        />
        
        <StatsCard
          title="Credit Score"
          value={user?.creditScore || "N/A"}
          icon={<PieChart className="h-5 w-5 text-indigo-500" />}
          iconBgColor="bg-indigo-50 dark:bg-indigo-500/10"
          changeValue="25 points"
          changeText="this quarter"
          changeDirection="up"
        />
      </section>

      {/* Loan Status & EMI History */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <LoanStatusChart 
          data={loanStatusCounts}
          isLoading={loansLoading}
        />
        
        <EMIHistoryChart
          data={emiHistory}
          isLoading={loansLoading}
        />
      </section>

      {/* Spending vs Repayments */}
      <section className="mb-8">
        <SpendingVsRepayments isLoading={loansLoading || transactionsLoading} />
      </section>

      {/* Loans & Apply */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <LoanTable
          loans={loans?.slice(0, 4)}
          isLoading={loansLoading}
        />
        
        <ApplyLoan />
      </section>

      {/* Transactions & Support */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <TransactionList
          transactions={transactions?.slice(0, 4)}
          isLoading={transactionsLoading}
        />
        
        <SupportCard />
      </section>
    </UserLayout>
  );
}
