/**
 * MongoDB Connection with Connection Pooling
 */

import { MongoClient, Db, MongoClientOptions } from "mongodb";
import config from "../config";
import logger from "../config/logger";

class MongoDBConnection {
  private client: MongoClient | null = null;
  private db: Db | null = null;
  private isConnected = false;

  async initialize(): Promise<void> {
    if (this.isConnected) {
      logger.warn("MongoDB connection already initialized");
      return;
    }

    const options: MongoClientOptions = {
      maxPoolSize: config.mongodb.poolSize,
      minPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      family: 4, // Use IPv4
    };

    this.client = new MongoClient(config.mongodb.uri, options);

    try {
      await this.client.connect();

      this.db = this.client.db("vedantu_notifications");

      // Verify connection with ping
      const adminDb = this.client.db("admin");
      await adminDb.command({ ping: 1 });

      logger.info("MongoDB connection successful", {
        uri: config.mongodb.uri.replace(/:[^:]*@/, ":***@"),
        poolSize: config.mongodb.poolSize,
      });

      this.isConnected = true;

      // Setup event listeners
      this.setupEventListeners();
    } catch (error) {
      logger.error("Failed to connect to MongoDB", {
        error: error instanceof Error ? error.message : String(error),
        uri: config.mongodb.uri.replace(/:[^:]*@/, ":***@"),
      });
      throw error;
    }
  }

  private setupEventListeners(): void {
    if (!this.client) return;

    this.client.on("error", (error) => {
      logger.error("MongoDB client error", {
        error: error instanceof Error ? error.message : String(error),
      });
    });

    this.client.on("serverOpening", () => {
      logger.debug("MongoDB server opening");
    });

    this.client.on("serverClosed", () => {
      logger.warn("MongoDB server closed");
    });

    this.client.on("topologyOpening", () => {
      logger.debug("MongoDB topology opening");
    });

    this.client.on("topologyClosed", () => {
      logger.warn("MongoDB topology closed");
    });
  }

  getDatabase(): Db {
    if (!this.db) {
      throw new Error("MongoDB not initialized");
    }
    return this.db;
  }

  async close(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.isConnected = false;
      logger.info("MongoDB connection closed");
    }
  }

  isConnectedToDB(): boolean {
    return this.isConnected;
  }
}

export const mongodbConnection = new MongoDBConnection();
