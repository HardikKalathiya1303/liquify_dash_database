import { UserLayout } from "@/components/layout/user-layout";
import { LoanApplicationForm } from "@/components/forms/loan-application-form";

export default function ApplyLoan() {
  return (
    <UserLayout title="Apply for a Loan">
      <LoanApplicationForm />
    </UserLayout>
  );
}
