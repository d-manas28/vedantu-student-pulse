/**
 * ClassReminder Notification Type
 * Real-time notification for session starting in T-minus 15 minutes
 */
import { NotificationDeliveryStrategy } from "../../constants/index";
import { BaseNotification } from "./baseNotification";
export interface ClassReminderPayload {
    sessionId: number;
    courseId: number;
    courseName: string;
    startTime: Date;
    instructorName: string;
    sessionLink?: string;
}
export declare class ClassReminder extends BaseNotification {
    private payload;
    constructor(studentid: number, payload: ClassReminderPayload);
    generateMessage(): string;
    generateMetadata(): Record<string, any>;
    getDeliveryStrategy(): NotificationDeliveryStrategy;
    /**
     * Builder method for fluent API
     */
    static createBuilder(studentid: number, payload: ClassReminderPayload): ClassReminder;
}
//# sourceMappingURL=classReminder.d.ts.map