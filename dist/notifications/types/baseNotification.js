/**
 * Base Abstract Notification Class
 * Implements Strategy pattern and Template Method pattern
 */
import { NotificationPriority, NotificationDeliveryStrategy, NotificationStatus, } from "../../constants/index";
/**
 * Abstract base class for all notification types
 * Defines common behavior and enforces contract for subclasses
 */
export class BaseNotification {
    constructor(studentid, category, priority = NotificationPriority.MEDIUM) {
        this.deliveryStrategy = NotificationDeliveryStrategy.REAL_TIME;
        this.studentid = studentid;
        this.category = category;
        this.priority = priority;
        this.status = NotificationStatus.FRESH;
        this.message = "";
        this.metadata = {};
        this.createdAt = new Date();
        this.updatedAt = new Date();
    }
    /**
     * Build method for fluent API
     * Generates message and metadata
     */
    build() {
        this.message = this.generateMessage();
        this.metadata = this.generateMetadata();
        this.deliveryStrategy = this.getDeliveryStrategy();
        return this;
    }
    /**
     * Set custom message
     */
    setMessage(message) {
        this.message = message;
        return this;
    }
    /**
     * Set custom metadata
     */
    setMetadata(metadata) {
        this.metadata = { ...this.metadata, ...metadata };
        return this;
    }
    /**
     * Set priority
     */
    setPriority(priority) {
        this.priority = priority;
        return this;
    }
    /**
     * Set message ID (assigned by DB)
     */
    setMsgId(msgid) {
        this.msgid = msgid;
        return this;
    }
    /**
     * Validate notification is ready for persistence
     */
    validate() {
        if (!this.studentid) {
            throw new Error("Student ID is required");
        }
        if (!this.message) {
            throw new Error("Message is required. Call build() first.");
        }
        if (!this.category) {
            throw new Error("Category is required");
        }
        return true;
    }
    /**
     * Convert to MongoDB document
     */
    toDocument() {
        this.validate();
        return {
            msgid: this.msgid || 0,
            studentid: this.studentid,
            category: this.category,
            status: this.status,
            message: this.message,
            metadata: this.metadata,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt,
        };
    }
    /**
     * Create a copy of the notification
     */
    clone() {
        const cloned = Object.create(Object.getPrototypeOf(this));
        Object.assign(cloned, JSON.parse(JSON.stringify(this)));
        return cloned;
    }
    // Getters
    getMsgId() {
        return this.msgid;
    }
    getStudentId() {
        return this.studentid;
    }
    getCategory() {
        return this.category;
    }
    getStatus() {
        return this.status;
    }
    getMessage() {
        return this.message;
    }
    getPriority() {
        return this.priority;
    }
    getMetadata() {
        return this.metadata;
    }
    getCreatedAt() {
        return this.createdAt;
    }
}
//# sourceMappingURL=baseNotification.js.map