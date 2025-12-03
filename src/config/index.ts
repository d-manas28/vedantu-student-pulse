/**
 * Environment and Configuration Setup
 */

import dotenv from "dotenv";

dotenv.config();

interface DatabaseConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  poolMin: number;
  poolMax: number;
  queryTimeout: number;
}

interface MongoDBConfig {
  uri: string;
  poolSize: number;
}

interface RedisConfig {
  host: string;
  port: number;
  password?: string;
  cacheTTL: number;
  retryStrategy: string;
}

interface QueueConfig {
  maxAttempts: number;
  backoffDelay: number;
}

export interface AppConfig {
  nodeEnv: string;
  port: number;
  serviceName: string;
  postgres: DatabaseConfig;
  mongodb: MongoDBConfig;
  redis: RedisConfig;
  queue: QueueConfig;
  api: {
    timeout: number;
    requestLimit: number;
  };
  features: {
    enableRealTimeNotifications: boolean;
    enableBatchNotifications: boolean;
    enablePushNotifications: boolean;
  };
  logging: {
    level: string;
    format: string;
  };
  cron: {
    missedSessionTime: string;
    dailySummaryTime: string;
  };
}

const config: AppConfig = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: parseInt(process.env.PORT || "3000", 10),
  serviceName: process.env.SERVICE_NAME || "student-pulse",

  postgres: {
    host: process.env.DB_POSTGRES_HOST || "localhost",
    port: parseInt(process.env.DB_POSTGRES_PORT || "5432", 10),
    user: process.env.DB_POSTGRES_USER || "postgres",
    password: process.env.DB_POSTGRES_PASSWORD || "password",
    database: process.env.DB_POSTGRES_DATABASE || "vedantu_db",
    poolMin: parseInt(process.env.DB_POSTGRES_POOL_MIN || "5", 10),
    poolMax: parseInt(process.env.DB_POSTGRES_POOL_MAX || "20", 10),
    queryTimeout: parseInt(process.env.DB_POSTGRES_QUERY_TIMEOUT || "10000", 10),
  },

  mongodb: {
    uri: process.env.DB_MONGODB_URI || "mongodb://localhost:27017/vedantu_notifications",
    poolSize: parseInt(process.env.DB_MONGODB_POOL_SIZE || "50", 10),
  },

  redis: {
    host: process.env.REDIS_HOST || "localhost",
    port: parseInt(process.env.REDIS_PORT || "6379", 10),
    password: process.env.REDIS_PASSWORD,
    cacheTTL: parseInt(process.env.REDIS_CACHE_TTL || "600", 10),
    retryStrategy: process.env.REDIS_RETRY_STRATEGY || "exponential",
  },

  queue: {
    maxAttempts: parseInt(process.env.QUEUE_MAX_ATTEMPTS || "3", 10),
    backoffDelay: parseInt(process.env.QUEUE_BACKOFF_DELAY || "5000", 10),
  },

  api: {
    timeout: parseInt(process.env.API_TIMEOUT || "30000", 10),
    requestLimit: parseInt(process.env.API_REQUEST_LIMIT || "100", 10),
  },

  features: {
    enableRealTimeNotifications: process.env.ENABLE_REAL_TIME_NOTIFICATIONS === "true",
    enableBatchNotifications: process.env.ENABLE_BATCH_NOTIFICATIONS === "true",
    enablePushNotifications: process.env.ENABLE_PUSH_NOTIFICATIONS === "true",
  },

  logging: {
    level: process.env.LOG_LEVEL || "info",
    format: process.env.LOG_FORMAT || "json",
  },

  cron: {
    missedSessionTime: process.env.CRON_MISSED_SESSION_TIME || "0 12 27 * *",
    dailySummaryTime: process.env.CRON_DAILY_SUMMARY_TIME || "30 8 * * *",
  },
};

export default config;
