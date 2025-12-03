/**
 * Notification Factory
 * Implements Factory Pattern for creating different notification types
 * Follows SOLID principles: Open/Closed, Liskov Substitution
 */
import { NotificationCategory } from "../../constants/index";
import { BaseNotification } from "../types/baseNotification";
import { ClassReminderPayload } from "../types/classReminder";
import { TestAssessmentPayload } from "../types/testAssessment";
import { RemediatMaterialPayload } from "../types/remedialMaterial";
import { MissedSessionPayload } from "../types/missedSession";
/**
 * Union type for all possible notification payloads
 */
export type NotificationPayload = ClassReminderPayload | TestAssessmentPayload | RemediatMaterialPayload | MissedSessionPayload;
/**
 * Factory class for creating notifications
 * Centralizes creation logic and ensures consistency
 */
export declare class NotificationFactory {
    /**
     * Create a notification based on category
     * @throws Error if category is not supported
     */
    static create(category: NotificationCategory, studentid: number, payload: NotificationPayload): BaseNotification;
    /**
     * Create multiple notifications from a list of payloads
     */
    static createBatch(category: NotificationCategory, notifications: Array<{
        studentid: number;
        payload: NotificationPayload;
    }>): BaseNotification[];
    /**
     * Get supported categories
     */
    static getSupportedCategories(): NotificationCategory[];
    /**
     * Check if category is supported
     */
    static isSupported(category: string): boolean;
    /**
     * Create notification using builder pattern for advanced customization
     */
    static builder(): NotificationFactoryBuilder;
}
/**
 * Builder pattern for more complex notification creation
 */
export declare class NotificationFactoryBuilder {
    private category;
    private studentid;
    private payload;
    private message;
    private metadata;
    setCategory(category: NotificationCategory): this;
    setStudentId(studentid: number): this;
    setPayload(payload: NotificationPayload): this;
    setMessage(message: string): this;
    setMetadata(metadata: Record<string, any>): this;
    build(): BaseNotification;
}
//# sourceMappingURL=notificationFactory.d.ts.map