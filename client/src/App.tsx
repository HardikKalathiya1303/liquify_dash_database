import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/hooks/use-theme";
import { AuthProvider } from "@/hooks/use-auth";
import { ProtectedRoute } from "@/lib/protected-route";

// User Pages
import Dashboard from "@/pages/dashboard";
import Loans from "@/pages/loans";
import LoanDetails from "@/pages/loan-details";
import ApplyLoan from "@/pages/apply-loan";
import Transactions from "@/pages/transactions";
import Profile from "@/pages/profile";
import Settings from "@/pages/settings";

// Admin Pages
import AdminDashboard from "@/pages/admin/dashboard";
import AdminLoans from "@/pages/admin/loans";
import AdminLoanDetails from "@/pages/admin/loan-details";
import AdminUsers from "@/pages/admin/users";
import AdminUserDetails from "@/pages/admin/user-details";
import AdminAnalytics from "@/pages/admin/analytics";
import AdminSettings from "@/pages/admin/settings";

// Auth Page
import AuthPage from "@/pages/auth-page";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      {/* Auth Route */}
      <Route path="/auth" component={AuthPage} />
      
      {/* User Routes */}
      <ProtectedRoute path="/" component={Dashboard} />
      <ProtectedRoute path="/loans" component={Loans} />
      <ProtectedRoute path="/loans/:id" component={LoanDetails} />
      <ProtectedRoute path="/apply-loan" component={ApplyLoan} />
      <ProtectedRoute path="/transactions" component={Transactions} />
      <ProtectedRoute path="/profile" component={Profile} />
      <ProtectedRoute path="/settings" component={Settings} />
      
      {/* Admin Routes */}
      <ProtectedRoute path="/admin" component={AdminDashboard} adminOnly />
      <ProtectedRoute path="/admin/loans" component={AdminLoans} adminOnly />
      <ProtectedRoute path="/admin/loans/:id" component={AdminLoanDetails} adminOnly />
      <ProtectedRoute path="/admin/users" component={AdminUsers} adminOnly />
      <ProtectedRoute path="/admin/users/:id" component={AdminUserDetails} adminOnly />
      <ProtectedRoute path="/admin/analytics" component={AdminAnalytics} adminOnly />
      <ProtectedRoute path="/admin/settings" component={AdminSettings} adminOnly />
      
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <Router />
          <Toaster />
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
