/**
 * PostgreSQL Connection Pool with Connection Management
 */
import { Pool } from "pg";
import config from "../config";
import logger from "../config/logger";
class PostgreSQLConnection {
    constructor() {
        this.pool = null;
        this.isConnected = false;
    }
    async initialize() {
        if (this.isConnected) {
            logger.warn("PostgreSQL connection already initialized");
            return;
        }
        const poolConfig = {
            host: config.postgres.host,
            port: config.postgres.port,
            user: config.postgres.user,
            password: config.postgres.password,
            database: config.postgres.database,
            min: config.postgres.poolMin,
            max: config.postgres.poolMax,
            idleTimeoutMillis: 30000,
            connectionTimeoutMillis: 2000,
            query_timeout: config.postgres.queryTimeout,
        };
        this.pool = new Pool(poolConfig);
        // Event listeners for pool management
        this.pool.on("error", (err) => {
            logger.error("Unexpected error on idle client", {
                error: err.message,
                stack: err.stack,
            });
        });
        this.pool.on("connect", () => {
            logger.debug("New PostgreSQL client connected to pool");
        });
        this.pool.on("remove", () => {
            logger.debug("PostgreSQL client removed from pool");
        });
        try {
            const client = await this.pool.connect();
            const result = await client.query("SELECT NOW()");
            client.release();
            logger.info("PostgreSQL connection successful", {
                timestamp: result.rows[0].now,
            });
            this.isConnected = true;
        }
        catch (error) {
            logger.error("Failed to connect to PostgreSQL", {
                error: error instanceof Error ? error.message : String(error),
            });
            throw error;
        }
    }
    async query(sql, params, timeoutMs) {
        if (!this.pool) {
            throw new Error("PostgreSQL pool not initialized");
        }
        const timeout = timeoutMs || config.postgres.queryTimeout;
        const client = await this.pool.connect();
        try {
            // Set query timeout
            await client.query(`SET statement_timeout = ${timeout}`);
            logger.debug("Executing PostgreSQL query", {
                sql: sql.substring(0, 100),
                paramsCount: params?.length || 0,
            });
            const result = await client.query(sql, params);
            logger.debug("Query executed successfully", {
                rowCount: result.rowCount,
            });
            return result;
        }
        catch (error) {
            logger.error("PostgreSQL query failed", {
                error: error instanceof Error ? error.message : String(error),
                sql: sql.substring(0, 100),
            });
            throw error;
        }
        finally {
            client.release();
        }
    }
    async close() {
        if (this.pool) {
            await this.pool.end();
            this.isConnected = false;
            logger.info("PostgreSQL pool closed");
        }
    }
    getPool() {
        return this.pool;
    }
    isPoolConnected() {
        return this.isConnected;
    }
}
export const postgresConnection = new PostgreSQLConnection();
//# sourceMappingURL=connections.js.map