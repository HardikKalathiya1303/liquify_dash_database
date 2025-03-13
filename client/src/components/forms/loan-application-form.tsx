import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loanApplicationSchema, LoanApplication } from "@shared/schema";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";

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
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DollarSign, Upload, Loader2, ArrowLeft } from "lucide-react";

export function LoanApplicationForm() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [_, navigate] = useLocation();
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
      
      // Invalidate loans query to refresh loans data
      queryClient.invalidateQueries({ queryKey: ["/api/loans"] });
      
      // Navigate back to loans page
      navigate("/loans");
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
    <div className="max-w-3xl mx-auto">
      <Button 
        variant="ghost" 
        onClick={() => navigate("/loans")} 
        className="mb-6"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Loans
      </Button>
      
      <Card>
        <CardHeader>
          <CardTitle>Loan Application</CardTitle>
          <CardDescription>
            Fill out this form to apply for a new loan. We'll review your application and get back to you within 24 hours.
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                      <FormDescription>
                        Select the primary purpose for this loan
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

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
                    <FormDescription>
                      Select a term between 3 and 60 months
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-lg">
                <h3 className="text-lg font-medium text-blue-800 dark:text-blue-200 mb-4">
                  Loan Summary
                </h3>
                <ul className="space-y-3">
                  <li className="flex justify-between py-1">
                    <span>Loan Amount:</span>
                    <span className="font-medium">${loanAmount.toLocaleString()}</span>
                  </li>
                  <li className="flex justify-between py-1">
                    <span>Loan Term:</span>
                    <span className="font-medium">{loanTerm} months</span>
                  </li>
                  <li className="flex justify-between py-1">
                    <span>Interest Rate:</span>
                    <span className="font-medium">8.00%</span>
                  </li>
                  <li className="flex justify-between py-1 border-t border-blue-200 dark:border-blue-700 mt-3 pt-3">
                    <span className="font-medium">Estimated Monthly Payment:</span>
                    <span className="font-medium text-lg">${monthlyPayment}</span>
                  </li>
                </ul>
              </div>

              <div>
                <FormLabel>Supporting Documents</FormLabel>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
                  <div className="space-y-1 text-center">
                    <Upload className="mx-auto h-12 w-12 text-gray-400" />
                    <div className="flex text-sm text-gray-600 dark:text-gray-400">
                      <label
                        htmlFor="file-upload"
                        className="relative cursor-pointer rounded-md font-medium text-primary hover:text-primary/80"
                      >
                        <span>Upload documents</span>
                        <input id="file-upload" name="file-upload" type="file" className="sr-only" />
                      </label>
                      <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      PDF, JPG, PNG up to 10MB
                    </p>
                  </div>
                </div>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  Please upload income proof, ID, and address verification documents
                </p>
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
                      <FormLabel>
                        I agree to the terms and conditions
                      </FormLabel>
                      <FormDescription>
                        By checking this box, you agree to the loan terms, including interest rates, 
                        repayment schedule, and processing fees.
                      </FormDescription>
                      <FormMessage />
                    </div>
                  </FormItem>
                )}
              />
            </form>
          </Form>
        </CardContent>
        
        <CardFooter className="flex justify-end space-x-4">
          <Button 
            variant="outline" 
            onClick={() => navigate("/loans")}
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            onClick={form.handleSubmit(onSubmit)}
            disabled={loanMutation.isPending}
          >
            {loanMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Application"
            )}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
