import { 
  type User, 
  type InsertUser, 
  type WatchlistItem, 
  type InsertWatchlistItem,
  type PortfolioItem,
  type InsertPortfolioItem
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getWatchlist(): Promise<WatchlistItem[]>;
  addToWatchlist(item: InsertWatchlistItem): Promise<WatchlistItem>;
  removeFromWatchlist(coinId: string): Promise<void>;
  
  getPortfolio(): Promise<PortfolioItem[]>;
  addToPortfolio(item: InsertPortfolioItem): Promise<PortfolioItem>;
  removeFromPortfolio(id: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private watchlist: Map<string, WatchlistItem>;
  private portfolio: Map<string, PortfolioItem>;

  constructor() {
    this.users = new Map();
    this.watchlist = new Map();
    this.portfolio = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getWatchlist(): Promise<WatchlistItem[]> {
    return Array.from(this.watchlist.values());
  }

  async addToWatchlist(item: InsertWatchlistItem): Promise<WatchlistItem> {
    const existing = Array.from(this.watchlist.values()).find(
      (w) => w.coinId === item.coinId
    );
    if (existing) {
      return existing;
    }
    
    const id = randomUUID();
    const watchlistItem: WatchlistItem = {
      ...item,
      id,
      addedAt: new Date(),
    };
    this.watchlist.set(id, watchlistItem);
    return watchlistItem;
  }

  async removeFromWatchlist(coinId: string): Promise<void> {
    const item = Array.from(this.watchlist.entries()).find(
      ([_, w]) => w.coinId === coinId
    );
    if (item) {
      this.watchlist.delete(item[0]);
    }
  }

  async getPortfolio(): Promise<PortfolioItem[]> {
    return Array.from(this.portfolio.values());
  }

  async addToPortfolio(item: InsertPortfolioItem): Promise<PortfolioItem> {
    const id = randomUUID();
    const portfolioItem: PortfolioItem = { ...item, id };
    this.portfolio.set(id, portfolioItem);
    return portfolioItem;
  }

  async removeFromPortfolio(id: string): Promise<void> {
    this.portfolio.delete(id);
  }
}

export const storage = new MemStorage();
