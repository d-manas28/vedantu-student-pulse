/**
 * TestAssessment Notification Type
 * Real-time notification when student completes test and report is ready
 */
import { NotificationDeliveryStrategy } from "../../constants/index";
import { BaseNotification } from "./baseNotification";
export interface TestAssessmentPayload {
    testId: number;
    courseId: number;
    testName: string;
    reportUrl: string;
    completedAt: Date;
}
export declare class TestAssessment extends BaseNotification {
    private payload;
    constructor(studentid: number, payload: TestAssessmentPayload);
    generateMessage(): string;
    generateMetadata(): Record<string, any>;
    getDeliveryStrategy(): NotificationDeliveryStrategy;
    /**
     * Builder method for fluent API
     */
    static createBuilder(studentid: number, payload: TestAssessmentPayload): TestAssessment;
}
//# sourceMappingURL=testAssessment.d.ts.map