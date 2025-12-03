/**
 * Base Abstract Notification Class
 * Implements Strategy pattern and Template Method pattern
 */
import { NotificationCategory, NotificationPriority, NotificationDeliveryStrategy, NotificationStatus } from "../../constants/index";
import { INotification } from "../../database/models/interfaces";
/**
 * Abstract base class for all notification types
 * Defines common behavior and enforces contract for subclasses
 */
export declare abstract class BaseNotification {
    protected msgid: number | undefined;
    protected studentid: number;
    protected category: NotificationCategory;
    protected status: NotificationStatus;
    protected message: string;
    protected priority: NotificationPriority;
    protected deliveryStrategy: NotificationDeliveryStrategy;
    protected metadata: Record<string, any>;
    protected createdAt: Date;
    protected updatedAt: Date;
    constructor(studentid: number, category: NotificationCategory, priority?: NotificationPriority);
    /**
     * Abstract method - subclasses must implement
     * Generates the notification message based on context
     */
    abstract generateMessage(): string;
    /**
     * Abstract method - subclasses must implement
     * Generates metadata specific to the notification type
     */
    abstract generateMetadata(): Record<string, any>;
    /**
     * Abstract method - subclasses must implement
     * Returns the delivery strategy for this notification
     */
    abstract getDeliveryStrategy(): NotificationDeliveryStrategy;
    /**
     * Build method for fluent API
     * Generates message and metadata
     */
    build(): this;
    /**
     * Set custom message
     */
    setMessage(message: string): this;
    /**
     * Set custom metadata
     */
    setMetadata(metadata: Record<string, any>): this;
    /**
     * Set priority
     */
    setPriority(priority: NotificationPriority): this;
    /**
     * Set message ID (assigned by DB)
     */
    setMsgId(msgid: number): this;
    /**
     * Validate notification is ready for persistence
     */
    validate(): boolean;
    /**
     * Convert to MongoDB document
     */
    toDocument(): Omit<INotification, "_id">;
    /**
     * Create a copy of the notification
     */
    clone(): BaseNotification;
    getMsgId(): number | undefined;
    getStudentId(): number;
    getCategory(): NotificationCategory;
    getStatus(): NotificationStatus;
    getMessage(): string;
    getPriority(): NotificationPriority;
    getMetadata(): Record<string, any>;
    getCreatedAt(): Date;
}
//# sourceMappingURL=baseNotification.d.ts.map