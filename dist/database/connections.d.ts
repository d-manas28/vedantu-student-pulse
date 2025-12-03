/**
 * PostgreSQL Connection Pool with Connection Management
 */
import { Pool } from "pg";
declare class PostgreSQLConnection {
    private pool;
    private isConnected;
    initialize(): Promise<void>;
    query(sql: string, params?: any[], timeoutMs?: number): Promise<any>;
    close(): Promise<void>;
    getPool(): Pool | null;
    isPoolConnected(): boolean;
}
export declare const postgresConnection: PostgreSQLConnection;
export {};
//# sourceMappingURL=connections.d.ts.map