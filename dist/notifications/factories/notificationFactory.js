/**
 * Notification Factory
 * Implements Factory Pattern for creating different notification types
 * Follows SOLID principles: Open/Closed, Liskov Substitution
 */
import { NotificationCategory } from "../../constants/index";
import { ClassReminder } from "../types/classReminder";
import { TestAssessment } from "../types/testAssessment";
import { RemediatMaterial } from "../types/remedialMaterial";
import { MissedSession } from "../types/missedSession";
import logger from "../../config/logger";
/**
 * Factory class for creating notifications
 * Centralizes creation logic and ensures consistency
 */
export class NotificationFactory {
    /**
     * Create a notification based on category
     * @throws Error if category is not supported
     */
    static create(category, studentid, payload) {
        logger.debug("Creating notification", {
            category,
            studentid,
        });
        switch (category) {
            case NotificationCategory.CLASS_REMINDER:
                return new ClassReminder(studentid, payload).build();
            case NotificationCategory.TEST_ASSESSMENT:
                return new TestAssessment(studentid, payload).build();
            case NotificationCategory.REMEDIAL:
                return new RemediatMaterial(studentid, payload).build();
            case NotificationCategory.MISSED_SESSION:
                return new MissedSession(studentid, payload).build();
            default:
                const exhaustiveCheck = category;
                logger.error("Unsupported notification category", {
                    category: exhaustiveCheck,
                });
                throw new Error(`Unsupported notification category: ${category}`);
        }
    }
    /**
     * Create multiple notifications from a list of payloads
     */
    static createBatch(category, notifications) {
        logger.debug("Creating batch notifications", {
            category,
            count: notifications.length,
        });
        return notifications.map(({ studentid, payload }) => this.create(category, studentid, payload));
    }
    /**
     * Get supported categories
     */
    static getSupportedCategories() {
        return Object.values(NotificationCategory);
    }
    /**
     * Check if category is supported
     */
    static isSupported(category) {
        return Object.values(NotificationCategory).includes(category);
    }
    /**
     * Create notification using builder pattern for advanced customization
     */
    static builder() {
        return new NotificationFactoryBuilder();
    }
}
/**
 * Builder pattern for more complex notification creation
 */
export class NotificationFactoryBuilder {
    constructor() {
        this.category = null;
        this.studentid = null;
        this.payload = null;
        this.message = null;
        this.metadata = {};
    }
    setCategory(category) {
        this.category = category;
        return this;
    }
    setStudentId(studentid) {
        this.studentid = studentid;
        return this;
    }
    setPayload(payload) {
        this.payload = payload;
        return this;
    }
    setMessage(message) {
        this.message = message;
        return this;
    }
    setMetadata(metadata) {
        this.metadata = metadata;
        return this;
    }
    build() {
        if (!this.category) {
            throw new Error("Category must be set");
        }
        if (this.studentid === null) {
            throw new Error("Student ID must be set");
        }
        if (!this.payload) {
            throw new Error("Payload must be set");
        }
        const notification = NotificationFactory.create(this.category, this.studentid, this.payload);
        if (this.message) {
            notification.setMessage(this.message);
        }
        if (Object.keys(this.metadata).length > 0) {
            notification.setMetadata(this.metadata);
        }
        return notification;
    }
}
//# sourceMappingURL=notificationFactory.js.map