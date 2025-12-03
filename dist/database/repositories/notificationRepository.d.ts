/**
 * Notification Repository - Data Access Layer for MongoDB
 * Implements Repository Pattern for SOLID compliance
 */
import { INotification, INotificationDocument, INotificationFeedQuery } from "../models/interfaces";
import { NotificationStatus } from "../../constants/index";
export interface INotificationRepository {
    create(notification: Omit<INotification, "_id">): Promise<INotificationDocument>;
    getById(msgid: number): Promise<INotificationDocument | null>;
    getFeedByStudent(query: INotificationFeedQuery): Promise<{
        notifications: INotificationDocument[];
        total: number;
    }>;
    updateStatus(msgid: number, status: NotificationStatus): Promise<void>;
    markAsRead(msgid: number): Promise<void>;
    markAllAsRead(studentid: number): Promise<void>;
    delete(msgid: number): Promise<void>;
    deleteByStudent(studentid: number): Promise<number>;
    getCountByStatus(studentid: number): Promise<Record<string, number>>;
    bulkInsert(notifications: Omit<INotification, "_id">[]): Promise<number>;
    setupIndexes(): Promise<void>;
}
declare class NotificationRepository implements INotificationRepository {
    private collection;
    private db;
    constructor();
    private initialize;
    setupIndexes(): Promise<void>;
    create(notification: Omit<INotification, "_id">): Promise<INotificationDocument>;
    bulkInsert(notifications: Omit<INotification, "_id">[]): Promise<number>;
    getById(msgid: number): Promise<INotificationDocument | null>;
    getFeedByStudent(query: INotificationFeedQuery): Promise<{
        notifications: INotificationDocument[];
        total: number;
    }>;
    updateStatus(msgid: number, status: NotificationStatus): Promise<void>;
    markAsRead(msgid: number): Promise<void>;
    markAllAsRead(studentid: number): Promise<void>;
    delete(msgid: number): Promise<void>;
    deleteByStudent(studentid: number): Promise<number>;
    getCountByStatus(studentid: number): Promise<Record<string, number>>;
}
export declare const notificationRepository: NotificationRepository;
export {};
//# sourceMappingURL=notificationRepository.d.ts.map