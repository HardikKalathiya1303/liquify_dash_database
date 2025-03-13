import { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { insertLoanSchema, loanApplicationSchema, insertTransactionSchema } from "@shared/schema";
import { z } from "zod";

// Helper function to validate request body against a schema
const validateBody = <T>(schema: z.ZodSchema<T>) => {
  return (req: Request, res: Response, next: Function) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      next(error);
    }
  };
};

// Middleware to check if user is authenticated
const isAuthenticated = (req: Request, res: Response, next: Function) => {
  if (req.isAuthenticated()) {
    return next();
  }
  return res.status(401).json({ message: "Unauthorized" });
};

// Middleware to check if user is an admin
const isAdmin = (req: Request, res: Response, next: Function) => {
  if (req.isAuthenticated() && req.user.role === "admin") {
    return next();
  }
  return res.status(403).json({ message: "Forbidden" });
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Set up authentication routes
  setupAuth(app);

  // User routes
  app.get("/api/users", isAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      // Remove passwords from response
      const safeUsers = users.map(({ password, ...user }) => user);
      res.json(safeUsers);
    } catch (error) {
      res.status(500).json({ message: "Failed to get users" });
    }
  });

  app.get("/api/users/:id", isAdmin, async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Remove password from response
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ message: "Failed to get user" });
    }
  });

  // Loan routes
  app.post("/api/loans", isAuthenticated, validateBody(loanApplicationSchema), async (req, res) => {
    try {
      const { agreedToTerms, ...loanData } = req.body;
      
      // Add the current user ID to the loan data
      const userId = req.user.id;
      
      const loan = await storage.createLoan({
        ...loanData,
        userId,
      });
      
      res.status(201).json(loan);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to create loan" });
    }
  });

  app.get("/api/loans", isAuthenticated, async (req, res) => {
    try {
      let loans;
      
      // If admin, return all loans, otherwise return only user's loans
      if (req.user.role === "admin") {
        loans = await storage.getAllLoans();
      } else {
        loans = await storage.getLoansByUserId(req.user.id);
      }
      
      res.json(loans);
    } catch (error) {
      res.status(500).json({ message: "Failed to get loans" });
    }
  });

  app.get("/api/loans/:id", isAuthenticated, async (req, res) => {
    try {
      const loanId = parseInt(req.params.id);
      const loan = await storage.getLoan(loanId);
      
      if (!loan) {
        return res.status(404).json({ message: "Loan not found" });
      }
      
      // Check if user is admin or the loan belongs to the user
      if (req.user.role !== "admin" && loan.userId !== req.user.id) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      res.json(loan);
    } catch (error) {
      res.status(500).json({ message: "Failed to get loan" });
    }
  });

  app.patch("/api/loans/:id", isAuthenticated, async (req, res) => {
    try {
      const loanId = parseInt(req.params.id);
      const loan = await storage.getLoan(loanId);
      
      if (!loan) {
        return res.status(404).json({ message: "Loan not found" });
      }
      
      // Only admins can update loan status
      if (req.body.status && req.user.role !== "admin") {
        return res.status(403).json({ message: "Only admins can update loan status" });
      }
      
      // Users can only update their own loans
      if (req.user.role !== "admin" && loan.userId !== req.user.id) {
        return res.status(403).json({ message: "You can only update your own loans" });
      }
      
      const updatedLoan = await storage.updateLoan(loanId, req.body);
      res.json(updatedLoan);
    } catch (error) {
      res.status(500).json({ message: "Failed to update loan" });
    }
  });

  // Transaction routes
  app.post("/api/transactions", isAuthenticated, validateBody(insertTransactionSchema), async (req, res) => {
    try {
      // Only admin can create transactions for other users
      if (req.user.role !== "admin" && req.body.userId !== req.user.id) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const transaction = await storage.createTransaction(req.body);
      res.status(201).json(transaction);
    } catch (error) {
      res.status(500).json({ message: "Failed to create transaction" });
    }
  });

  app.get("/api/transactions", isAuthenticated, async (req, res) => {
    try {
      let transactions;
      
      if (req.user.role === "admin") {
        transactions = await storage.getAllTransactions();
      } else {
        transactions = await storage.getTransactionsByUserId(req.user.id);
      }
      
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ message: "Failed to get transactions" });
    }
  });

  app.post("/api/loans/:id/payment", isAuthenticated, async (req, res) => {
    try {
      const loanId = parseInt(req.params.id);
      const loan = await storage.getLoan(loanId);
      
      if (!loan) {
        return res.status(404).json({ message: "Loan not found" });
      }
      
      // Ensure the user is making a payment for their own loan
      if (loan.userId !== req.user.id) {
        return res.status(403).json({ message: "You can only make payments for your own loans" });
      }
      
      // Create payment transaction
      const transaction = await storage.createTransaction({
        userId: req.user.id,
        loanId,
        amount: loan.emiAmount,
        type: "payment",
        description: `EMI Payment - ${loan.loanId}`,
        status: "completed",
      });
      
      res.status(201).json(transaction);
    } catch (error) {
      res.status(500).json({ message: "Failed to create payment" });
    }
  });

  // Create HTTP server
  const httpServer = createServer(app);
  return httpServer;
}
