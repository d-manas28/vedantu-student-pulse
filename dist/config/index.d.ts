/**
 * Environment and Configuration Setup
 */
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
declare const config: AppConfig;
export default config;
//# sourceMappingURL=index.d.ts.map