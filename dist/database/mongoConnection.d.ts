/**
 * MongoDB Connection with Connection Pooling
 */
import { Db } from "mongodb";
declare class MongoDBConnection {
    private client;
    private db;
    private isConnected;
    initialize(): Promise<void>;
    private setupEventListeners;
    getDatabase(): Db;
    close(): Promise<void>;
    isConnectedToDB(): boolean;
}
export declare const mongodbConnection: MongoDBConnection;
export {};
//# sourceMappingURL=mongoConnection.d.ts.map