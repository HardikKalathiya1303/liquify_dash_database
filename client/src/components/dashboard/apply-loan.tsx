import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loanApplicationSchema, LoanApplication } from "@shared/schema";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";

import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ChartCard } from "@/components/dashboard/chart-card";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Upload, DollarSign, AlertCircle } from "lucide-react";
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function ApplyLoan() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [termValue, setTermValue] = useState<number>(24);

  // Create form with zodResolver
  const form = useForm<LoanApplication>({
    resolver: zodResolver(loanApplicationSchema),
    defaultValues: {
      amount: 10000,
      term: 24,
      purpose: "",
      agreedToTerms: false,
      userId: user?.id,
    },
  });

  // Create loan application mutation
  const loanMutation = useMutation({
    mutationFn: async (data: LoanApplication) => {
      const res = await apiRequest("POST", "/api/loans", data);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Loan application submitted",
        description: "Your loan application has been submitted successfully.",
      });
      
      // Reset form
      form.reset({
        amount: 10000,
        term: 24,
        purpose: "",
        agreedToTerms: false,
        userId: user?.id,
      });
      
      // Invalidate loans query to refresh loan list
      queryClient.invalidateQueries({ queryKey: ["/api/loans"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to submit loan application",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Form submission handler
  const onSubmit = (data: LoanApplication) => {
    loanMutation.mutate(data);
  };

  // Calculate monthly payment (simplified - not accurate for a real financial application)
  const calculateMonthlyPayment = (amount: number, term: number) => {
    // Simple interest calculation for demonstration
    const interestRate = 0.08; // 8% annual interest rate
    const monthlyRate = interestRate / 12;
    const payment = (amount * monthlyRate * Math.pow(1 + monthlyRate, term)) / 
                    (Math.pow(1 + monthlyRate, term) - 1);
    return payment.toFixed(2);
  };

  // Get form amount and term values
  const loanAmount = form.watch("amount") || 10000;
  const loanTerm = form.watch("term") || 24;
  const monthlyPayment = calculateMonthlyPayment(loanAmount, loanTerm);

  return (
    <ChartCard title="Apply for a Loan">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Loan Amount</FormLabel>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <DollarSign className="h-4 w-4 text-gray-400" />
                  </div>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="Enter loan amount"
                      className="pl-8"
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                </div>
                <FormDescription>
                  Amount between $1,000 and $100,000
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="purpose"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Loan Purpose</FormLabel>
                <Select 
                  onValueChange={field.onChange} 
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select purpose" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="personal">Personal</SelectItem>
                    <SelectItem value="business">Business</SelectItem>
                    <SelectItem value="education">Education</SelectItem>
                    <SelectItem value="home">Home Improvement</SelectItem>
                    <SelectItem value="vehicle">Vehicle</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="term"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Loan Term (Months)</FormLabel>
                <div className="flex items-center space-x-2">
                  <FormControl>
                    <Slider
                      min={3}
                      max={60}
                      step={1}
                      defaultValue={[field.value]}
                      onValueChange={(value) => {
                        field.onChange(value[0]);
                        setTermValue(value[0]);
                      }}
                    />
                  </FormControl>
                  <span className="w-12 text-center text-sm font-medium text-gray-700 dark:text-gray-300">
                    {termValue}
                  </span>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
            <h3 className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-2">
              Loan Summary
            </h3>
            <ul className="text-sm text-blue-700 dark:text-blue-300">
              <li className="flex justify-between py-1">
                <span>Loan Amount:</span>
                <span className="font-medium">${loanAmount.toLocaleString()}</span>
              </li>
              <li className="flex justify-between py-1">
                <span>Loan Term:</span>
                <span className="font-medium">{loanTerm} months</span>
              </li>
              <li className="flex justify-between py-1 border-t border-blue-200 dark:border-blue-700 mt-1 pt-2">
                <span>Estimated Monthly Payment:</span>
                <span className="font-medium">${monthlyPayment}</span>
              </li>
            </ul>
          </div>

          <div>
            <FormLabel>Upload Documents</FormLabel>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
              <div className="space-y-1 text-center">
                <Upload className="mx-auto h-8 w-8 text-gray-400" />
                <div className="flex text-sm text-gray-600 dark:text-gray-400">
                  <label
                    htmlFor="file-upload"
                    className="relative cursor-pointer rounded-md font-medium text-primary hover:text-primary/80"
                  >
                    <span>Upload a file</span>
                    <input id="file-upload" name="file-upload" type="file" className="sr-only" />
                  </label>
                  <p className="pl-1">or drag and drop</p>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  PDF, JPG, PNG up to 10MB
                </p>
              </div>
            </div>
          </div>

          <FormField
            control={form.control}
            name="agreedToTerms"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0 py-2">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel className="text-sm">
                    I agree to the{" "}
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="text-primary cursor-pointer">
                            terms and conditions
                          </span>
                        </TooltipTrigger>
                        <TooltipContent>
                          <div className="max-w-xs">
                            <p className="text-xs">
                              By clicking this checkbox, you agree to Liquify's loan terms,
                              including interest rates, repayment schedule, and processing fees.
                            </p>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </FormLabel>
                </div>
              </FormItem>
            )}
          />

          <Button 
            type="submit" 
            className="w-full" 
            disabled={loanMutation.isPending}
          >
            {loanMutation.isPending ? "Submitting..." : "Apply for Loan"}
          </Button>
        </form>
      </Form>
    </ChartCard>
  );
}
