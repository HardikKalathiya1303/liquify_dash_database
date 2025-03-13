import { User, InsertUser, Loan, InsertLoan, Transaction, InsertTransaction, users, loans, transactions } from "@shared/schema";
import session from "express-session";
import createMemoryStore from "memorystore";
import { generateId } from "./utils";

const MemoryStore = createMemoryStore(session);

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, userData: Partial<User>): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  
  // Loan operations
  getLoan(id: number): Promise<Loan | undefined>;
  getLoansByUserId(userId: number): Promise<Loan[]>;
  createLoan(loan: InsertLoan): Promise<Loan>;
  updateLoan(id: number, loanData: Partial<Loan>): Promise<Loan | undefined>;
  getAllLoans(): Promise<Loan[]>;
  
  // Transaction operations
  getTransaction(id: number): Promise<Transaction | undefined>;
  getTransactionsByUserId(userId: number): Promise<Transaction[]>;
  getTransactionsByLoanId(loanId: number): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  getAllTransactions(): Promise<Transaction[]>;
  
  // Session store
  sessionStore: session.SessionStore;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private loans: Map<number, Loan>;
  private transactions: Map<number, Transaction>;
  sessionStore: session.SessionStore;
  private userIdCounter: number;
  private loanIdCounter: number;
  private transactionIdCounter: number;
  private loanCodeCounter: number;

  constructor() {
    this.users = new Map();
    this.loans = new Map();
    this.transactions = new Map();
    this.userIdCounter = 1;
    this.loanIdCounter = 1;
    this.transactionIdCounter = 1;
    this.loanCodeCounter = 1000;
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000, // 24 hours
    });
    
    // Create a default admin user
    this.createUser({
      username: "admin",
      password: "$2b$10$9cQHAzE8b7C/xX5xA3BpquglzvXnY0xVwvxW8hU7ZyN4NNgILvZPy", // "admin123"
      email: "admin@liquify.com",
      fullName: "Admin User",
      role: "admin",
      profilePicture: "https://randomuser.me/api/portraits/men/1.jpg",
    });
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username.toLowerCase() === username.toLowerCase(),
    );
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email.toLowerCase() === email.toLowerCase(),
    );
  }

  async createUser(user: InsertUser): Promise<User> {
    const id = this.userIdCounter++;
    const now = new Date();
    const creditScore = user.role === "admin" ? 800 : Math.floor(Math.random() * 300) + 500; // Random credit score for users
    
    const newUser: User = {
      ...user,
      id,
      creditScore,
      createdAt: now,
    };
    
    this.users.set(id, newUser);
    return newUser;
  }

  async updateUser(id: number, userData: Partial<User>): Promise<User | undefined> {
    const user = await this.getUser(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...userData };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  // Loan operations
  async getLoan(id: number): Promise<Loan | undefined> {
    return this.loans.get(id);
  }

  async getLoansByUserId(userId: number): Promise<Loan[]> {
    return Array.from(this.loans.values()).filter(
      (loan) => loan.userId === userId,
    );
  }

  async createLoan(loan: InsertLoan): Promise<Loan> {
    const id = this.loanIdCounter++;
    const loanCode = this.loanCodeCounter++;
    const now = new Date();
    
    // Calculate interest rate based on credit score and amount
    const user = await this.getUser(loan.userId);
    const creditScore = user?.creditScore || 600;
    
    // Basic interest rate calculation (would be more complex in a real system)
    let interestRate = 10; // Base rate 10%
    
    if (creditScore > 750) {
      interestRate = 5; // Excellent credit
    } else if (creditScore > 700) {
      interestRate = 7; // Good credit
    } else if (creditScore > 650) {
      interestRate = 9; // Fair credit
    }
    
    // Simple EMI calculation (principal * interest * (1 + interest)^term / ((1 + interest)^term - 1))
    const monthlyInterestRate = interestRate / 100 / 12;
    const emiAmount = loan.amount * monthlyInterestRate * 
      Math.pow(1 + monthlyInterestRate, loan.term) / 
      (Math.pow(1 + monthlyInterestRate, loan.term) - 1);
    
    const newLoan: Loan = {
      ...loan,
      id,
      loanId: `LD${loanCode}`,
      applicationDate: now,
      approvalDate: null,
      completionDate: null,
      interestRate,
      emiAmount: Math.round(emiAmount * 100) / 100, // Round to 2 decimal places
      status: "pending",
    };
    
    this.loans.set(id, newLoan);
    return newLoan;
  }

  async updateLoan(id: number, loanData: Partial<Loan>): Promise<Loan | undefined> {
    const loan = await this.getLoan(id);
    if (!loan) return undefined;
    
    // If status is changing to approved, set approval date
    if (loanData.status === "approved" && loan.status !== "approved") {
      loanData.approvalDate = new Date();
      
      // Create a disbursement transaction when a loan is approved
      await this.createTransaction({
        userId: loan.userId,
        loanId: id,
        amount: loan.amount,
        type: "disbursement",
        description: `Loan Disbursement - ${loan.loanId}`,
        status: "completed",
      });
      
      // Also create a processing fee transaction
      await this.createTransaction({
        userId: loan.userId,
        loanId: id,
        amount: loan.amount * 0.02, // 2% processing fee
        type: "fee",
        description: `Processing Fee - ${loan.loanId}`,
        status: "processed",
      });
    }
    
    // If status is changing to completed, set completion date
    if (loanData.status === "completed" && loan.status !== "completed") {
      loanData.completionDate = new Date();
    }
    
    const updatedLoan = { ...loan, ...loanData };
    this.loans.set(id, updatedLoan);
    return updatedLoan;
  }

  async getAllLoans(): Promise<Loan[]> {
    return Array.from(this.loans.values());
  }

  // Transaction operations
  async getTransaction(id: number): Promise<Transaction | undefined> {
    return this.transactions.get(id);
  }

  async getTransactionsByUserId(userId: number): Promise<Transaction[]> {
    return Array.from(this.transactions.values())
      .filter((transaction) => transaction.userId === userId)
      .sort((a, b) => b.transactionDate.getTime() - a.transactionDate.getTime()); // Sort by date desc
  }

  async getTransactionsByLoanId(loanId: number): Promise<Transaction[]> {
    return Array.from(this.transactions.values())
      .filter((transaction) => transaction.loanId === loanId)
      .sort((a, b) => b.transactionDate.getTime() - a.transactionDate.getTime()); // Sort by date desc
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const id = this.transactionIdCounter++;
    const now = new Date();
    
    const newTransaction: Transaction = {
      ...transaction,
      id,
      transactionDate: now,
    };
    
    this.transactions.set(id, newTransaction);
    return newTransaction;
  }

  async getAllTransactions(): Promise<Transaction[]> {
    return Array.from(this.transactions.values())
      .sort((a, b) => b.transactionDate.getTime() - a.transactionDate.getTime()); // Sort by date desc
  }
}

export const storage = new MemStorage();
