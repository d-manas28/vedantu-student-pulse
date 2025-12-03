/**
 * MissedSession Notification Type
 * Batch notification for students who missed a session
 * Encourages them to watch the recording
 */
import { NotificationCategory, NotificationPriority, NotificationDeliveryStrategy, } from "../../constants/index";
import { BaseNotification } from "./baseNotification";
export class MissedSession extends BaseNotification {
    constructor(studentid, payload) {
        super(studentid, NotificationCategory.MISSED_SESSION, NotificationPriority.MEDIUM);
        this.payload = null;
        this.payload = payload;
    }
    generateMessage() {
        if (!this.payload) {
            return "You missed a class session";
        }
        const sessionDate = new Date(this.payload.sessionDate).toLocaleDateString();
        return `You missed the ${this.payload.courseName} session on ${sessionDate} with ${this.payload.instructorName}. Don't worry! The recording is available for you to catch up. Watch it now to stay on track!`;
    }
    generateMetadata() {
        if (!this.payload) {
            return {};
        }
        return {
            sessionId: this.payload.sessionId,
            courseId: this.payload.courseId,
            courseName: this.payload.courseName,
            instructorName: this.payload.instructorName,
            sessionDate: this.payload.sessionDate,
            recordingUrl: this.payload.recordingUrl,
            sessionDurationMinutes: this.payload.sessionDurationMinutes,
            actionUrl: this.payload.recordingUrl,
            notificationType: "MISSED_SESSION_RECORDING",
            actionText: "Watch Recording",
        };
    }
    getDeliveryStrategy() {
        return NotificationDeliveryStrategy.BATCH;
    }
    /**
     * Builder method for fluent API
     */
    static createBuilder(studentid, payload) {
        return new MissedSession(studentid, payload);
    }
}
//# sourceMappingURL=missedSession.js.map