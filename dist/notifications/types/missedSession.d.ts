/**
 * MissedSession Notification Type
 * Batch notification for students who missed a session
 * Encourages them to watch the recording
 */
import { NotificationDeliveryStrategy } from "../../constants/index";
import { BaseNotification } from "./baseNotification";
export interface MissedSessionPayload {
    sessionId: number;
    courseId: number;
    courseName: string;
    instructorName: string;
    sessionDate: Date;
    recordingUrl: string;
    sessionDurationMinutes: number;
}
export declare class MissedSession extends BaseNotification {
    private payload;
    constructor(studentid: number, payload: MissedSessionPayload);
    generateMessage(): string;
    generateMetadata(): Record<string, any>;
    getDeliveryStrategy(): NotificationDeliveryStrategy;
    /**
     * Builder method for fluent API
     */
    static createBuilder(studentid: number, payload: MissedSessionPayload): MissedSession;
}
//# sourceMappingURL=missedSession.d.ts.map