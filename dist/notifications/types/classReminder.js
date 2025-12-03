/**
 * ClassReminder Notification Type
 * Real-time notification for session starting in T-minus 15 minutes
 */
import { NotificationCategory, NotificationPriority, NotificationDeliveryStrategy, } from "../../constants/index";
import { BaseNotification } from "./baseNotification";
export class ClassReminder extends BaseNotification {
    constructor(studentid, payload) {
        super(studentid, NotificationCategory.CLASS_REMINDER, NotificationPriority.HIGH);
        this.payload = null;
        this.payload = payload;
    }
    generateMessage() {
        if (!this.payload) {
            return "Your class is starting soon";
        }
        const startTime = new Date(this.payload.startTime).toLocaleTimeString();
        return `Hey! Your ${this.payload.courseName} class with ${this.payload.instructorName} is starting at ${startTime}. Join now!`;
    }
    generateMetadata() {
        if (!this.payload) {
            return {};
        }
        return {
            sessionId: this.payload.sessionId,
            courseId: this.payload.courseId,
            courseName: this.payload.courseName,
            startTime: this.payload.startTime,
            instructorName: this.payload.instructorName,
            actionUrl: this.payload.sessionLink || `/courses/${this.payload.courseId}/session/${this.payload.sessionId}`,
            notificationType: "CLASS_REMINDER_15MIN",
        };
    }
    getDeliveryStrategy() {
        return NotificationDeliveryStrategy.REAL_TIME;
    }
    /**
     * Builder method for fluent API
     */
    static createBuilder(studentid, payload) {
        return new ClassReminder(studentid, payload);
    }
}
//# sourceMappingURL=classReminder.js.map