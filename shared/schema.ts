import { pgTable, text, serial, integer, boolean, timestamp, doublePrecision, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User schema
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  fullName: text("full_name").notNull(),
  role: text("role").notNull().default("user"), // user or admin
  profilePicture: text("profile_picture"),
  creditScore: integer("credit_score").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  creditScore: true,
});

// Loan schema
export const loans = pgTable("loans", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  amount: doublePrecision("amount").notNull(),
  purpose: text("purpose").notNull(),
  term: integer("term").notNull(), // in months
  interestRate: doublePrecision("interest_rate").notNull(),
  emiAmount: doublePrecision("emi_amount").notNull(),
  status: text("status").notNull().default("pending"), // pending, approved, rejected, completed
  documentUrl: text("document_url"),
  applicationDate: timestamp("application_date").defaultNow().notNull(),
  approvalDate: timestamp("approval_date"),
  completionDate: timestamp("completion_date"),
  loanId: text("loan_id").notNull().unique(), // Formatted as LD1023
});

export const insertLoanSchema = createInsertSchema(loans).omit({
  id: true,
  applicationDate: true,
  approvalDate: true,
  completionDate: true,
  loanId: true,
  interestRate: true,
  emiAmount: true,
  status: true,
});

// Transaction schema
export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  loanId: integer("loan_id").notNull(),
  amount: doublePrecision("amount").notNull(),
  type: text("type").notNull(), // payment, disbursement, fee
  description: text("description").notNull(),
  status: text("status").notNull(),
  transactionDate: timestamp("transaction_date").defaultNow().notNull(),
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  transactionDate: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Loan = typeof loans.$inferSelect;
export type InsertLoan = z.infer<typeof insertLoanSchema>;

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;

// Extended schemas for validation
export const loanApplicationSchema = insertLoanSchema.extend({
  amount: z.number().min(1000, "Amount must be at least $1,000").max(100000, "Amount cannot exceed $100,000"),
  term: z.number().min(3, "Term must be at least 3 months").max(60, "Term cannot exceed 60 months"),
  purpose: z.string().min(3, "Purpose must be specified"),
  agreedToTerms: z.boolean().refine(val => val === true, {
    message: "You must agree to the terms and conditions"
  })
});

export type LoanApplication = z.infer<typeof loanApplicationSchema>;

// User registration schema with password validation
export const userRegistrationSchema = insertUserSchema.extend({
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
  confirmPassword: z.string()
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"]
});

export type UserRegistration = z.infer<typeof userRegistrationSchema>;
